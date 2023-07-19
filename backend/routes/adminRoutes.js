import { adminOnly, protect } from "../middleware/authMiddleware.js";
import express from 'express';
import { listCandidates, setMarks, verifyCandidates } from '../controllers/adminController.js';
import { review, decideProof, downloadProof } from '../controllers/proofs.js';
import { merit } from '../controllers/adminController.js';

const router = express.Router();

router.use(protect, adminOnly);

router.get('/candidates', listCandidates);
router.put('/candidates/:id/marks', setMarks);
router.put('/candidates/:id/verify', verifyCandidates)

router.get('/candidates/:id', review);
router.get('/proofs/:id', downloadProof);
router.put('/proofs/:id', decideProof);
router.get('/merit.csv', merit);

export default router;