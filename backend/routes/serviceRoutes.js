const express = require('express');
const {
  getServices,
  getServicesListe,
  getServiceById,
  createService,
  updateService,
  deleteService,
} = require('../controllers/serviceController');
const { protect, authorize } = require('../middlewares/authMiddleware');

const router = express.Router();

// Route publique (déclarée AVANT router.use(protect)) : utilisée par la page d'inscription
router.get('/liste', getServicesListe);

router.use(protect); // toutes les routes suivantes nécessitent d'être connecté

router.route('/').get(getServices).post(authorize('admin'), createService);
router
  .route('/:id')
  .get(getServiceById)
  .put(authorize('admin'), updateService)
  .delete(authorize('admin'), deleteService);

module.exports = router;
