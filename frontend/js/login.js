document.addEventListener("DOMContentLoaded", () => {
	const form = document.getElementById("loginForm");
	const emailInput = document.getElementById("email");
	const senhaInput = document.getElementById("senha");
	
	// Criar elemento para mensagem de erro
	const errorMsg =  document.createElement("p");
	errorMsg.style.color = "red";
	errorMsg.style.fontSize = "14px";
	errorMsg.style.marginTop = "6px";
	errorMsg.style.display = "none"; // inicialmente escondido
	form.appendChild(errorMsg);
	
	// =========================
	// Clique em "Esqueci a senha"
	// =========================
	const esqueceuLink = document.getElementById("esqueceu");
	esqueceuLink.addEventListener("click", (e) => {
		e.preventDefault
		const email = emailInput.value.trim();
		if(email) {
		  // Salva no localStorage
		  localStorage.setItem("emailUsuario", email);
		}
		// abre a página esqueci_senha.html
		window.location.href = "esqueci_senha.html" 
	})
	
	// =========================
	// Submissão do login
	// =========================
	form.addEventListener("submit", async (e) => {
		e.preventDefault();
		
		const email = emailInput.value.trim();
		const senha = senhaInput.value.trim();
		
		// Validação campos vazios
		if(!email || !senha) {
			errorMsg.textContent = "Preencha todos os campos!";
			errorMsg.style.display = "block";
			return;
		}
		
		try {
			const response = await fetch("http://localhost:3000/auth/login", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ email, senha }),
			});
			
			const data = await response.json();
			
			if(!response.ok) {
				errorMsg.textContent = data.message || "Email ou senha invalidos!";
				errorMsg.style.display = "block";
				return;
			}
			
			// Login bem-sucedido
			errorMsg.style.display = "none";
			localStorage.setItem("token", data.token);
			localStorage.setItem("nomeUsuario", data.user.nome);
			localStorage.setItem("acesso", data.user.acesso);
			
			// Sempre redireciona para admin_dashboard.html
			window.location.href = "admin_dashboard.html";
			
		} catch(err) {
			errorMsg.textContent = "Erro ao conectar ao servidor!";
			errorMsg.style.display = "block";
			console.error(err);
		}
	});
});