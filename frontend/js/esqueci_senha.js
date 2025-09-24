document.addEventListener("DOMContentLoaded", () => {
	const form  = document.getElementById("formEsqueciSenha");
	const emailInput = document.getElementById("email");
	const mensagem = document.getElementById("mensagem");
	
	if(!form || !emailInput || !mensagem) return;
	
	const emailLocal = localStorage.getItem("emailUsuario");
	if(emailLocal && emailLocal !== "undefined") emailInput.value = emailLocal;
	
	form.addEventListener("submit", async (e) => {
		e.preventDefault();
		const email = emailInput.value.trim();
		if(!email) {
			mensagem.textContent = "Por favor, digite seu e-mail";
			mensagem.style.color = "red";
		}
		
		mensagem.textContent = "Verificando e-mail...";
		mensagem.style.color = "black";
		
		try {
			const res = await fetch("http://localhost:3000/auth/redefinirSenha/email", {
				method: "PUT",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ email }),
			});
			
			const data = await res.json();
			console.log(res.status, data);
			
			if(!res.ok) {
				mensagem.textContent = data.mensagem || "Erro ao solicitar redefinição.";
				mensagem.style.color = "red";
				return;
			}
			
			localStorage.setItem("emailUsuario", email);
			window.location.href = "alterar_senha.html";
		} catch (err) {
			mensagem.textContent = "Não foi possível conectar ao servidor.";
			mensagem.style.color = "red";
			console.error(err);
		}
	});
});