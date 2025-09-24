import { db } from '../models/db.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

export const login = (req, res) => {
	const {email, senha} = req.body;
	db.query(
		"SELECT * FROM usuarios WHERE email = ?",
		[email],
		async (err, results) => {
			if(err) return res.status(500).json(err);
			if(results.length === 0) return res.status(400).json({ message: "Usuário não encontrado" });
			
			const user = results[0];
			const match = await bcrypt.compare(senha, user.senha);
			if(!match) return res.status(400).json({ message: "Senha incorreta" });
			
			const token = jwt.sign({ id: user.id, acesso: user.acesso }, process.env.JWT_SECRET, { expiresIn: '1d' });
			res.json({ token, user: { id: user.id, nome: user.nome, acesso: user.acesso } });
		}
	);
};

export const logout = (req, res) => {
	// Como JWT é statelles, so respondemos que o logout ocorreu
	res.json({ message: "Logout realizado com sucesso" });
};

export const me = (req, res) => {
	const authHeader = req.headers["authorization"];
	const token = authHeader && authHeader.split(" ")[1];
	// "Bearer token"
	
	if(!token) {
		return res.status(401).json({ message: "Token não encontrado" });
	}
	
	try {
		const decoded = jwt.verify(token, process.env.JWT_SECRET);
		
		db.query(
			"SELECT id, nome, email, acesso FROM usuarios WHERE id = ?",
			[decoded.id],
			(err, results) => {
				if(err) return res.status(500).json(err);
				if(results.length === 0) return res.status(404).json({ message: "Usuário não encontrado" });
				
				res.json(results[0]); // retorna { id, nome, email, acesso }  
			}
		);
	} catch(err) {
		return res.status(401).json({ message: "Token inválido" });
	}
};

// Redefinir senha pelo email
export const redefinirSenha = async (req, res) => {
	const { email, senha } = req.body;
	
	if(!email || !senha) {
		return res.status(400).json({ message: 'Email e senha são obrigatórios' });
	}
	
	try {
		const hash = await bcrypt.hash(senha, 10);
		
		db.query(
			"UPDATE usuarios SET senha = ? WHERE email = ?", [hash, email], (err,result) => {
				if(err) return res.status(500).json({ message: err.message });
				
				if(result.affectedRows === 0) {
					return res.status(404).json({ message: 'Email não encontrado' });
				}
				
				res.json({ message: 'Senha redefinida com sucesso' });
			}
		);
	} catch(err) {
		res.status(500).json({ message: err.message });
	}
};

export const solicitarRedefinirSenha = (req, res) => {
	console.log("Recebi solicitação:", req.body);
	
	const { email } = req.body;
	if(!email) return res.status(400).json({ message: "Email é obrigatório" });
	
	db.query("SELECT * FROM usuarios WHERE email = ?", [email], (err, results) => {
		if(err) {
			console.error("Erro na query:", err);
			return res.status(500).json({ message: err.message });
		}
		
		console.log("Resultados da query:", results);
		
		if(results.length === 0) return res.status(400).json({ message: "Email não encontrado" });
		
		res.json({ message: "Email encontrado, prossiga para alterar senha" });
	})
}