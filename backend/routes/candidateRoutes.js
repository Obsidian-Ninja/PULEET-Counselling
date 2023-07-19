import express from 'express';
import { getProfile, saveProfile } from "../controllers/candidateController.js";
import { protect } from "../middleware/authMiddleware.js";
import { candidateOnly } from '../middleware/authMiddleware.js';
import { myProofs, parseProof, uploadProof, submitApplication, downloadProof } from '../controllers/proofs.js';

const router = express.Router();

router.use(protect, candidateOnly);

router.get("/profile", getProfile);
router.put("/profile", saveProfile);

router.get('/proofs', myProofs);
router.get('/proofs/:id', downloadProof);
router.put('/proofs/:kind', parseProof, uploadProof);
router.post('/submit', submitApplication);

export default router;