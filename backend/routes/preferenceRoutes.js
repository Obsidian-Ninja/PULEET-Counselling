import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { listPreferences, savePreferences, submitPreferences } from '../controllers/preferenceController.js';
import { candidateOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect, candidateOnly);

router.get('/', listPreferences);
router.put('/', savePreferences);
router.post('/submit', submitPreferences);



export default router;