const express = require('express');
const {
  getRendezVous,
  getRendezVousById,
  createRendezVous,
  updateStatut,
  deleteRendezVous,
} = require('../controllers/rendezVousController');
const { protect, authorize } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);

router.route('/').get(getRendezVous).post(authorize('patient'), createRendezVous);
router.route('/:id').get(getRendezVousById).delete(authorize('admin'), deleteRendezVous);
router.patch('/:id/statut', updateStatut);

module.exports = router;
