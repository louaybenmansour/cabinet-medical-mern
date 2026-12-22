const RendezVous = require('../models/RendezVous');
const Service = require('../models/Service');

// Champs à charger avec populate() pour chaque rendez-vous
const populateRdv = [
  { path: 'patient', select: 'nom email' },
  { path: 'medecin', select: 'nom email specialite' },
  { path: 'service', select: 'nom' },
];

// Vérifie si l'utilisateur connecté a le droit de voir ce rendez-vous
const peutAcceder = (rdv, user) => {
  if (user.role === 'admin') return true;
  const uid = user._id.toString();
  return rdv.patient._id.toString() === uid || rdv.medecin._id.toString() === uid;
};

// @route  GET /api/rendez-vous  (privé)
// Le patient voit ses RDV, le médecin les siens, l'admin tous
const getRendezVous = async (req, res, next) => {
  try {
    let filtre = {};
    if (req.user.role === 'patient') filtre = { patient: req.user._id };
    if (req.user.role === 'medecin') filtre = { medecin: req.user._id };
    if (req.query.statut) filtre.statut = req.query.statut;

    const rdvs = await RendezVous.find(filtre).populate(populateRdv).sort({ date: 1 });
    res.status(200).json(rdvs);
  } catch (error) {
    next(error);
  }
};

// @route  GET /api/rendez-vous/:id  (privé)
const getRendezVousById = async (req, res, next) => {
  try {
    const rdv = await RendezVous.findById(req.params.id).populate(populateRdv);
    if (!rdv) {
      return res.status(404).json({ message: 'Rendez-vous introuvable' });
    }
    if (!peutAcceder(rdv, req.user)) {
      return res.status(403).json({ message: 'Accès refusé' });
    }
    res.status(200).json(rdv);
  } catch (error) {
    next(error);
  }
};

// @route  POST /api/rendez-vous  (patient)
const createRendezVous = async (req, res, next) => {
  try {
    const { medecin, service, date, motif } = req.body;

    if (!medecin || !service || !date || !motif?.trim()) {
      return res.status(400).json({ message: 'Service, médecin, date et motif sont obligatoires' });
    }

    if (new Date(date) <= new Date()) {
      return res.status(400).json({ message: 'La date doit être dans le futur' });
    }

    // le médecin choisi doit appartenir au service choisi (relation N:N)
    const serviceDoc = await Service.findById(service);
    if (!serviceDoc) {
      return res.status(404).json({ message: 'Service introuvable' });
    }
    const medecinDansService = serviceDoc.medecins.some((id) => id.toString() === medecin);
    if (!medecinDansService) {
      return res.status(400).json({ message: "Ce médecin n'appartient pas à ce service" });
    }

    // le médecin ne doit pas déjà avoir un RDV actif à la même heure
    const conflit = await RendezVous.findOne({
      medecin,
      date: new Date(date),
      statut: { $in: ['en_attente', 'confirme'] },
    });
    if (conflit) {
      return res.status(409).json({ message: 'Ce créneau est déjà réservé' });
    }

    const rdv = await RendezVous.create({
      patient: req.user._id,
      medecin,
      service,
      date,
      motif,
    });

    const rdvComplet = await rdv.populate(populateRdv);
    res.status(201).json(rdvComplet);
  } catch (error) {
    next(error);
  }
};

// @route  PATCH /api/rendez-vous/:id/statut  (privé)
// Médecin/admin : confirmer, terminer, annuler — Patient : annuler seulement
const updateStatut = async (req, res, next) => {
  try {
    const { statut } = req.body;
    const rdv = await RendezVous.findById(req.params.id);
    if (!rdv) {
      return res.status(404).json({ message: 'Rendez-vous introuvable' });
    }

    const uid = req.user._id.toString();
    if (req.user.role === 'patient') {
      if (rdv.patient.toString() !== uid || statut !== 'annule') {
        return res.status(403).json({ message: 'Un patient peut seulement annuler ses rendez-vous' });
      }
    }
    if (req.user.role === 'medecin' && rdv.medecin.toString() !== uid) {
      return res.status(403).json({ message: "Ce rendez-vous n'est pas le vôtre" });
    }

    rdv.statut = statut;
    await rdv.save(); // save() vérifie l'enum du statut
    const rdvComplet = await rdv.populate(populateRdv);
    res.status(200).json(rdvComplet);
  } catch (error) {
    next(error);
  }
};

// @route  DELETE /api/rendez-vous/:id  (admin)
const deleteRendezVous = async (req, res, next) => {
  try {
    const rdv = await RendezVous.findByIdAndDelete(req.params.id);
    if (!rdv) {
      return res.status(404).json({ message: 'Rendez-vous introuvable' });
    }
    res.status(200).json({ message: 'Rendez-vous supprimé' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getRendezVous, getRendezVousById, createRendezVous, updateStatut, deleteRendezVous };
