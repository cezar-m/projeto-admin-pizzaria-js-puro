import { db } from "./db.js";

const PedidoModel = {
	create: (pedido, callback) => {
		const { nome_cliente, telefone, endereco, forma_pagamento, status, id_usuario, itens } = pedido;
		
		if(!id_usuario) return callback(new Error("id_usuario não definido"));
		
		const statusFinal = status && status.trim() !== "" ? status : "Pendente";
		
		const data = new Date();
		const y = data.getFullYear();
		const m = String(data.getMonth() + 1).padStart(2, "0");
		const d = String(data.getDate()).padStart(2, "0");
		
		db.query(
			"SELECT COUNT(*) AS count FROM pedidos WHERE DATE(data_pedido) = CURDATE()", [],
			(err, result) => {
				if(err) return callback(err);
				
				const sequenciaNumeros = result[0].count + 1;
				const numero_pedido = `PED-${y}${m}${d}-${String(sequenciaNumeros).padStart(3, "0")}`;
				
				db.query(
					"INSERT INTO pedidos (numero_pedido, nome_cliente, telefone, endereco, forma_pagamento, status, id_usuario) VALUES(?, ?, ?, ?, ?, ?, ?)",
					[numero_pedido, nome_cliente, telefone, endereco, forma_pagamento, statusFinal, id_usuario],
					(err2, result2) => {
						if(err2) return callback(err2);
						
						const pedidoId = result2.insertId;
						
						if(!Array.isArray(itens) || itens.length === 0) {
							return callback(null, { id: pedidoId, numero_pedido, ...pedido });
						}
						
						const itensValues = itens.map(item => [
							pedidoId,
							item.sabor || "",
							item.tamanho || "",
							Number(item.quantidade) || 0,
							parseFloat(item.preco.toString().replace(",", ".")) || 0,
							item.observacoes || null
						]);
						
						db.query(
							"INSERT INTO itens_pedidos (id_pedido, sabor, tamanho, quantidade, preco, observacoes) VALUES ?",
							[itensValues],
							(err3) => {
								if(err3) return callback(err3);
								callback(null, { id: pedidoId, numero_pedido, ...pedido });
							}
						);
					}
				);
			}
		);
	},
	
	update: (id, pedido, id_usuario, callback) => {
		const { nome_cliente, telefone, endereco, forma_pagamento, status, itens } = pedido;
		const statusFinal = status && status.trim() !== "" ? status : "Pendente";

		db.query(
			"UPDATE pedidos SET nome_cliente=?, telefone=?, endereco=?, forma_pagamento=?, status=? WHERE id=? AND id_usuario=?",
			[nome_cliente, telefone, endereco, forma_pagamento, statusFinal, id, id_usuario],
			(err) => {
				if(err) return callback(err);
					
				if(Array.isArray(itens) && itens.length > 0) {
					db.query("DELETE FROM itens_pedidos WHERE id_pedido=?", [id], (err2) => {
						if(err2) return callback(err2);
						
						const itensValues = itens.map(item => [
							id,
							item.sabor || "",
							item.tamanho || "",
							Number(item.quantidade) || 0,
							parseFloat(item.preco.toString().replace(",", ".")) || 0,
							item.observacoes
						]);
						
						db.query(
							"INSERT INTO itens_pedidos (id_pedido, sabor, tamanho, quantidade, preco, observacoes) VALUES ?",
							[itensValues],
							(err3) => {
								if(err3) return callback(err3);
								callback(null, { id, ...pedido });
							}
						);
					});
				} else {
					callback(null, { id, ...pedido });
				}
			}
		)		
	},
	
	getByUser: (id_usuario, callback) => {
		const query = `
			SELECT p.id AS pedido_id, p.numero_pedido, p.nome_cliente, p.telefone, p.endereco,
				p.forma_pagamento, p.status, p.data_pedido,
				i.id AS item_id, i.sabor, i.tamanho, i.quantidade, i.preco, i.observacoes
			FROM pedidos p 
			LEFT JOIN itens_pedidos i ON p.id = i.id_pedido
			WHERE p.id_usuario = ?
			ORDER BY p.data_pedido DESC
		`;
		db.query(query, [id_usuario], (err, results) => {
			if(err) return callback(err);
			
			const pedidos = {};
			results.forEach(row => {
				if(!pedidos[row.pedido_id]) {
					pedidos[row.pedido_id] = {
						id: row.pedido_id,
						numero_pedido: row.numero_pedido,
						nome_cliente: row.nome_cliente,
						telefone: row.telefone,
						endereco: row.endereco,
						forma_pagamento: row.forma_pagamento,
						status: row.status,
						data_pedido: row.data_pedido,
						itens: []
					};
				}
				if(row.item_id) {
					pedidos[row.pedido_id].itens.push({
						id: row.item_id,
						sabor: row.sabor,
						tamanho: row.tamanho,
						quantidade: row.quantidade,
						preco: row.preco,
						observacoes: row.observacoes
					});
				}
			});
			
			callback(null, Object.values(pedidos));
		});
	},
	
	delete: (id, id_usuario, callback) => {
		db.query("DELETE FROM itens_pedidos WHERE id_pedido = ?", [id], (err) => {
			if(err) return callback(err);
			
			db.query(
				"DELETE FROM pedidos WHERE id = ? AND id_usuario = ?", [id, id_usuario],
				callback
			);
		});
	}
};

export default PedidoModel;