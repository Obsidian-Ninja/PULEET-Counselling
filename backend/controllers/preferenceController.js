import { write, check, mine } from '../models/Admission.js';
import Candidate from "../models/Candidate.js";
import Preference from "../models/Preference.js";
import Branch from "../models/Branch.js";

const getMyPreferences = (candidateId) => {
    return Preference.findAll({
        where: { candidateId },
        include: [Branch],
        order: [['priority', 'ASC']],
    });
};

export const listPreferences = async (req, res) => {
    try {
        const candidate = await Candidate.findOne({ where: {userId: req.user.id }});
        if(!candidate){
            return res.status(404).json([]);
        }
        const preferences = await getMyPreferences(candidate.id);
        res.json(preferences);

    } catch (error) {
        console.log("Error fetching the preferences: ", error);
        return res.status(500).json({ message: 'Server error' });
    }
};

export const savePreferences = write(async (req, q) => {

    const c = await mine(req, q);
    const ids = req.body?.branchIds;
    check(
        Array.isArray(ids) && ids.length && ids.every(Number.isSafeInteger),
        'Select at least one valid branch.'
    );
    check(new Set(ids).size === ids.length, 'Duplicate branch.');
    check((await Branch.count({ ...q, where: { id: ids } })) === ids.length, 'Unknown branch.');
    const where = { candidateId: c.id };
    check(!(await Preference.count({ ...q, where: { ...where, locked: true } })), 'Preferences are locked.', 409);
    await Preference.destroy({ ...q, where });
    return Preference.bulkCreate(
        ids.map((branchId, i) => ({ ...where, branchId, priority: i + 1 })),
        q
    );
});


export const submitPreferences = write(async (req, q) => {

    const c = await mine(req, q);
    const where = { candidateId: c.id };
    const rows = await Preference.findAll({ ...q, where, order: [['priority', 'ASC']] });
    check(rows.length && !rows.some((p) => p.locked), 'No editable draft.', 409);
    check(
        JSON.stringify(req.body?.branchIds) === JSON.stringify(rows.map((p) => p.branchId)),
        'Draft changed. Reload and confirm your choices.',
        409
    );
    await Preference.update({ locked: true }, { ...q, where });
    return { locked: true };
});