document.addEventListener("DOMContentLoaded", () => {
	// Pegar elementos do DOM
	const form = document.getElementById("formAlterarSenha");
	const emailInput = document.getElementById("email");
	const novaSenhaInput = document.getElementById("novaSenha");
	const confirmarSenhaInput = document.getElementById("confirmarSenha");
	const mensagem = document.getElementById("mensagem");
	
	//Verifica se todos os elementos existem
	if(!form || !emailInput || !novaSenhaInput || !confirmarSenhaInput || !mensagem) {
		console.error("Algum elemento não foi encontrado:", { form, emailInput, novaSenhaInput, confirmarSenhaInput, mensagem });
		return;
	}
	
	// Preencher o e-mail a partir do localStorage
	const email = localStorage.getItem("emailUsuario");
	if(email && email !== "undefined") {
		emailInput.value = email;
		emailInput.readOnly = true; // Opcional: não deixa o usuário alterar
	} else {
		mensagem.textContent = "Erro: e-mail não encontrado Volte para a tela de recuperar senha."
		mensagem.style.color = "red";
		return;
	}
	
	// Submissão do formulário
	form.addEventListener("submit", async (e) => {
		e.preventDefault();
		
		const novaSenha = novaSenhaInput.value.trim();
		const confirmarSenha = confirmarSenhaInput.value.trim();
		
		// Valida campos vazios
		if(!novaSenha || !confirmarSenha) {
			mensagem.textContent = "Preencha todos os campos!";
			mensagem.style.color = "red";
			return;
		}
		
		// Valida se senhas coincidem
		if(novaSenha !== confirmarSenha) {
			mensagem.textContent = "As senhas não coincidem!";
			mensagem.style.color = "red";
			return;
		}
		
		// Mensagem de atualização
		mensagem.textContent = "Atualizando senha....";
		mensagem.style.color = "black";
		
		try {
			// Faz requisição PUT para backend
			const res = await fetch("http://localhost:3000/auth/atualizarSenha", {
				method: "PUT",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ email, senha: novaSenha })
			});
			
			const data = await res.json();
			
			// Verifica se backend retornou erro
			if(!res.ok) {
				mensagem.textContent = data.message || "Erro ao atualizar senha.";
				mensagem.style.color = "red";
				return;
			}
			
			// Sucesso
			mensagem.innerHTML = `
				<h3 style="color:green;">Senha atualizada com sucesso!</h3>
				<a href="index.html" style="color:#6c63ff; font-weight:bold; text-decoration:none; margin-top:20px display:block;">Voltar para login</a>
			`;
			
			localStorage.removeItem("emailUsuario");
			
			// Esconde a mensagem após 1 segundo
			const h3 = mensagem.querySelector("h3");
			setTimeout(() => {
				h3.style.display = "none";
			}, 1000);
		
		} catch (err) {
			mensagem.textContent = "Não foi possível conectar ao servidor.";
			mensagem.style.color = "red";
			console.error(err);
		}
	});
});