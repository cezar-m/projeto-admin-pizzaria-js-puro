import { db } from "./db.js";

export const PizzaModel = {
	
	//Cria a pizza
	create: ({ nome, sabor, quantidade, preco, id_usuario, imagem }) => {
		return new Promise((resolve, reject) => {
			const sql = `
				INSERT INTO pizzas (nome, sabor, quantidade, preco, id_usuario, imagem)
				VALUES (?, ?, ?, ?, ?, ?)
			`;
			
			const params = [nome, sabor, quantidade, preco, id_usuario, imagem];
			
			db.query(sql, params, (err, result) => {
				if(err) {
					console.log("Erro ao inserir pizza:", err);
					return reject(err);
				}
				resolve(result);
			});
		});
	},
	
	// Atualiza a pizza os campos
	update: (id, { nome, sabor, quantidade, preco, imagem }) => {
		return new Promise((resolve, reject) => {
			let query = "UPDATE pizzas SET nome=?, sabor=?, quantidade=?, preco=?";
			const params = [nome, sabor, quantidade, preco];
			
			if(imagem) {
				query += ", imagem=?";
				params.push(imagem); // já vem pronto do controller
			}
			
			query += "  WHERE id=?";
			params.push(id);
			
			db.query(query, params, (err, result) => {
				if(err) {
					console.error("Erro ao atualizar a pizza:", err);
					return reject(err);
				}
				resolve(result);
			})
		})
	},
	
	// Deleta a pizza
	delete: (id) => {
		return new Promise((resolve, reject) => {
			db.query("DELETE FROM pizzas WHERE id=?", [id], (err, result) => err ? reject(err) : resolve(result));
		});
	},
	
	// Buscar todas as pizzas de um usuário específico.
	// Recebe id_usuario e retorna todas as pizzas cadastradas por ele
	getAllByUsuario: (id_usuario) => {
		return new Promise((resolve, reject) => {
			db.query(
			  "SELECT * FROM pizzas WHERE id_usuario=?",
			  [id_usuario],
			  (err, results) => err ? reject(err) : resolve(results)
			);
		});
	}
};