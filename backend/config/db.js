const mongoose = require('mongoose');

// Connexion à MongoDB (Atlas en production, local en développement)
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connecté : ${conn.connection.host}`);
  } catch (error) {
    console.error(`Erreur de connexion MongoDB : ${error.message}`);
    process.exit(1); // on arrête le serveur si la base est inaccessible
  }
};

module.exports = connectDB;
