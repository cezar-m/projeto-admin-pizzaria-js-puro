import { db } from './db.js';
import bcrypt from 'bcrypt';

export const UsuarioModel = {
	// Cria usuário com senha criptografada.
	create: async ({ nome, email, senha, acesso }) => {
		// Gera o hash da senha usando 10 rounds (custo)
		const hash = await bcrypt.hash(senha, 10);
		return new Promise((resolve, reject) => {
			db.query(
			  "INSERT INTO usuarios (nome, email, senha, acesso) VALUES (?, ?, ?, ?)",
			  // access || 'usuario' garante que, se acesso não for passado, o usuário vira usuario
			  [nome, email, hash, acesso || 'usuario'],
			  (err, result) => {
				  if(err) reject(err);
				  else resolve(result);
			  }
			);
		});
	},
	
	// Busca usuário pelo email (login).
	findByEmail: (email) => {
		return new Promise((resolve, reject) => {
			db.query("SELECT * FROM usuarios WHERE email= ?", [email], (err, result) => {
				if(err) reject(err);
				else resolve(result[0]);
			});
		});
	},
	
	// Busca usuário pelo id (perfil).
	findById: (id) => {
		return new Promise((resolve, reject) => {
			db.query("SELECT id, nome, email, acesso FROM usuarios WHERE id = ?", [id], (err, results) => {
				if(err) reject(err);
				else resolve(results[0]);
			});
		});
	},
	
	// Atualiza dados do usuário (com ou sem senha).
	// Busca apenas campos públicos (id, nome, email, acesso) por segurança — não retorna a senha.
	update: async (id, { nome, email, senha }) => {
		// Se o usuário enviar nova senha, geramos o hash; senão hash fica undefined
		const hash = senha ? await bcrypt.hash(senha, 10) : undefined;
		const query = `UPDATE usuarios SET nome=?, email=?, ${senha ? ', senha=?' : ''} WHERE id=?`;
		const params = senha ? [nome, senha, hash, id] : [nome, email, id];
		
		return new Promise((resolve, reject) => {
			db.query(query, params, (err, result) => {
				if(err) reject(err);
				else resolve(result);
			});
		});
	},
	
	// Exclui usuário.
	delete: (id) => {
		return new Promise((resolve, reject) => {
			db.query("DELETE FROM usuarios WHERE id=?", [id], (err, result) => {
				if(err) reject(err);
				else resolve(result);
			});
		});
	},
	
	// Retorna lista de usuários.
	getAll: () => {
		return new Promise((resolve, reject) => {
			db.query("SELECT id, nome, email, acesso FROM usuarios", (err, results) => {
				if(err) reject(err);
				else resolve(results);
			});
		});
	}
};