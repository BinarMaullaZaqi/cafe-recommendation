import { Router } from 'express';
import { register, login, getProfile } from '../controllers/authController.js';
import { getRecommendations } from '../controllers/spkController.js';
import { verifyToken, verifyAdmin } from '../middleware/auth.js';
import {
  getCafes, createCafe, updateCafe, deleteCafe,
  getCriteria, createCriteria, updateCriteria, deleteCriteria,
  createSubCriteria, updateSubCriteria, deleteSubCriteria,
  getAlternativeValues, saveAlternativeValues
} from '../controllers/adminController.js';

const router = Router();

// --- Auth Routes ---
router.post('/auth/register', register);
router.post('/auth/login', login);
router.get('/auth/profile', verifyToken, getProfile);

// --- SPK Core Route ---
router.post('/spk/recommendations', getRecommendations);

// --- Cafe Routes ---
router.get('/cafes', getCafes);
router.post('/cafes', verifyAdmin, createCafe);
router.put('/cafes/:id', verifyAdmin, updateCafe);
router.delete('/cafes/:id', verifyAdmin, deleteCafe);

// --- Criteria Routes ---
router.get('/criteria', getCriteria);
router.post('/criteria', verifyAdmin, createCriteria);
router.put('/criteria/:id', verifyAdmin, updateCriteria);
router.delete('/criteria/:id', verifyAdmin, deleteCriteria);

// --- Sub-Criteria Routes ---
router.post('/subcriteria', verifyAdmin, createSubCriteria);
router.put('/subcriteria/:id', verifyAdmin, updateSubCriteria);
router.delete('/subcriteria/:id', verifyAdmin, deleteSubCriteria);

// --- Alternative Values Routes ---
router.get('/alternatives', getAlternativeValues);
router.post('/alternatives', verifyAdmin, saveAlternativeValues);

export default router;
