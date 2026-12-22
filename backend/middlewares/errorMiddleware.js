// Route inconnue => 404
const notFound = (req, res, next) => {
  res.status(404).json({ message: `Route introuvable : ${req.originalUrl}` });
};

// Gestionnaire d'erreurs global (reçoit les erreurs passées avec next(error))
const errorHandler = (err, req, res, next) => {
  // ID MongoDB mal formé (ex : /api/services/123)
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Identifiant invalide' });
  }
  // Erreurs de validation du schéma Mongoose
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: messages.join(', ') });
  }
  // Violation d'un index unique (email déjà utilisé, etc.)
  if (err.code === 11000) {
    const champ = Object.keys(err.keyValue)[0];
    return res.status(409).json({ message: `Cette valeur existe déjà (${champ})` });
  }

  console.error(err);
  res.status(500).json({ message: 'Erreur interne du serveur' });
};

module.exports = { notFound, errorHandler };
