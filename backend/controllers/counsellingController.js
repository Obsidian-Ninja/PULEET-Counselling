import Allotment from "../models/Allotment.js";
import Candidate from "../models/Candidate.js";
import { getStatus, setStatus } from "../models/CounsellingStatus.js";
import Preference from "../models/Preference.js";
import SeatMatrix from "../models/SeatMatrix.js";
import Branch from "../models/Branch.js";
import { Op } from "sequelize";
import db from '../config/db.js';
import { allocate } from './allocate.js';
import { Round, Proof, write, check, approved, mine } from '../models/Admission.js';
import { recalculateRanks, csvCell } from './adminController.js';

export const getCounsellingStatus = async (req, res) => {
    const status = await getStatus();
    const latest = (await Round.max('number', { where: { published: true } })) || 0;
    res.json({ status, latest });
};

export const runCounselling = write(async (req, q) => {

    const status = await getStatus(q);
    const policy = process.env.SEAT_POLICY;
    check(
        ['open-first', 'choice-first'].includes(policy) &&
            ['existing', 'prospectus-2023'].includes(process.env.MERIT_MODE),
        'Set SEAT_POLICY and MERIT_MODE after checking the rules.'
    );
    check(
        status === 'not run' ||
            (status === 'published' && req.body?.next === true && process.env.VACANCY_ROUNDS === '1'),
        'Round unavailable.',
        409
    );
    const last = await Round.findOne({ ...q, order: [['number', 'DESC']] });
    const prior = await Allotment.findAll(q);
    check(
        (!last && !prior.length && status === 'not run') || (last?.published && status === 'published'),
        'Existing or legacy results require review.',
        409
    );
    check(!prior.some((a) => a.decision === 'Offered'), 'Resolve all pending offers first.', 409);
    if (last)
        check(last.policy === policy + ' / ' + process.env.MERIT_MODE, 'Keep the original rules across rounds.');
    const number = (last?.number || 0) + 1;
    await recalculateRanks(q);
    const candidates = await Candidate.findAll({
        ...q,
        where: { verified: true, submitted: true, examRank: { [Op.ne]: null } },
        order: [['examRank', 'ASC']]
    });
    if (process.env.MERIT_MODE === 'prospectus-2023') {
        const seen = new Set();
        for (const c of candidates) {
            const key = [c.examMarks, c.diplomaPercent, c.lowerPercent, c.dateOfBirth].join('|');
            check(
                !seen.has(key),
                'Exact merit tie. Resolve using approved institutional rules before allocating.',
                409
            );
            seen.add(key);
        }
    }
    const docs = await Proof.findAll({ ...q, where: { state: 'Approved' } });
    const eligible = candidates.filter((c) => approved(c, docs));
    const preferences = await Preference.findAll({ ...q, where: { locked: true }, order: [['priority', 'ASC']] });
    const matrix = await SeatMatrix.findAll(q);
    check(
        matrix.some((r) => r.seats > 0),
        'Configure seats first.'
    );
    const data = allocate(eligible, preferences, matrix, prior, number, policy);
    check(data.considered > 0, 'No new eligible candidates with locked choices.');
    const allotted = data.offers.filter((a) => a.roundNo === number).length;
    check(!last || allotted > 0, 'No new seat can be offered.');
    await Round.create({ ...data, number, policy: policy + ' / ' + process.env.MERIT_MODE }, q);
    await setStatus('run', q);
    return {
        status: 'run',
        number,
        candidatesConsidered: data.considered,
        allotted,
        notAllotted: data.considered - allotted
    };
}, false);

async function draft(req, q) {
    const r = await Round.findOne({ ...q, where: { published: false } });
    check(
        r && (await getStatus(q)) === 'run' && req.body?.version === r.createdAt.toISOString(),
        'Reload the provisional list before continuing.',
        409
    );
    return r;
}

