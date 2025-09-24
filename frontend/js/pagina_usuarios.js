async function inicializarAtualizacaoUsuario() {
	const form = document.getElementById("formAtualizarUsuario");
	const nomeInput = document.getElementById("nome");
	const emailInput = document.getElementById("email");
	const senhaInput = document.getElementById("senha");
	const acessoSelect = document.getElementById("acesso");
	const mensagem = document.getElementById("mensagem");
	
	if(!form || !nomeInput || !emailInput || !acessoSelect || !mensagem) {
		console.error("Algum elemento do formulário não foi encontrado!");
		return;
	}
	
	const token = localStorage.getItem("token");
	if(!token) {
		alert("Usuário não logado");
		window.location.href = "index.html" // redireciona para login
		return;
	}
	
	try {
		// Buscar dados do usuário logado
		const res = await fetch("http://localhost:3000/auth/me", {
			headers: { "Authorization": `Bearer ${token}` }
		});
		
		if(!res.ok) {
			if(res.status == 401) {
				alert("Sessão expirada. Faça login novamente.");
				localStorage.removeItem("token");
				window.location.href = "index.html";
			}
			const erro = await res.json();
			mensagem.textContent = erro.message || "Erro ao buscar usuário";
			mensagem.style.color = "red";
			return;
		}
		
		const usuario = await res.json();
		
		// Preencher campos do formulário
		nomeInput.value = usuario.nome || "";
		emailInput.value = usuario.email || "";
		acessoSelect.value = usuario.acesso || "usuario";
		
		// Submissão do formulário
		form.addEventListener("submit", async (e) => {
			e.preventDefault();
			
			const nome = nomeInput.value.trim();
			const email = emailInput.value.trim();
			const senha = senhaInput.value.trim();
			const acesso = acessoSelect.value;
			
			if(!nome || !email) {
				mensagem.textContent = "Preencha nome e e-mail!";
				mensagem.style.color = "red";
				return;
			}
			
			try {
				const resAtual = await fetch(`http://localhost:3000/usuarios/${usuario.id}`, {
					method: "PUT",
					headers: {
						"Content-Type": "application/json",
						"Authorization": `Bearer ${token}`
					},
					body: JSON.stringify({ nome, email, senha, acesso })
				});
				
				const data = await resAtual.json();
				
				if(!resAtual.ok) {
					mensagem.textContent = data.message || "Erro ao atualizar usuário";
					mensagem.style.color = "red";
					return;
				}
				
				mensagem.innerHTML = `<h2 style="color:green";>Usuário atualizado com sucesso!</h2>`;
				setTimeout(() => {
					const h2 = mensagem.querySelector("h2");
					if(h2) h2.style.display = "none";
				}, 2000);
			
			} catch (erroUpdate) {
				console.error("Erro ao atualizar usuário:", erroUpdate);
				mensagem.textContent = "Erro ao atualizar usuário";
				mensagem.style.color = "red";
			} 
		});
	} catch (err) {
		console.error("Erro ao carregar usuário:", err);
		mensagem.textContent = "Erro ao carregar usuário";
		mensagem.style.color = "red";
	}
}

// Torna a função glogal para poder chamar quando a página carregar
window.inicializarAtualizacaoUsuario = inicializarAtualizacaoUsuario;