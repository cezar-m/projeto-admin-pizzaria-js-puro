import { db } from '../models/db.js';
import bcrypt from 'bcrypt';

// Criar usuarios
export const register = async (req, res) => {
	const { nome, email, senha, acesso } = req.body;
	const hash = await bcrypt.hash(senha, 10);
	db.query (
		"INSERT INTO usuarios (nome, email, senha, acesso) VALUES(?, ?, ?, ?)",
		[nome, email, hash, acesso || 'usuario'],
		(err, result) => {
			if(err) return res.status(500).json(err);
			res.json({ message: "Usuário criado com sucesso" });
		}
	);
};

// Retorna todos os usuários
export const getUsuarios = (req, res) => {
	// err: contém o erro caso a query falhe (ex.: sintaxe errada, conexão perdida).
    // results: contém o resultado da query, ou seja, um array de objetos com os registros
	db.query("SELECT id, nome, email, acesso FROM usuarios", (err, results) => {
		if(err) return  res.status(500).json(err);
		res.json(results);
	});
};

export const updateUsuario = async (req, res) => {
	const { id } = req.params;
	const { nome, email, senha } = req.body;
	// senha é o valor que vem do req.body (a senha enviada pelo usuário).
    // Se senha existe (não é undefined ou null ou string vazia), então executa await bcrypt.hash(senha, 10)
	// Caso contrário (senha não existe), o valor de hash será undefined
	const hash = senha ? await bcrypt.hash(senha, 10) : undefined;
	
	const query = `UPDATE usuarios SET nome=?, email=? ${senha ? ', senha=?' : ''} WHERE id=?`;
	const params = senha ? [nome, email, hash, id] : [nome, email, id];
	
	db.query(query, params, (err, results) => {
		if(err) return res.status(500).json(err);
		res.json({ message: "Usuário atualizado" });
	});
};

export const deleteUsuario = (req, res) => {
	const { id } = req.params;
	db.query("DELETE FROM usuarios WHERE id=?", [id], (err, result) => {
		if(err) return res.status(500).json(err);
		res.json({ message: "Usuário excluído" });
	});
};

// Busca usuários por id
export const getUsuarioById = (req, res) => {
	const { id } = req.params; // pega o id da URL
	db.query(
		"SELECT id, nome, email, acesso FROM usuarios WHERE id = ?",
		[id],
		(err, results) => {
			if(err) return res.status(500).json(err);
			if(results.length === 0) {
				return res.status(404).json({ message: "Usuário não encontrado" });
			}
			res.json(results[0]); // Retorna um objeto {id, nome, email, acesso}
		}
	);
};