export const publishCounselling = write(async (req, q) => {

    const r = await draft(req, q);
    await Allotment.bulkCreate(
        r.offers.filter((a) => a.roundNo === r.number),
        q
    );
    await r.update({ published: true }, q);
    await setStatus('published', q);
    return { status: 'published' };
}, false);

export const resetCounselling = write(async (req, q) => {

    const r = await draft(req, q);
    await r.destroy(q);
    await setStatus(r.number === 1 ? 'not run' : 'published', q);
    return { discarded: r.number };
}, false);

export const decideSeat = write(async (req, q) => {

    check((await getStatus(q)) === 'published', 'No open decisions.', 409);
    const c = await mine(req, q);
    const a = await Allotment.findOne({ ...q, where: { candidateId: c.id } });
    const decision = req.body?.decision;
    check(a && a.roundNo === req.body?.roundNo, 'Offer unavailable.', 409);
    check(
        (a.decision === 'Offered' && ['Accepted', 'Withdrawn'].includes(decision)) ||
            (a.decision === 'Accepted' && decision === 'Withdrawn' && process.env.ALLOW_RELEASE === '1'),
        'Decision unavailable.',
        409
    );
    await a.update({ decision }, q);
    const r = await Round.findByPk(a.roundNo, q);
    check(r, 'Legacy offer requires manual migration.', 409);
    if (decision === 'Withdrawn') {
        const latest = await Round.findOne({ ...q, order: [['number', 'DESC']] });
        await latest.update(
            {
                vacancies: latest.vacancies.map((v) =>
                    v.branchId === a.branchId && v.category === a.seatType
                        ? { ...v, remaining: v.remaining + 1 }
                        : v
                )
            },
            q
        );
    }
    return { decision };
}, false);

export const history = async (req, res) => {
    const report = await db.transaction({ isolationLevel: 'REPEATABLE READ' }, async (transaction) => {
        const q = { transaction };
        const rounds = await Round.findAll({ ...q, order: [['number', 'DESC']] });
        const branches = await Branch.findAll(q);
        return {
            rounds,
            branches,
            allowNext: process.env.VACANCY_ROUNDS === '1',
            status: await getStatus(q),
            rows: await loadAllotments(q)
        };
    });
    res.json(report);
};

const loadAllotments = async (q = {}) => {
    const r = await Round.findOne({ ...q, where: { published: false } });
    if (!r)
        return Allotment.findAll({ ...q, include: [Candidate, Branch], order: [[Candidate, 'examRank', 'ASC']] });
    const candidates = await Candidate.findAll({ ...q, where: { id: r.offers.map((o) => o.candidateId) } });
    const branches = await Branch.findAll(q);
    return r.offers
        .map((o) => ({
            ...o,
            id: o.candidateId,
            Candidate: candidates.find((c) => c.id === o.candidateId),
            Branch: branches.find((b) => b.id === o.branchId)
        }))
        .sort((a, b) => a.Candidate.examRank - b.Candidate.examRank);
};

export const listAllotments = async (req, res) => {
    try {
        const allotments = await loadAllotments();
        res.json(allotments);
    } catch (error) {
        console.log("Error loading the allotments: ", error);
        return res.status(500).json({ message: 'Server error' });
    }
};



export const exportAllotments = async (req, res) => {
    try {
        const rows = await loadAllotments();
        const lines = [
            ['Rank', 'Application No', 'Name', 'Category', 'Roll No', 'Institute', 'Branch', 'Seat Type', 'Choice No','Round','Decision']
                .map(csvCell).join(','),
        ];
        for (const a of rows) {
            lines.push([
                a.Candidate.examRank, a.Candidate.applicationNo, a.Candidate.fullName,
                a.Candidate.category, a.Candidate.puleetRollNo,
                a.Branch.institute, a.Branch.name, a.seatType, a.choiceNo,a.roundNo,a.decision,
            ].map(csvCell).join(','));
        }
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename="allotments.csv"');
        res.send(lines.join('\n'));
    } catch (error) {
        console.log("Error exporting the allotments: ", error);
        return res.status(500).json({ message: 'Server error' });
    }
};