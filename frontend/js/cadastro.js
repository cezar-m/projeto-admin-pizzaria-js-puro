document.addEventListener("DOMContentLoaded", () => {
	const form = document.getElementById("cadastroForm");
	const mensagem = document.getElementById("mensagem");
	
	form.addEventListener("submit", async (e) => {
		e.preventDefault();
		
		const nome = document.getElementById("nome").value;
		const email = document.getElementById("email").value;
		const senha = document.getElementById("senha").value;
		const acesso = document.getElementById("acesso").value;
		const voltarLogin = document.getElementById("voltarLogin");
	
		try {
			// Envia para o backend (exemplo com fetch e Node)
			const res = await fetch("http://localhost:3000/usuarios/register", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ nome, email, senha, acesso })
			});
			
			const data = await res.json();
			
			if(res.ok){
				mensagem.textContent = "Usuário cadastrado com sucesso!";
				mensagem.style.color = "green";
				form.reset();
			} else {
				mensagem.textContent = data.message || "Erro ao cadastrar!";
				mensagem.style.color = "red";
			}		
		} catch (error) {
			console.error(error);
			mensagem.textContent = "Erro de conexão com o servidor.";
			mensagem.style.color = "red";
		}
	});
});