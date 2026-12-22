const mongoose = require('mongoose');

// Entité 2 : Dossier médical — relation 1:1 avec un patient (User)
const dossierMedicalSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true, // un seul dossier par patient => relation 1:1
    },
    dateNaissance: { type: Date, required: [true, 'La date de naissance est obligatoire'] },
    telephone: { type: String, required: [true, 'Le téléphone est obligatoire'], trim: true },
    groupeSanguin: {
      type: String,
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Inconnu'],
      default: 'Inconnu',
    },
    allergies: [{ type: String, trim: true }],
    antecedents: { type: String, required: [true, 'Les antécédents sont obligatoires'], trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('DossierMedical', dossierMedicalSchema);
