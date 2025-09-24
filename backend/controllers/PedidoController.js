import PedidoModel from "../models/PedidoModel.js";

// Cria pedido
export const criarPedido = (req, res) => {
	// Pega o ID do usuário autenticado (via middleware de autenticação)
	const id_usuario = req.user?.id;
	
	// Se não houver usuário autenticado, retorna erro 401
	if(!id_usuario) return res.status(401).json({ error: "Usuário não autenticado" });
	
	// Cria o objeto do pedido usuando os dados enviados no corpo da requisição
	const pedido = {
		...req.body, // todos os campos enviados pelo front (nome_cliente, telefone, endereco, etc.)
		id_usuario, // adiciona o id do usuário ao pedido
		itens: Array.isArray(req.body.itens) ? req.body.itens: [] // garante que itens seja sempre array
	};
	
	// Valida se existe pelo menos 1 item no pedido
	if(!pedido.itens.length) return res.status(400).json({ error: "O pedido precisa ter ao menos 1 item." });
	
	// Chama o método create do modelo para inserir o pedido no banco
	PedidoModel.create(pedido, (err, result) => {
		if(err) return res.status(500).json({ error: err.message });// erro interno do servidor
		res.json({ message: "Pedido criado com sucesso!", pedido: result }); // sucesso
	});
};

// Lista Pedidos Usuários
export const listarPedidos = (req, res) => {
	// Pega o ID do usuário autenticado
	const id_usuario = req.user?.id;
	
	// Se não houver usuário autenticado, retorna erro 401
	if(!id_usuario) return res.status(401).json({ error: "Usuário não autenticado" });
   
	// Chama o método getByUser do modelo para buscar todos os pedidos desse usuário
	PedidoModel.getByUser(id_usuario, (err, results) => {
		if(err) return res.status(500).json({ error: err.message }); // erro interno do servidor
		res.json(results);
	});
};

// Atualiza Pedido
export const atualizarPedido = (req, res) => {
	const id = req.params.id; // ID do pedido passado na URL
	const id_usuario = req.user?.id; // ID do usuário autenticado

	// Valida autenticação
	if(!id_usuario) return res.status(401).json({ error: "Usuário não autenticado" });
	
	// Cria objeto com os dados atualizados do pedido
	const pedido = {
		...req.body,
		itens: Array.isArray(req.body.itens) ? req.body.itens : [] // garante que itens seja array
	};
	
	 // Chama o método update do modelo
	PedidoModel.update(id, pedido, id_usuario, (err, result) => {
		if(err) return res.status(500).json({ error: err.message }); // erro interno
		res.json({ message: "Pedido atualizado com sucesso!", pedido: result }); // sucesso
	})
};

// Deletar Pedidos
export const deletarPedido = (req, res) => {
	const id = req.params.id; // ID do pedido
	const id_usuario = req.user?.id; // ID do usuário autenticado
	
	// Valida autenticação
	if(!id_usuario) return res.status(401).json({ error: "Usuário não autenticado" });
	
	// Chama o método delete do modelo
	PedidoModel.delete(id, id_usuario, (err) => {
		if(err) return res.status(500).json({ error: err.message }); // erro interno
		res.json({ message: "Pedido e itens deletados com sucesso!" }); // sucesso
	});
};

// Bucsa status no banco
export const getStatusOptions = (req, res) => {
	const query = "SELECT id, nome FROM status_pedidos";
	
	db.query(query, (err, results) => {
		if(err) {
			console.error("Erro ao buscar status:", err);
			return res.status(500).json({ error: "Erro no servidor" })
		}
		
		// Se quise já formatado para {value, label}
		const formatted = results.map((row) => ({
			value: row.id,
			label: row.nome
		}));
		
		res.json(formatted);
	});
};