import { PizzaModel } from '../models/PizzaModel.js';

// Cadastrar pizza com imagem
export const addPizza = async (req, res) => {
	try {
		const { nome, sabor, quantidade, preco } = req.body;
		const id_usuario = req.user.id;
		
		if(!nome || !sabor || !quantidade || !preco) {
			return res.status(400).json({ message: "Todos os campos são obrigatórios" });
		}
		
		if(!req.file) {
			return res.status(400).json({ message: "Imagem de pizza é obrigatória" })
		}
		
		// Sempre salva o caminho relativo acessível pelo frontend
		const imagem = `/uploads/${req.file.filename}`;
		
		const result = await PizzaModel.create({
			nome,
			sabor,
			quantidade,
			preco,
			id_usuario,
			imagem,
		});
		
		res.json({ message: "Pizza cadastrada com sucesso", id: result.insertId });
		
	} catch (err) {
		console.error("Erro ao cadastrar pizza:", err);
		res.status(500).json({ error: err.message });
	}
};

// Atualizar pizza (imagem opcional)
export const updatePizza = async (req, res) => {
	try {
		const { id } = req.params;
		const { nome, sabor, quantidade, preco } = req.body;
	
		if(!nome || !sabor || !quantidade || !preco) {
			return res.status(400).json({ message: "Todos os campos são obrigatórios" });
		}	
		const updateData = { nome, sabor, quantidade, preco };
		
		// Se o usuário enviou uma nova imagem
		if(req.file) {
			updateData.imagem = `/uploads/${req.file.filename}`;
		}
		
		await PizzaModel.update(id, updateData);
		res.json({ message: "Pizza atualizada com sucesso" }); 
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
};

// Deletar pizza
export const deletePizza = async (req, res) => {
	try {
		const { id } = req.params;
		await PizzaModel.delete(id);
		res.json({ message: "Pizza excluída com sucesso" });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
};

// Listar pizza do usuário
export const getPizzas = async (req, res) => {
	try {
		const id_usuario = req.user.id;
		const pizzas = await PizzaModel.getAllByUsuario(id_usuario);
		res.json(pizzas);
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
};