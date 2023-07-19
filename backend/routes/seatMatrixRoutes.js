import express from 'express';
import { adminOnly, protect } from '../middleware/authMiddleware.js';
import { listCategories, listSeats, setSeats } from '../controllers/seatMatrixController.js';

const router = express.Router();

router.use(protect);

router.get('/categories', listCategories);
router.get('/branch/:branchId', listSeats);
router.put('/branch/:branchId', adminOnly, setSeats);

export default router;