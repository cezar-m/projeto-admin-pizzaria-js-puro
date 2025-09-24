Object.assign(window.paginas, {
	atualizar_usuarios:`
		<div class="container">
			<h2>Atualizar Usuário</h2>
			<form id="formAtualizarUsuario">
				<input type="text" id="nome" placeholder="Nome">
				<input type="email" id="email" placeholder="E-mail">
				<input type="password" id="senha" placeholder="Senha (opcional)">
				<select id="acesso">
					<option value="usuario">Usuario</option>
					<option value="admin">Admin</option>
				</select>
				<button type="submit">Atualizar</button>
			</form>
			<p id="mensagem"></p>
		</div>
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
		`
});

document.addEventListener("click", (e) => {
	const btn = e.target.closest("#voltarDashboard");
	if(!btn) return;
	
	e.preventDefault();
	console.log('Botão voltar clicado');  // debugger
	if(window.inicializarAdminDashboard === 'function') {
		window.inicializarAdminDashboard();
	} else {
		window.location.href = "admin_dashboard.html";
	}
});