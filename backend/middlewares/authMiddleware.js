import jwt from 'jsonwebtoken';

export const verifyToken = (req, res, next) => {
	// pega o header Authorization (ex.: "Bearer <token>")
	const authHeader = req.headers['authorization'];
	if(!authHeader) 
	return res.status(401).json({ message: "Token não fornecido" });
	
	// divide em ["Bearer", "<token>"]
	const token  = authHeader.split(' ')[1];
	if(!token) return res.status(401).json({ message: "Token não fornecido" });
	try {
		// verifica e decodifica o token usando a chave secreta
		const decoded = jwt.verify(token, process.env.JWT_SECRET);
		   // anexa os dados do token (payload) ao objeto req para os próximos middlewares/handlersr
		req.user = decoded; // Aqui teremos req.user.if e req.user.acesso
		next();
	} catch (err) {
		// token inválido ou expirado
		return res.status(403).json({ message: "Token inválido" });
	}
};
	
// Middleware para verificar se o usuário é admin
export const isAdmin = (req, res, next) => {
	if(req.user.acesso !== 'admin') {
		return res.status(403).json({ message: "Acesso negado. Apenas administradores." });
	}
	next();
};