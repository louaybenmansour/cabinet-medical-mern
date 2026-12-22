const mongoose = require('mongoose');

// Entité 4 : Rendez-vous — relation 1:N (un patient / un médecin a plusieurs rendez-vous)
const rendezVousSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    medecin: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
    date: { type: Date, required: [true, 'La date est obligatoire'] },
    motif: { type: String, trim: true },
    statut: {
      type: String,
      enum: ['en_attente', 'confirme', 'annule', 'termine'],
      default: 'en_attente',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('RendezVous', rendezVousSchema);
