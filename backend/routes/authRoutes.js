import express from 'express';
import { login, logout, me, redefinirSenha, solicitarRedefinirSenha } from '../controllers/AuthController.js'

const router = express.Router();
router.post('/login', login);
router.post('/logout', logout);
router.get('/me', me);

// Primeiro passo: solicitar link (somente email)
router.put('/redefinirSenha/email', solicitarRedefinirSenha);

// Segundo passo: alterar senha
router.put('/atualizarsenha', redefinirSenha);

export default router;