const express = require('express');
const cors = require('cors');
require('dotenv').config();

const reviewRoutes = require('./routes/reviewRoutes');

const app = express();

// Configuración de CORS
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:4173',
];

app.use(cors({
  origin: (origin, callback) => {
    // Permitir requests sin origin (Postman, health checks)
    if (!origin) return callback(null, true);

    // Permitir localhost en desarrollo
    if (allowedOrigins.includes(origin)) return callback(null, true);

    // Permitir cualquier URL de Vercel del proyecto (los preview deployments cambian)
    if (/^https:\/\/ai-resume-reviewer.*\.vercel\.app$/.test(origin)) {
      return callback(null, true);
    }

    // Rechazar otros orígenes sin crashear el servidor
    callback(null, false);
  },
  credentials: true,
}));

app.use(express.json());

// Rutas
app.use('/api', reviewRoutes);

// Ruta de prueba
app.get('/', (req, res) => {
  res.json({ message: 'AI Resume Reviewer API funcionando' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Servidor corriendo en puerto ${PORT}`);
});