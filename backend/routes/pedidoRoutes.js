import express from "express";
import { criarPedido, listarPedidos, atualizarPedido, deletarPedido, getStatusOptions } from "../controllers/PedidoController.js";
import { verifyToken } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/", verifyToken, criarPedido);       // Criar pedido
router.get("/", verifyToken, listarPedidos);      // Listar pedidos do usuário
router.put("/:id", verifyToken, atualizarPedido); // Atualizar pedido
router.delete("/:id", verifyToken, deletarPedido); // Deleta pedido
router.get("/status", verifyToken, getStatusOptions);

export default router;