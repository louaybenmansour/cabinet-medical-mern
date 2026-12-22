const DossierMedical = require('../models/DossierMedical');
const RendezVous = require('../models/RendezVous');

// @route  GET /api/dossiers/me  (patient)
const getMonDossier = async (req, res, next) => {
  try {
    const dossier = await DossierMedical.findOne({ patient: req.user._id }).populate('patient', 'nom email');
    if (!dossier) {
      return res.status(404).json({ message: 'Aucun dossier médical pour le moment' });
    }
    res.status(200).json(dossier);
  } catch (error) {
    next(error);
  }
};

// @route  PUT /api/dossiers/me  (patient) — crée le dossier s'il n'existe pas (upsert)
const saveMonDossier = async (req, res, next) => {
  try {
    const { dateNaissance, telephone, groupeSanguin, allergies, antecedents } = req.body;

    // Validation : tous les champs sont obligatoires
    const manquants = [];
    if (!dateNaissance) manquants.push('date de naissance');
    if (!telephone || !telephone.trim()) manquants.push('téléphone');
    if (!groupeSanguin || groupeSanguin === 'Inconnu') manquants.push('groupe sanguin');
    if (!Array.isArray(allergies) || allergies.length === 0) manquants.push('allergies');
    if (!antecedents || !antecedents.trim()) manquants.push('antécédents');
    if (manquants.length > 0) {
      return res.status(400).json({ message: `Champs obligatoires manquants : ${manquants.join(', ')}` });
    }

    if (!/^[0-9+\s]{8,15}$/.test(telephone)) {
      return res.status(400).json({ message: 'Numéro de téléphone invalide (8 chiffres minimum)' });
    }
    if (new Date(dateNaissance) > new Date()) {
      return res.status(400).json({ message: 'La date de naissance ne peut pas être dans le futur' });
    }

    const dossier = await DossierMedical.findOneAndUpdate(
      { patient: req.user._id },
      { dateNaissance, telephone, groupeSanguin, allergies, antecedents },
      { returnDocument: 'after', upsert: true, runValidators: true, setDefaultsOnInsert: true }
    ).populate('patient', 'nom email');

    res.status(200).json(dossier);
  } catch (error) {
    next(error);
  }
};

// @route  GET /api/dossiers/patient/:patientId  (médecin, admin)
// Un médecin ne peut consulter que le dossier de SES patients
const getDossierPatient = async (req, res, next) => {
  try {
    const { patientId } = req.params;

    if (req.user.role === 'medecin') {
      const estSonPatient = await RendezVous.exists({ medecin: req.user._id, patient: patientId });
      if (!estSonPatient) {
        return res.status(403).json({ message: "Ce patient n'a aucun rendez-vous avec vous" });
      }
    }

    const dossier = await DossierMedical.findOne({ patient: patientId }).populate('patient', 'nom email');
    if (!dossier) {
      return res.status(404).json({ message: "Ce patient n'a pas encore rempli son dossier" });
    }
    res.status(200).json(dossier);
  } catch (error) {
    next(error);
  }
};

module.exports = { getMonDossier, saveMonDossier, getDossierPatient };
