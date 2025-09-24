window.inicializarGerenciarPizzas = function() {
	const container = document.getElementById("conteudo");
	container.innerHTML = `
		<div id="paginaPizzas">
			<h2>Gerenciar Pizzas</h2>
			<form id="formPizza" enctype="multipart/form-data">
				<input type="hidden" id="pizzaId">
				<input type="text" id="nome" placeholder="Nome da Pizza">
				<input type="text" id="sabor" placeholder="Sabor">
				<input type="text" id="quantidade" placeholder="Quantidade">
				<input type="text" id="preco" placeholder="Preço">
				<input type="file" id="imagem" accep="image/*">
				<img id="previewImagem" style="display:none; width:100px; margin-top:10px; border-radius:8px;">
				<button type="submit">Salvar Pizza</button>
			</form>
			
			<!-- Campo de pesquisa -->
			<div id="campoPesquisaPizza" style="display:flex; align-items:center; justify-content:center; gap:8px; margin-top:20px;">
				<label for="pesquisaPizza" style="font-weight:bold;">Buscar Pizzas:</label>
				<input type="text" id="pesquisaPizza" placeholder="Pesquisar por nome..." style="width:30%; padding:6px; border:1px solid #ccc; border-radius:6px;">
			</div>
			
			<div id="listaPizzas"></div>
			<div id="paginacaoPizzas" style="margin-top:15px; text-align:center;"></div>
		
			<!-- Botão de voltar -->
			<button id="voltarDashboard"
				style="
					background: #d32f2f;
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
		</div>
	`;
	
	document.getElementById("voltarDashboard").addEventListener("click", (e) => {
		e.preventDefault();
		if(window.inicializarAdminDashboard) {
			window.inicializarAdminDashboard();
		} else {
			window.location.href = "admin_dashboard.html";
		}
	})
	
	const token = localStorage.getItem("token");
	const form = document.getElementById("formPizza");
	const lista = document.getElementById("listaPizzas");
	const paginacaoDiv = document.getElementById("paginacaoPizzas");
	const inputImagem = document.getElementById("imagem");
	const preview = document.getElementById("previewImagem");
	const inputPesquisa = document.getElementById("pesquisaPizza");
	const inputPreco = document.getElementById("preco");
	
	let todasPizzas = [];
	let pizzasFiltradas = [];
	
	/* ======== FORMATAR PREÇO EM R$ ======== */
	const formatadorBRL = new Intl.NumberFormat("pt-BR", {
		style: "currency",
		currency: "BRL"
	})
	
	inputPreco.addEventListener("input", (e) => {
		// mantém apenas dígitos
		let valor = e.target.value.replace(/\D/g, "");
		
		if(valor) {
			let numero = parseInt(valor, 10) / 100; // útimos 2 dígitos são centavos
			e.target.value = formatadorBRL.format(numero); // ex: R$ 1.400,55
		} else {
			e.target.value = "";
		}
	});
	
	// Pré-visualização da imagem 
	inputImagem.addEventListener("change", (e) => {
		const file = e.target.files[0];
		if(file) {
			preview.src = URL.createObjectURL(file);
			preview.style.display = "block";
		} else {
			preview.src = "";
			preview.style.display = "none";
		}
	});
	
	// Carregar todas as pizzas
	function carregarPizzas() {
		fetch("http://localhost:3000/pizzas", {
			headers: { "Authorization" : "Bearer " + token }
		})
		.then(res => res.json())
		.then(pizzas => {
			todasPizzas = pizzas;
			aplicarFiltro();
		})
		.catch(err => console.error(err));
	}
	
	function aplicarFiltro() {
		const termo = inputPesquisa.value.toLowerCase();
		pizzasFiltradas = todasPizzas.filter(p => p.nome.toLowerCase().includes(termo));
		renderizarTabela(pizzasFiltradas);
	}
	
	function renderizarTabela(pizzas) {
		lista.innerHTML = "";
		paginacaoDiv.innerHTML = "";
		paginacaoDiv.style.display = "none"; // inicia escondida
		
		// SE NÃO HOUVER PIZZAS ENCONTRADAS
		if(pizzas.length === 0) {
			lista.innerHTML = "<p style='text-align:center; margin-top:15px;'>Pizza não encontrada</p>";
			return;
		}
		
		// Se houver pizzas, mostra a paginação novamente
		paginacaoDiv.style.display = "block";
		
		const table = document.createElement("table");
		table.innerHTML = `
			<tr>
				<th>Nome</th>
				<th>Sabor</th>
				<th>Quantidade</th>
				<th>Preço</th>
				<th>Imagem</th>
				<th>Ações</th>
			</tr>
		`;
		
		const itemsPerPage = 2;
		let currentPage = 1;
		const totalPages = Math.ceil(pizzas.length / itemsPerPage);
		
		function renderPage(page) {
			table.querySelectorAll("tr:not(:first-child)").forEach(tr => tr.remove());
			
			const start = (page - 1) * itemsPerPage;
			const end = start + itemsPerPage;
			const pageItems = pizzas.slice(start, end);
			
			pageItems.forEach(pizza => {
				const tr = document.createElement("tr");
				tr.innerHTML = `
					<td>${pizza.nome}</td>
					<td>${pizza.sabor}</td>
					<td>${pizza.quantidade}</td>
					<td>R$ ${formatadorBRL.format(pizza.preco)}</td>
					<td><img src="http://localhost:3000${pizza.imagem}" width="60" style="border-radius:6px;"></td>
					<td>
						<button class="editar">Editar</button>
						<button class="deletar">Excluir</button>
					</td>
				`;
				
				tr.querySelector(".editar").addEventListener("click", () => {
					document.getElementById("pizzaId").value = pizza.id;
					document.getElementById("nome").value = pizza.nome;
					document.getElementById("sabor").value = pizza.sabor;
					document.getElementById("quantidade").value = pizza.quantidade;
					document.getElementById("preco").value = formatadorBRL.format(pizza.preco); 
					preview.src = `http://localhost:3000${pizza.imagem}`;
					preview.style.display = "block";
				});
				
				tr.querySelector(".deletar").addEventListener("click", () => {
					if(confirm("Deseja excluir esta pizza ?")){
						fetch(`http://localhost:3000/pizzas/${pizza.id}`, {
							method: "DELETE",
							headers: { "Authorization": "Bearer " + token }
						})
						.then(res => res.json())
						.then(resData => {
							alert(resData.message);
							carregarPizzas();
						});
					}
				});
				
				table.appendChild(tr);
			});
			
			paginacaoDiv.innerHTML = `
				<button id="prevPizza" ${page === 1 ? "disabled" : ""}>Anterior</button>
				<span>Página ${page} de ${totalPages || 1}</span>
				<button id="nextPizza" ${page === totalPages ? "disabled" : ""}>Próxima</button>
			`;
			
			document.getElementById("prevPizza").addEventListener("click", () => {
				if(currentPage > 1) {
					currentPage--;
					renderPage(currentPage)
				}
			});
			document.getElementById("nextPizza").addEventListener("click", () => {
				if(currentPage < totalPages) {
					currentPage++
					renderPage(currentPage);
				}
			});
		}
		
		lista.appendChild(table);
		renderPage(currentPage);
	}
	
	inputPesquisa.addEventListener("input", aplicarFiltro);
	
	carregarPizzas();
	
	//Cadastrar / Atualizar pizza
	form.addEventListener("submit", (e) => {
		e.preventDefault();
		const id = document.getElementById("pizzaId").value;
		
		// Converter valor do input (R$ 1.000,22) para 1000.22
		let precoRow = inputPreco.value.replace(/\./g, "").replace(",", ".");
		precoRow = precoRow.replace(/[R$\s]/g, "");
		
		const formData = new FormData();
		formData.append("nome", document.getElementById("nome").value);
		formData.append("sabor", document.getElementById("sabor").value);
		formData.append("quantidade", document.getElementById("quantidade").value);
		formData.append("preco", precoRow);
		if(inputImagem.files[0]) formData.append("imagem", inputImagem.files[0]);
		
		const method = id ? "PUT" : "POST";
		const url = id ? `http://localhost:3000/pizzas/${id}` : "http://localhost:3000/pizzas";
		
		fetch(url, {
			method,
			headers: { "Authorization": "Bearer " + token },
			body: formData
		})
		.then(res => res.json())
		.then(resData => {
			alert(resData.message);
			form.reset();
			preview.src = "";
			preview.style.display = "none";
			carregarPizzas();
		});
	});	
};