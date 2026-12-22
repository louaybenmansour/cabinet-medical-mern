const express = require('express');
const {
  getOrdonnances,
  getOrdonnanceById,
  createOrdonnance,
  updateOrdonnance,
  deleteOrdonnance,
} = require('../controllers/ordonnanceController');
const { protect, authorize } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);

router.route('/').get(getOrdonnances).post(authorize('medecin'), createOrdonnance);
router
  .route('/:id')
  .get(getOrdonnanceById)
  .put(authorize('medecin'), updateOrdonnance)
  .delete(authorize('medecin', 'admin'), deleteOrdonnance);

module.exports = router;
