// Script de données de démonstration : npm run seed
// ATTENTION : vide les collections avant d'insérer les données.
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Service = require('./models/Service');
const DossierMedical = require('./models/DossierMedical');
const RendezVous = require('./models/RendezVous');
const Ordonnance = require('./models/Ordonnance');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);

  await Promise.all([
    User.deleteMany(),
    Service.deleteMany(),
    DossierMedical.deleteMany(),
    RendezVous.deleteMany(),
    Ordonnance.deleteMany(),
  ]);

  // User.create() déclenche le pre('save') => mots de passe hachés
  const admin = await User.create({ nom: 'Admin', email: 'admin@cabinet.tn', password: 'admin123', role: 'admin' });
  const drSalah = await User.create({
    nom: 'Dr Salah Ben Ali', email: 'salah@cabinet.tn', password: 'medecin123', role: 'medecin', specialite: 'Cardiologue',
  });
  const drMeriem = await User.create({
    nom: 'Dr Meriem Trabelsi', email: 'meriem@cabinet.tn', password: 'medecin123', role: 'medecin', specialite: 'Généraliste',
  });
  const patient = await User.create({ nom: 'Ahmed Patient', email: 'patient@cabinet.tn', password: 'patient123' });

  // Relation N:N : Dr Meriem travaille dans 2 services
  await Service.create([
    { nom: 'Cardiologie', description: 'Maladies du cœur et des vaisseaux', medecins: [drSalah._id] },
    { nom: 'Médecine générale', description: 'Consultations générales', medecins: [drMeriem._id] },
    { nom: 'Urgences', description: 'Prise en charge rapide', medecins: [drSalah._id, drMeriem._id] },
  ]);

  await DossierMedical.create({
    patient: patient._id,
    dateNaissance: new Date('1998-05-14'),
    telephone: '22 123 456',
    groupeSanguin: 'O+',
    allergies: ['Pénicilline'],
    antecedents: 'Asthme léger',
  });

  console.log('Données de démonstration insérées :');
  console.log(`  admin    -> ${admin.email} / admin123`);
  console.log(`  médecins -> ${drSalah.email}, ${drMeriem.email} / medecin123`);
  console.log(`  patient  -> ${patient.email} / patient123`);

  await mongoose.disconnect();
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
