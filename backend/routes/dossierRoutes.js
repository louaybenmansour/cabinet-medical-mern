const express = require('express');
const { getMonDossier, saveMonDossier, getDossierPatient } = require('../controllers/dossierController');
const { protect, authorize } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);

router.route('/me').get(authorize('patient'), getMonDossier).put(authorize('patient'), saveMonDossier);
router.get('/patient/:patientId', authorize('medecin', 'admin'), getDossierPatient);

module.exports = router;
