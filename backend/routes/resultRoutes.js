import express from 'express';
import { protect } from "../middleware/authMiddleware.js";
import { getMyResult, downloadMyResult } from "../controllers/resultController.js";
import { candidateOnly } from '../middleware/authMiddleware.js';
import { decideSeat } from '../controllers/counsellingController.js';

const router = express.Router();

router.use(protect, candidateOnly);

router.get("/me", getMyResult);
router.get("/me/pdf", downloadMyResult);

router.post('/decision', decideSeat);

export default router;