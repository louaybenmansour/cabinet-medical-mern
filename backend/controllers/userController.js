const User = require('../models/User');
const Service = require('../models/Service');

// @route  GET /api/users?role=medecin  (admin)
const getUsers = async (req, res, next) => {
  try {
    const filtre = req.query.role ? { role: req.query.role } : {};
    const users = await User.find(filtre).sort({ createdAt: -1 });
    res.status(200).json(users);
  } catch (error) {
    next(error);
  }
};

// @route  POST /api/users  (admin) — créer un médecin ou un autre admin
const createUser = async (req, res, next) => {
  try {
    const { nom, email, password, role, specialite } = req.body;
    const user = await User.create({ nom, email, password, role, specialite });
    res.status(201).json({ _id: user._id, nom: user.nom, email: user.email, role: user.role, specialite: user.specialite });
  } catch (error) {
    next(error);
  }
};

// @route  PUT /api/users/:id  (admin)
const updateUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur introuvable' });
    }

    const { nom, email, role, specialite, password } = req.body;
    if (nom !== undefined) user.nom = nom;
    if (email !== undefined) user.email = email;
    if (role !== undefined) user.role = role;
    if (specialite !== undefined) user.specialite = specialite;
    if (password) user.password = password; // sera re-haché par le pre('save')

    await user.save();
    res.status(200).json({ _id: user._id, nom: user.nom, email: user.email, role: user.role, specialite: user.specialite });
  } catch (error) {
    next(error);
  }
};

// @route  DELETE /api/users/:id  (admin)
const deleteUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: 'Vous ne pouvez pas supprimer votre propre compte' });
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur introuvable' });
    }

    // on retire le médecin supprimé de tous les services (côté N:N)
    await Service.updateMany({}, { $pull: { medecins: user._id } });

    res.status(200).json({ message: 'Utilisateur supprimé' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getUsers, createUser, updateUser, deleteUser };
