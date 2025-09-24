import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Certifica-se de que a pasta 'uploads' existe
const uploadDir = 'uploads/';
if(!fs.existsSync(uploadDir)) {
	fs.mkdirSync(uploadDir, { recursive: true });
} 

// Configuração de armazenamento
const storage = multer.diskStorage({
	destination: (req, file, cb) => {
		cb(null, uploadDir);
	},
	filename: (req, file, cb) => {
		const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9); // uniqueSuffix → gera um número único para evitar sobrescrever arquivos.
		const ext = path.extname(file.originalname);
		cb(null, file.filedname + '-' + uniqueSuffix + ext); // monta o novo nome.
	}
});

// Filrar apenas imagens JPG, JPEG e PNG
const fileFilter = (req, file, cb) => {
	const allowedTypes = /jpeg|jpg|png/;
	const ext = path.extname(file.originalname).toLowerCase();
	//allowedTypes.test(ext) → verifica se a extensão é permitida:	
	// true → Multer aceita o arquivo.
	// false → Multer rejeita e retorna erro.
	if(allowedTypes.test(ext)) {
		cb(null, true);
	} else {
		cb(new Error('Apenas arquivos JPG, JPEG ou PNG são permitidos'));
	}
};

// Exporta omiddleware do multer
export const upload = multer({ storage, fileFilter });