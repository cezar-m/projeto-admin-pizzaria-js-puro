// =========================
// Proteção da página
// =========================
document.addEventListener("DOMContentLoaded", () => {
	const nomeUsuario = localStorage.getItem("nomeUsuario");
	
	// Se não estiver logado -> volta para Login
	if(!nomeUsuario || nomeUsuario === "undefined") {
		window.location.href = "index.html";
		return;
	}
	
	// Se estiver logado -> carrega dashboard
	initDashboard();
	
	// Saudação
	const saudacao = document.getElementById("saudacao");
	if(saudacao) {
		saudacao.textContent = `${nomeUsuario}!`;
	}
	
	//Hamburger
	const hamburger = document.getElementById("hamburger");
	const menu = document.getElementById("menu");
	
	if(hamburger && menu) {
		hamburger.addEventListener("click", () => {
			menu.classList.toggle("show"); // adiciona/remove a classe 'show'
		});
	}
	
	
	// Logout
	const logoutBtn = document.getElementById("logoutBtn");
	if(logoutBtn) {
		logoutBtn.addEventListener("click", () => {
			localStorage.removeItem("nomeUsuario");
			window.location.href = "index.html";  // redireciona para Login
		});
	}
});

// =========================
// Funções do Dashboard
// =========================
function carregar(pagina) {
	const conteudo = window.paginas[pagina] || `<p>Página não encontrada!</p>`;
	document.getElementById("conteudo").innerHTML = conteudo;
	
	// Destacar menu ativo
	document.querySelectorAll("nav li").forEach(li => li.classList.remove("active"));
	const menuItem = document.getElementById(`menu-${pagina}`);
	if(menuItem) menuItem.classList.add("active");

	// Inicializa funções específicas da página
	if(pagina === "atualizar_usuarios") {
		setTimeout(() => inicializarAtualizacaoUsuario(), 0);
	}
	// Inicializa funções específicas da página
	if(pagina === "gerenciar_usuarios") {
		setTimeout(() => inicializarGerenciarUsuario(), 0);
	}
	
	// Inicializa funções específicas da página
	if(pagina === "gerenciar_pizzas") {
		setTimeout(() => inicializarGerenciarPizzas(), 0);
	}
	
	// Inicializa funções específicas da página
	if(pagina === "gerenciar_pedidos") {
		setTimeout(() => inicializarGerenciarPedidos(), 0);
	}
}

function initDashboard() {
	document.getElementById("header").innerHTML = window.header;
	document.getElementById("menu").innerHTML = window.menuHTML;
	document.getElementById("rodape").innerHTML = window.rodape;
	
	carregar('principal'); // pagina inicial
}

window.carregar = carregar;
window.initDashboard = initDashboard;