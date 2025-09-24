import express from 'express';
import { getUsuarioById, register, getUsuarios, updateUsuario, deleteUsuario } from '../controllers/UsuarioController.js';
import { verifyToken, isAdmin } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/:id', verifyToken, getUsuarioById); 
router.get('/', verifyToken, getUsuarios);
router.post('/register', register);
router.put('/:id', verifyToken, updateUsuario);
router.delete('/:id', verifyToken, isAdmin, deleteUsuario);

export default router;