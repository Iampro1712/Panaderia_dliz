import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import { apiRouter } from './routes/api';
import { pool, conectarDB } from './db';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api', apiRouter);

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'Backend server is running' });
});

// Start server
app.listen(3001, '0.0.0.0', () => {
  console.log(`Servidor corriendo en http://localhost:3001 ${PORT}`);
});

async function startServer() {
  try {
    // Inicializa la conexión a la base de datos antes de levantar el servidor
    await conectarDB();
    
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("No se pudo iniciar el servidor debido a la base de datos", error);
  }
}

startServer();