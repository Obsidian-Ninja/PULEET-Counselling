import { write, check, approved, Proof } from '../models/Admission.js';
import Candidate from "../models/Candidate.js";
import { Op } from 'sequelize';

const recalculateRanks = async (q) => {
    const candidateList = await Candidate.findAll({
    ...q,
    where: { examMarks: { [Op.ne]: null } },
  });

  candidateList.sort((a, b) => {
    if (Number(b.examMarks) !== Number(a.examMarks)) {
      return Number(b.examMarks) - Number(a.examMarks);
    }
    if (process.env.MERIT_MODE === 'prospectus-2023') {
        for(const field of ['diplomaPercent','lowerPercent']){
            const diff = Number(b[field]) - Number(a[field]);
            if (diff) return diff;
        }
    }
    const dob1 = a.dateOfBirth || '9999-12-31';
    const dob2 = b.dateOfBirth || '9999-12-31';
    if (dob1 !== dob2) return dob1 < dob2 ? -1 : 1;
    if (process.env.MERIT_MODE === 'prospectus-2023') return 0;
    return a.id - b.id;
  });

  for (let i = 0; i < candidateList.length; i++) {
    const c = candidateList[i],
        prev = candidateList[i - 1];
    const tied=process.env.MERIT_MODE==='prospectus-2023' && prev &&
      ['examMarks','diplomaPercent','lowerPercent','dateOfBirth'].every(k=>c[k]===prev[k]);
    const rank = tied ? prev.examRank : i + 1;
    if (c.examRank !== rank) await c.update({ examRank: rank }, q);
  }
};

export const listCandidates =  async (req, res) => {
    try {
        const candidates = await Candidate.findAll({
            attributes: ['id', 'applicationNo', 'fullName', 'dateOfBirth',
        'puleetRollNo', 'examMarks', 'examRank', 'verified','category','submitted'],
            order: [['id', 'ASC']]
        });
        res.json(candidates);
    } catch (error) {
        console.log("Error fetching the candidates: ", error);
        return res.status(500).json({ message: 'Server error' });
    }
};

export const setMarks = write(async (req, q) => {

    const { puleetRollNo, examMarks } = req.body || {};
    check(
        typeof puleetRollNo === 'string' && puleetRollNo.trim() && puleetRollNo.length <= 100,
        'Enter a roll number.'
    );
    check(
        ['number', 'string'].includes(typeof examMarks) && /^\d{1,4}(\.\d{1,2})?$/.test(String(examMarks)),
        'Invalid marks.'
    );
    const c = await Candidate.findByPk(req.params.id, q);
    check(c, 'Candidate not found.', 404);
    await c.update({ puleetRollNo: puleetRollNo.trim(), examMarks }, q);
    await recalculateRanks(q);
    return c.reload(q);
});

export const verifyCandidates = write(async (req, q) => {

    const c = await Candidate.findByPk(req.params.id, q);
    check(c, 'Candidate not found.', 404);
    const { verified } = req.body;
    check(typeof verified === 'boolean', 'Choose a verification decision.');
    if (verified) {
        check(
            !c.verified && c.submitted && req.body.version === c.updatedAt.toISOString(),
            'Review the latest submitted application first.',
            409
        );
        const docs = await Proof.findAll({ ...q, where: { candidateId: c.id } });
        check(approved(c, docs), 'Approve all applicable evidence and check eligibility first.');
    }
    await c.update({ verified, submitted: verified }, q);
    if (!verified)
        await Proof.update({ state: 'Pending' }, { ...q, where: { candidateId: c.id, state: 'Approved' } });
    await recalculateRanks(q);
    return c.reload(q);
});
export { recalculateRanks };

export const csvCell = (v) => {
    let text = String(v ?? '');
    if (/^\s*[=+@-]/.test(text)) text = "'" + text;
    return '"' + text.replaceAll('"', '""') + '"';
};

export const merit = async (req, res) => {
    const rows = await Candidate.findAll({
        where: { verified: true, submitted: true, examRank: { [Op.ne]: null } },
        order: [['examRank', 'ASC']]
    });
    const lines = rows.map((c) =>
        [c.examRank, c.applicationNo, c.fullName, c.category, c.examMarks].map(csvCell).join(',')
    );
    res.attachment('verified-merit.csv').send(['Rank,Application,Name,Category,Marks', ...lines].join('\r\n'));
};
