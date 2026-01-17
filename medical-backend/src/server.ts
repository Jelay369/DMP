import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import routes from './routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api', routes);

// Route de test
app.get('/', (req, res) => {
  res.json({ 
    message: 'API Système de Gestion de Dossiers Médicaux', 
    version: '1.0.0',
    status: 'running'
  });
});

// Gestion des erreurs 404
app.use((req, res) => {
  res.status(404).json({ error: 'Route non trouvée' });
});

// Démarrage du serveur
app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════╗
║   🏥 SYSTÈME DE GESTION MÉDICALE - API           ║
║   🚀 Serveur démarré sur le port ${PORT}           ║
║   📡 http://localhost:${PORT}                      ║
║   📚 Base de données: dmp_final                   ║
╚═══════════════════════════════════════════════════╝
  `);
});