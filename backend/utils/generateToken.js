const jwt = require('jsonwebtoken');

// Crée un JWT signé contenant l'id de l'utilisateur
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

module.exports = generateToken;
