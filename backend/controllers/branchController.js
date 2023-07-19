import { write, check } from '../models/Admission.js';
import Preference from '../models/Preference.js';
import Branch from "../models/Branch.js";

const readBranch = (body) => {
    if (typeof body?.institute !== 'string' || typeof body?.name !== 'string' || body.name.length > 255 || body.institute.length > 255)
        return { error: 'Invalid branch details' };
    const institute = (body.institute || '').trim();
    const name = (body.name || '').trim();
    // Capacity comes from the category matrix.

    if(!institute || !name) {
        return {error: "Institute and Name are required fields"};
    }

    return { institute, name };
};

export const listBranches = async (req, res) => {
    try {
        const branches = await Branch.findAll({ order: [['id', 'ASC']] });
        res.json(branches);
    } catch (error) {
        console.log("Error fetching the branches: ", error);
        return res.status(500).json({message: 'Server error'});
    }
};

export const addBranch = write(
    async (req, q) => {

        const data = readBranch(req.body);
        check(!data.error, data.error);
        return Branch.create(data, q);
    }
);

async function editable(id, q) {
    const b = await Branch.findByPk(id, q);
    check(b, 'Branch missing.', 404);
    check(
        !(await Preference.count({ ...q, where: { branchId: id } })),
        'Branch already chosen by a candidate.',
        409
    );
    return b;
}

export const deleteBranch = write(
    async (req, q) => {

        await (await editable(req.params.id, q)).destroy(q);
        return { message: 'Branch deleted' };
    }
);

export const updateBranch = write(
    async (req, q) => {

        const data = readBranch(req.body);
        check(!data.error, data.error);
        return (await editable(req.params.id, q)).update(data, q);
    }
);