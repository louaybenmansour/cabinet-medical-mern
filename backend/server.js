require('dotenv').config(); // charge les variables du fichier .env dans process.env
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middlewares/errorMiddleware');

const app = express();

// Middlewares globaux
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' })); // autorise le front React
app.use(express.json()); // lit le corps JSON des requêtes => req.body

// Route de test (utile pour vérifier que l'API est en ligne sur Render)
app.get('/', (req, res) => {
  res.json({ message: 'API Cabinet Médical opérationnelle' });
});

// Routes de l'API
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/services', require('./routes/serviceRoutes'));
app.use('/api/rendez-vous', require('./routes/rendezVousRoutes'));
app.use('/api/dossiers', require('./routes/dossierRoutes'));
app.use('/api/ordonnances', require('./routes/ordonnanceRoutes'));

// Gestion des erreurs (toujours en dernier)
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// On démarre le serveur seulement après la connexion à MongoDB
connectDB().then(() => {
  app.listen(PORT, () => console.log(`Serveur démarré sur le port ${PORT}`));
});
