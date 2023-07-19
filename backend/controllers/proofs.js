import multer from 'multer';
import Candidate from '../models/Candidate.js';
import { Proof, check, write, mine, complete, requiredProofs } from '../models/Admission.js';
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 3 * 1024 * 1024, files: 1, fields: 0, parts: 2 }
}).single('document');
export const parseProof = (req, res, next) =>
    upload(req, res, (e) => (e ? res.status(400).json({ message: 'Upload one PDF of at most 3 MB.' }) : next()));

async function details(c, q = {}) {
    check(c, 'Candidate not found', 404);
    const documents = await Proof.findAll({
        ...q,
        where: { candidateId: c.id },
        attributes: { exclude: ['content'] }
    });
    return { candidate: c, documents, required: requiredProofs(c) };
}
export const myProofs = async (req, res) => res.json(await details(await mine(req)));
export const review = async (req, res) => res.json(await details(await Candidate.findByPk(req.params.id)));
export const uploadProof = write(async (req, q) => {
    const c = await mine(req, q);
    check(!c.verified && !c.submitted, 'Application locked. Ask the administrator to reopen it.', 409);
    check(complete(c), 'Complete education and personal details first.');
    const kind = req.params.kind;
    check(requiredProofs(c).includes(kind), 'Unexpected proof type.');
    const file = req.file;
    check(
        file?.mimetype === 'application/pdf' &&
            file.buffer.subarray(0, 5).toString() === '%PDF-' &&
            file.buffer.subarray(-1024).includes('%%EOF'),
        'Choose a valid PDF.'
    );
    await Proof.upsert(
        {
            candidateId: c.id,
            kind,
            content: file.buffer,
            state: 'Pending',
            note: null
        },
        { ...q, returning: false }
    );
    return { saved: true };
});
export const submitApplication = write(async (req, q) => {
    const c = await mine(req, q);
    check(!c.verified && !c.submitted && complete(c), 'Complete the unlocked profile first.');
    const { documents, required } = await details(c, q);
    check(
        required.every((k) => documents.some((d) => d.kind === k && d.state !== 'Rejected')),
        'Upload or replace all requested documents.'
    );
    await c.update({ submitted: true }, q);
    return { submitted: true };
});
export const downloadProof = async (req, res) => {
    const where = { id: req.params.id };
    if (req.user.role !== 'admin') where.candidateId = (await mine(req)).id;
    const doc = await Proof.unscoped().findOne({ where });
    check(doc, 'Document not found.', 404);
    res.set({
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy': "sandbox; default-src 'none'"
    });
    res.attachment('proof-' + doc.id + '.pdf').send(doc.content);
};
export const decideProof = write(async (req, q) => {
    const doc = await Proof.findByPk(req.params.id, q);
    check(doc, 'Document missing.', 404);
    const c = await Candidate.findByPk(doc.candidateId, q);
    check(!c.verified && c.submitted, 'Reload the application before review.', 409);
    const { state, note, version } = req.body;
    check(doc.updatedAt.toISOString() === version, 'This file has changed. Refresh and review again.', 409);
    check(['Approved', 'Rejected'].includes(state), 'Invalid review.');
    if (state === 'Rejected') {
        check(typeof note === 'string' && note.trim() && note.length <= 250, 'Add a reason up to 250 characters.');
        await c.update({ submitted: false }, q);
    }
    await doc.update({ state, note: state === 'Rejected' ? note.trim() : null }, q);
    return { state };
});