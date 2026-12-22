const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Entité 1 : Utilisateur (admin, médecin ou patient)
const userSchema = new mongoose.Schema(
  {
    nom: { type: String, required: [true, 'Le nom est obligatoire'], trim: true },
    email: {
      type: String,
      required: [true, "L'email est obligatoire"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Email invalide'],
    },
    password: {
      type: String,
      required: [true, 'Le mot de passe est obligatoire'],
      minlength: [6, 'Le mot de passe doit contenir au moins 6 caractères'],
      select: false, // jamais renvoyé par défaut dans les requêtes find()
    },
    role: {
      type: String,
      enum: ['admin', 'medecin', 'patient'],
      default: 'patient',
    },
    specialite: { type: String, trim: true }, // utilisé seulement pour les médecins
  },
  { timestamps: true }
);

// Middleware Mongoose : hachage du mot de passe AVANT chaque sauvegarde
userSchema.pre('save', async function () {
  // si le mot de passe n'a pas changé, on ne le re-hache pas
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Méthode d'instance : compare le mot de passe saisi avec le hash stocké
userSchema.methods.matchPassword = function (passwordSaisi) {
  return bcrypt.compare(passwordSaisi, this.password);
};

module.exports = mongoose.model('User', userSchema);
