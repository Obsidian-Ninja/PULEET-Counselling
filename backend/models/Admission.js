import { DataTypes as D } from 'sequelize';
import db from '../config/db.js';
import Candidate from './Candidate.js';
import { getStatus } from './CounsellingStatus.js';

export const Proof = db.define(
    'Proof',
    {
        candidateId: {
            type: D.INTEGER,
            allowNull: false,
            references: { model: Candidate, key: 'id' },
            onDelete: 'CASCADE'
        },
        kind: { type: D.STRING, allowNull: false },
        content: { type: D.BLOB, allowNull: false },
        state: { type: D.STRING, defaultValue: 'Pending' },
        note: D.STRING
    },
    {
        indexes: [{ unique: true, fields: ['candidateId', 'kind'] }],
        defaultScope: { attributes: { exclude: ['content'] } }
    }
);

export const Round = db.define('AdmissionRound', {
    number: { type: D.INTEGER, primaryKey: true },
    published: { type: D.BOOLEAN, defaultValue: false },
    offers: D.JSONB,
    vacancies: D.JSONB,
    considered: D.INTEGER,
    policy: D.STRING
});

export function check(ok, message, status = 400) {
    if (!ok) throw Object.assign(new Error(message), { publicStatus: status });
}

// Serialize admission writes across all API processes, including first use.
export function write(fn, openOnly = true) {
    return async (req, res) => {
        try {
            const result = await db.transaction(async (transaction) => {
                const q = { transaction };
                await db.query('SELECT pg_advisory_xact_lock(49273011)', q);
                if (openOnly)
                    check((await getStatus(q)) === 'not run', 'Applications are closed during counselling.', 409);
                return fn(req, q);
            });
            res.json(result);
        } catch (e) {
            if (e.publicStatus) return res.status(e.publicStatus).json({ message: e.message });
            if (e.name === 'SequelizeUniqueConstraintError')
                return res.status(409).json({
                    message: 'Duplicate record. Check roll number, profile or branch.'
                });
            console.error('Admission write failed', e.name, e.original?.code);
            res.status(500).json({ message: 'Unable to save. No changes committed.' });
        }
    };
}
export async function mine(req, q = {}) {
    const c = await Candidate.findOne({ ...q, where: { userId: req.user.id } });
    check(c, 'Complete your profile first.', 404);
    return c;
}
export const requiredProofs = (c) => (c.category === 'OPEN' ? ['Diploma'] : ['Diploma', 'Category']);
export function complete(c) {
    return [
        'fullName',
        'dateOfBirth',
        'mobile',
        'gender',
        'category',
        'diplomaInstitute',
        'diplomaBranch',
        'diplomaBoard',
        'diplomaYear',
        'diplomaPercent',
        'lowerExam',
        'lowerPercent'
    ].every((k) => String(c[k] ?? '').trim() !== '');
}
export function approved(c, docs) {
    return (
        complete(c) &&
        requiredProofs(c).every((kind) =>
            docs.some((d) => d.candidateId === c.id && d.kind === kind && d.state === 'Approved')
        )
    );
}