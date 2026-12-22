const User = require('../models/User');
const Service = require('../models/Service');
const generateToken = require('../utils/generateToken');

// Réponse commune après inscription / connexion
const userResponse = (user) => ({
  _id: user._id,
  nom: user.nom,
  email: user.email,
  role: user.role,
  specialite: user.specialite,
  token: generateToken(user._id),
});

// @route  POST /api/auth/register  (public)
// On peut s'inscrire comme patient ou médecin — jamais comme admin (sécurité)
const register = async (req, res, next) => {
  try {
    const { nom, email, password, role = 'patient', specialite, services = [] } = req.body;

    if (!nom || !email || !password) {
      return res.status(400).json({ message: 'Nom, email et mot de passe sont obligatoires' });
    }

    if (!['patient', 'medecin'].includes(role)) {
      return res.status(403).json({ message: 'Rôle non autorisé à l’inscription' });
    }

    if (role === 'medecin') {
      if (!specialite) {
        return res.status(400).json({ message: 'La spécialité est obligatoire pour un médecin' });
      }
      // le médecin choisit lui-même ses services (relation N:N), sans passer par l'admin
      if (!Array.isArray(services) || services.length === 0) {
        return res.status(400).json({ message: 'Choisissez au moins un service' });
      }
      const nbServices = await Service.countDocuments({ _id: { $in: services } });
      if (nbServices !== services.length) {
        return res.status(400).json({ message: 'Un des services choisis est introuvable' });
      }
    }

    const existe = await User.findOne({ email });
    if (existe) {
      return res.status(409).json({ message: 'Cet email est déjà utilisé' });
    }

    // le mot de passe est haché automatiquement par le pre('save') du modèle
    const user = await User.create({
      nom,
      email,
      password,
      role,
      specialite: role === 'medecin' ? specialite : undefined,
    });

    // on ajoute le médecin dans le tableau "medecins" de chaque service choisi
    // $addToSet : ajoute l'id seulement s'il n'y est pas déjà (pas de doublon)
    if (role === 'medecin') {
      await Service.updateMany({ _id: { $in: services } }, { $addToSet: { medecins: user._id } });
    }

    // pas de token ici : l'utilisateur doit ensuite se connecter via /login
    res.status(201).json({
      message: 'Compte créé avec succès, vous pouvez vous connecter',
      user: { _id: user._id, nom: user.nom, email: user.email, role: user.role },
    });
  } catch (error) {
    next(error);
  }
};

// @route  POST /api/auth/login  (public)
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email et mot de passe sont obligatoires' });
    }

    // +password : on force la sélection du champ masqué par select:false
    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Email ou mot de passe incorrect' });
    }

    res.status(200).json(userResponse(user));
  } catch (error) {
    next(error);
  }
};

// @route  GET /api/auth/me  (privé)
const getMe = async (req, res) => {
  res.status(200).json(req.user); // req.user est rempli par le middleware protect
};

module.exports = { register, login, getMe };
