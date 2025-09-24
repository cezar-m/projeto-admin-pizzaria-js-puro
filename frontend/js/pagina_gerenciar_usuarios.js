// Garante que a função seja global
window.inicializarGerenciarUsuario = function() {
	const acesso = localStorage.getItem("acesso") || "usuario";
	const container = document.getElementById("conteudo");
	container.innerHTML = `
		<h2>Gerenciar Usuários</h2>
		<div id='usuariosList'></div>
		<div id="paginacao"></div>
		<!-- Botão de voltar -->
		<button id="voltarDashboard"
			style="
				background: #007bff;
				color: #fff;
				border: none;
				padding: 10px 18px;
				border-radius: 18px;
				cursor: pointer;
				margin-top: 20px;
				font-weight: bold;
			">
			Voltar ao Dashboard
		</button>
	`;
	
	document.getElementById("voltarDashboard").addEventListener("click", (e) => {
		e.preventDefault();
		if(window.inicializarAdminDashboard) {
			window.inicializarAdminDashboard();
		} else {
			window.location.href = "admin_dashboard.html";
		}
	})
	
	// Chama a rota do backend
	fetch("http://localhost:3000/usuarios", { 
		headers: {
			"Authorization": "Bearer " + localStorage.getItem("token") // se usar JWT
		}
	})
	.then(res => res.json())
	.then(data => {
		const listDiv = document.getElementById("usuariosList");
		const paginacaoDiv = document.getElementById("paginacao")
		listDiv.innerHTML = "";
		paginacaoDiv.innerHTML = "";
		
		const table = document.createElement("table");
		table.innerHTML = `
			<tr>
				<th>Nome</th>
				<th>Email</th>
				<th>Acesso</th>
				<th>Ações</th>
			</tr>
		`;
		
		const itemsPerPage = 2;
		let currentPage = 1;
		const totalPages = Math.ceil(data.length / itemsPerPage);
		
		
		function renderPage(page) {
			// Limpa linhas antingas (mantém o cabeçalho)
			table.querySelectorAll("tr:not(:first-child)").forEach(tr => tr.remove());
			
			const start = (page - 1) * itemsPerPage;
			const end = start + itemsPerPage;
			const pageItems = data.slice(start, end);
			
			pageItems.forEach(user => {
				const tr = document.createElement("tr");
				tr.innerHTML = `
					<td>${user.nome}</td>
					<td>${user.email}</td>
					<td>${user.acesso}</td>
					<td></td>
				`;
			
				if(acesso === "admin") {
					const btn = document.createElement("button");
					btn.textContent = "Deletar";
					btn.addEventListener("click", () => {
					if(confirm(`Deseja deletar o usuário ${user.nome}?`)) {
						fetch(`http://localhost:3000/usuarios/${user.id}`, {
							method: "DELETE",
							headers: {
								"Content-Type": "application/json",
								"Authorization": "Bearer " + localStorage.getItem("token")
							}
					})
					.then(res => res.json())
					.then(resData => {
						alert(resData.message);
						window.inicializarGerenciarUsuario(); // regarrega lista
					});
					}
				});
				tr.querySelector("td:last-child").appendChild(btn);
			}
		
			table.appendChild(tr);
		});
		
		/* Atualiza os botões de paginaçao */
		paginacaoDiv.innerHTML =`
			<button id="prevPage" ${page === 1 ? "disabled" : ""}>Anterior</button>
			<span>Página ${page} de ${totalPages}</span>
			<button id="nextPage" ${page === totalPages  ? "disabled" : ""}>Próxima</button>
		`;
		
		document.getElementById("prevPage").addEventListener("click", () => {
			if(currentPage > 1) {
				currentPage--;
				renderPage(currentPage);
			}
		});
		document.getElementById("nextPage").addEventListener("click", () => {
			if(currentPage < totalPages) {
				currentPage++;
				renderPage(currentPage);
			}
		});
		}
		
		listDiv.appendChild(table);
		renderPage(currentPage);
	})
	.catch(err => console.error(err));
};