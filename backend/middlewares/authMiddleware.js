const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Middleware sentinelle : vérifie le token "Bearer <token>" avant d'accéder aux routes privées
const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Non autorisé : aucun token fourni' });
  }

  try {
    const token = authHeader.split(' ')[1]; // "Bearer abc123" => "abc123"
    const decoded = jwt.verify(token, process.env.JWT_SECRET); // lève une erreur si invalide/expiré

    // on attache l'utilisateur connecté à la requête (sans le mot de passe grâce à select:false)
    req.user = await User.findById(decoded.id);
    if (!req.user) {
      return res.status(401).json({ message: 'Utilisateur introuvable' });
    }

    next(); // tout est bon => on passe au contrôleur
  } catch (error) {
    return res.status(401).json({ message: 'Non autorisé : token invalide ou expiré' });
  }
};

// Middleware de gestion des rôles : authorize('admin') ou authorize('admin', 'medecin')
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Accès refusé : rôle insuffisant' });
    }
    next();
  };
};

module.exports = { protect, authorize };
