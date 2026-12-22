const Ordonnance = require('../models/Ordonnance');
const RendezVous = require('../models/RendezVous');

const populateOrd = [
  { path: 'patient', select: 'nom email' },
  { path: 'medecin', select: 'nom specialite' },
  { path: 'rendezVous', select: 'date motif' },
];

// Vérifie que tous les champs de l'ordonnance sont remplis — renvoie un message ou null
const validerOrdonnance = (medicaments, notes) => {
  if (!Array.isArray(medicaments) || medicaments.length === 0) {
    return 'Ajoutez au moins un médicament';
  }
  for (let i = 0; i < medicaments.length; i++) {
    const m = medicaments[i];
    if (!m.nom?.trim() || !m.posologie?.trim() || !m.duree?.trim()) {
      return `Médicament n°${i + 1} : nom, posologie et durée sont obligatoires`;
    }
  }
  if (!notes || !notes.trim()) {
    return 'Les notes sont obligatoires';
  }
  return null;
};

const peutAcceder = (ord, user) => {
  if (user.role === 'admin') return true;
  const uid = user._id.toString();
  return ord.patient._id.toString() === uid || ord.medecin._id.toString() === uid;
};

// @route  GET /api/ordonnances  (privé)
const getOrdonnances = async (req, res, next) => {
  try {
    let filtre = {};
    if (req.user.role === 'patient') filtre = { patient: req.user._id };
    if (req.user.role === 'medecin') filtre = { medecin: req.user._id };

    const ordonnances = await Ordonnance.find(filtre).populate(populateOrd).sort({ createdAt: -1 });
    res.status(200).json(ordonnances);
  } catch (error) {
    next(error);
  }
};

// @route  GET /api/ordonnances/:id  (privé)
const getOrdonnanceById = async (req, res, next) => {
  try {
    const ord = await Ordonnance.findById(req.params.id).populate(populateOrd);
    if (!ord) {
      return res.status(404).json({ message: 'Ordonnance introuvable' });
    }
    if (!peutAcceder(ord, req.user)) {
      return res.status(403).json({ message: 'Accès refusé' });
    }
    res.status(200).json(ord);
  } catch (error) {
    next(error);
  }
};

// @route  POST /api/ordonnances  (médecin)
const createOrdonnance = async (req, res, next) => {
  try {
    const { rendezVous, medicaments, notes } = req.body;

    const erreur = validerOrdonnance(medicaments, notes);
    if (erreur) {
      return res.status(400).json({ message: erreur });
    }

    const rdv = await RendezVous.findById(rendezVous);
    if (!rdv) {
      return res.status(404).json({ message: 'Rendez-vous introuvable' });
    }
    if (rdv.medecin.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Ce rendez-vous n'est pas le vôtre" });
    }
    if (rdv.statut === 'annule') {
      return res.status(400).json({ message: 'Impossible : le rendez-vous est annulé' });
    }

    const dejaFaite = await Ordonnance.findOne({ rendezVous });
    if (dejaFaite) {
      return res.status(409).json({ message: 'Une ordonnance existe déjà pour ce rendez-vous' });
    }

    const ord = await Ordonnance.create({
      rendezVous,
      patient: rdv.patient,
      medecin: req.user._id,
      medicaments,
      notes,
    });

    // la consultation est terminée une fois l'ordonnance rédigée
    rdv.statut = 'termine';
    await rdv.save();

    const ordComplete = await ord.populate(populateOrd);
    res.status(201).json(ordComplete);
  } catch (error) {
    next(error);
  }
};

// @route  PUT /api/ordonnances/:id  (médecin auteur)
const updateOrdonnance = async (req, res, next) => {
  try {
    const ord = await Ordonnance.findById(req.params.id);
    if (!ord) {
      return res.status(404).json({ message: 'Ordonnance introuvable' });
    }
    if (ord.medecin.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Vous n'êtes pas l'auteur de cette ordonnance" });
    }

    const { medicaments, notes } = req.body;
    const erreur = validerOrdonnance(medicaments, notes);
    if (erreur) {
      return res.status(400).json({ message: erreur });
    }

    ord.medicaments = medicaments;
    ord.notes = notes;
    await ord.save();

    const ordComplete = await ord.populate(populateOrd);
    res.status(200).json(ordComplete);
  } catch (error) {
    next(error);
  }
};

// @route  DELETE /api/ordonnances/:id  (médecin auteur ou admin)
const deleteOrdonnance = async (req, res, next) => {
  try {
    const ord = await Ordonnance.findById(req.params.id);
    if (!ord) {
      return res.status(404).json({ message: 'Ordonnance introuvable' });
    }
    if (req.user.role === 'medecin' && ord.medecin.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Vous n'êtes pas l'auteur de cette ordonnance" });
    }

    await ord.deleteOne();
    res.status(200).json({ message: 'Ordonnance supprimée' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getOrdonnances, getOrdonnanceById, createOrdonnance, updateOrdonnance, deleteOrdonnance };
