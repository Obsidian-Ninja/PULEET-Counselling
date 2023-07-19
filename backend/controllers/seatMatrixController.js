import { CATEGORIES } from "../config/categories.js";
import Branch from "../models/Branch.js";
import SeatMatrix from "../models/SeatMatrix.js";
import { write, check } from '../models/Admission.js';

export const listCategories = (req, res) => {
    res.json(CATEGORIES);
};

export const listSeats =  async (req, res) => {
    try {
        const seats = await SeatMatrix.findAll({
            where: { branchId: req.params.branchId },
            order: [['category', 'ASC']],
    });
        res.json(seats);
    } catch (error) {
        console.log("Error fetching the seats: ", error);
        return res.status(500).json({ message: 'Server error'});
    }
};

export const setSeats = write(async (req, q) => {

    const branch = await Branch.findByPk(req.params.branchId, q);
    check(branch, 'Branch missing.', 404);
    const { seats } = req.body;
    check(
        seats && typeof seats === 'object' && !Array.isArray(seats) && Object.keys(seats).length,
        'Enter seat counts.'
    );
    for (const [category, count] of Object.entries(seats)) {
        check(
            CATEGORIES.includes(category) && Number.isInteger(count) && count >= 0 && count <= 500,
            'Invalid seat count or category.'
        );
        await SeatMatrix.upsert({ branchId: branch.id, category, seats: count }, q);
    }
    const rows = await SeatMatrix.findAll({ ...q, where: { branchId: branch.id } });
    await branch.update({ seats: rows.reduce((sum, r) => sum + r.seats, 0) }, q);
    return rows;
});