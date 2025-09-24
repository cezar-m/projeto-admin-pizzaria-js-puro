document.addEventListener('DOMContentLoaded', () => {
	const acesso = localStorage.getItem("acesso") || "usuario"; // "admin" ou "usuario"
	
	let menuHTML = `
		<ul>
			<li id="menu-gerenciar_pizzas"><a href="#" onclick="carregar('gerenciar_pizzas'); return false;">Gerenciar Pizzas</a></li>
			<li id="menu-gerenciar_pedidos"><a href="#" onclick="carregar('gerenciar_pedidos'); return false;">Gerenciar Pedidos</a></li>
			<li id="menu-atualizar_usuarios"><a href="#" onclick="carregar('atualizar_usuarios'); return false;">Atualizar Usuários</a></li>
	`;
	
	if(acesso === "admin") {
		menuHTML += `
			<li id="menu-gerenciar_usuarios"><a href="#" onclick="carregar('gerenciar_usuarios'); return false;">Gerenciar Usuários</a></li>
		`;
	}
	
	menuHTML += `</ul>`;
	
	window.menuHTML = menuHTML;
	
	const adminLink = document.getElementById("menu");
	if(adminLink) {
		adminLink.innerHTML = menuHTML;
	} else {
		console.error("Elemento #menu não encontrado");
	}
});