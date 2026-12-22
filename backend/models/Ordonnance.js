const mongoose = require('mongoose');

// Entité 5 : Ordonnance — interaction rédigée par le médecin à la fin d'un rendez-vous
const ordonnanceSchema = new mongoose.Schema(
  {
    rendezVous: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'RendezVous',
      required: true,
      unique: true, // une seule ordonnance par rendez-vous
    },
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    medecin: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    // Sous-documents : liste des médicaments prescrits
    medicaments: [
      {
        nom: { type: String, required: true, trim: true },
        posologie: { type: String, required: true, trim: true }, // ex : "1 comprimé matin et soir"
        duree: { type: String, required: true, trim: true }, // ex : "7 jours"
      },
    ],
    notes: { type: String, required: [true, 'Les notes sont obligatoires'], trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Ordonnance', ordonnanceSchema);
