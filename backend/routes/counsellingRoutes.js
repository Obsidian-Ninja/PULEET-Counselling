import express from 'express';
import { adminOnly, protect } from '../middleware/authMiddleware.js';
import { getCounsellingStatus, runCounselling, publishCounselling, resetCounselling, listAllotments, exportAllotments } from '../controllers/counsellingController.js';
import { history } from '../controllers/counsellingController.js';

const router = express.Router();

router.use(protect);

router.get('/status', getCounsellingStatus);
router.post('/run', adminOnly, runCounselling);
router.post('/publish', adminOnly, publishCounselling);
router.post('/reset', adminOnly, resetCounselling);
router.get('/allotments', adminOnly, listAllotments);
router.get('/allotments.csv', adminOnly, exportAllotments);


router.get('/rounds', adminOnly, history);

export default router;