const mongoose = require('mongoose');

// Entité 3 : Service médical (Cardiologie, Pédiatrie...)
// Relation Many-to-Many : un service a plusieurs médecins,
// et un médecin peut travailler dans plusieurs services.
const serviceSchema = new mongoose.Schema(
  {
    nom: { type: String, required: [true, 'Le nom du service est obligatoire'], unique: true, trim: true },
    description: { type: String, trim: true },
    // Tableau d'ObjectIds avec ref => relation N <-> N
    medecins: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Service', serviceSchema);
