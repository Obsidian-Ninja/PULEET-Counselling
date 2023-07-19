import express from 'express'
import { adminOnly, protect } from '../middleware/authMiddleware.js';
import { listBranches, addBranch, updateBranch, deleteBranch } from '../controllers/branchController.js';

const router = express.Router();

router.use(protect);

router.get('/', listBranches);
router.post('/', adminOnly, addBranch);
router.put('/:id', adminOnly, updateBranch);
router.delete('/:id', adminOnly, deleteBranch);

export default router;