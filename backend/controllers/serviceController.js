const Service = require('../models/Service');

// @route  GET /api/services  (privé, tous les rôles)
// populate() remplace les ObjectIds du tableau "medecins" par les vrais documents User
const getServices = async (req, res, next) => {
  try {
    const services = await Service.find()
      .populate('medecins', 'nom email specialite')
      .sort({ nom: 1 });
    res.status(200).json(services);
  } catch (error) {
    next(error);
  }
};

// @route  GET /api/services/liste  (PUBLIC) — seulement les noms, pour le formulaire d'inscription
const getServicesListe = async (req, res, next) => {
  try {
    const services = await Service.find().select('nom').sort({ nom: 1 });
    res.status(200).json(services);
  } catch (error) {
    next(error);
  }
};

// @route  GET /api/services/:id  (privé)
const getServiceById = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id).populate('medecins', 'nom email specialite');
    if (!service) {
      return res.status(404).json({ message: 'Service introuvable' });
    }
    res.status(200).json(service);
  } catch (error) {
    next(error);
  }
};

// @route  POST /api/services  (admin)
const createService = async (req, res, next) => {
  try {
    const { nom, description, medecins } = req.body;
    const service = await Service.create({ nom, description, medecins });
    res.status(201).json(service);
  } catch (error) {
    next(error);
  }
};

// @route  PUT /api/services/:id  (admin)
const updateService = async (req, res, next) => {
  try {
    const { nom, description, medecins } = req.body;
    const service = await Service.findByIdAndUpdate(
      req.params.id,
      { nom, description, medecins },
      { returnDocument: 'after', runValidators: true } // renvoie le document APRÈS modification
    ).populate('medecins', 'nom email specialite');

    if (!service) {
      return res.status(404).json({ message: 'Service introuvable' });
    }
    res.status(200).json(service);
  } catch (error) {
    next(error);
  }
};

// @route  DELETE /api/services/:id  (admin)
const deleteService = async (req, res, next) => {
  try {
    const service = await Service.findByIdAndDelete(req.params.id);
    if (!service) {
      return res.status(404).json({ message: 'Service introuvable' });
    }
    res.status(200).json({ message: 'Service supprimé' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getServices, getServicesListe, getServiceById, createService, updateService, deleteService };
