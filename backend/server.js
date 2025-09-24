import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import authRoutes from './routes/authRoutes.js';
import usuarioRoutes from './routes/usuarioRoutes.js';
import pizzaRoutes from './routes/pizzaRoutes.js';
import pedidoRoutes from './routes/pedidoRoutes.js';		
		
dotenv.config();
const app = express();

// Importa uma função que converte import.meta.url (URL do módulo ES) em caminho de arquivo — necessário porque __dirname e __filename não existem nativamente em ES Modules.
// Para conseguir usar __dirname e ESModules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(cors());
app.use(bodyParser.json());

// Servir arquivos estáticos do frontend
app.use(express.static(path.join(__dirname, 'public')));

// Expor a pasta uploads para o frontend
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Rotas
app.use('/auth', authRoutes);
app.use('/usuarios', usuarioRoutes);
app.use('/pizzas', pizzaRoutes);
app.use('/pedidos', pedidoRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Sevidor rodando na porta ${PORT}`));