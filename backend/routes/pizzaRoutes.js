import express from 'express';
import { addPizza, updatePizza, deletePizza, getPizzas } from '../controllers/PizzaController.js';
import { verifyToken } from '../middlewares/authMiddleware.js';
import { upload } from '../middlewares/uploadMiddleware.js';

const router = express.Router();

router.get('/', verifyToken, getPizzas);
router.post('/', verifyToken, upload.single('imagem'), addPizza); // campo 'imagem' do form
router.put('/:id', verifyToken, upload.single('imagem'), updatePizza);
router.delete('/:id', verifyToken, deletePizza);

export default router;