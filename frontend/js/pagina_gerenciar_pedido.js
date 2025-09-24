window.inicializarGerenciarPedidos = function() {
	const container = document.getElementById("conteudo");
	container.innerHTML = `
		<div id="paginaPedidos">
			<h2>Meus Pedidos</h2>
			
			<form id="formPedido">
				<h3>Novo Pedido</h3>
				<input type="hidden" id="pedidoId">
				<input type="text" id="numero_pedido" placeholder="Número do Pedido" readonly>
				<input type="text" id="nome_cliente" placeholder="Nome do cliente">
				<input type="text" id="telefone" placeholder="Telefone">
				<input type="text" id="endereco" placeholder="Endereço">
				<select id="forma_pagamento">
					<option value="">Forma de Pagamento</option>
					<option value="Dinheiro">Dinheiro</option>
					<option value="Cartão">Cartão</option>
					<option value="PIX">PIX</option>
				</select>
				<select id="status">
						<option value="Pendente">Pendente</option>
						<option value="Em andamento">Em andamento</option>
						<option value="Concluido">Concluído</option>
						<option value="Cancelado">Cancelado</option>
				</select>
				
				<h4>Itens</h4>
				<div id="itensPedido"></div>
				<button type="button" id="addItem">+ Adicionar Item</button>
				
				<button type="submit">Salvar Pedido</button>
			</form>
			
			<hr />
			<h3>Pedidos Cadastrados</h3>
			<div style="display:flex; align-items:center; justify-content:center; gap:8px; margin-top:20px;">
				<label for="buscaPedido" style="font-weight:bold;">Buscar Número Pedido:</label>
				<input type="text" id="buscaPedido" placeholder="Buscar por número do pedido" style="width:30%; padding:6px; border:1px solid #ccc; border-radius:6px;">
			</div>
			<div id="listaPedidos"></div>
			
			<button id="voltarDashboard"
				style="background:#d32f2f;color:#fff;border:none;padding:10px 18px;border-radius:18px;cursor:pointer;margin-top:20px;font-weight:bold">
				Voltar ao Dashboard
			</button>
		</div>
	`;
	
	// ===== Voltar ao dashboard =====
	document.getElementById("voltarDashboard").addEventListener("click", () => {
		if(window.inicializarAdminDashboard) window.inicializarAdminDashboard();
		else window.location.href = "admin_dashboard.html"; 
	});
	
	const token = localStorage.getItem("token");
	const lista = document.getElementById("listaPedidos");
	const form = document.getElementById("formPedido");
	const itensDiv = document.getElementById("itensPedido");
	const btnAddItem = document.getElementById("addItem");
	const pedidoIdInput = document.getElementById("pedidoId");
	const numeroPedidoInput = document.getElementById("numero_pedido");
	const statusSelect = document.getElementById("status");
	const telefoneInput = document.getElementById("telefone");
	
	// ===== Formatação BRL =====
	const formatadorBRL = new Intl.NumberFormat("pt-BR", {
		style: "currency",
		currency: "BRL"
	});
	
	// ===== Função de formatação de preço =====
	function formatarPrecoInput(input, valorInicial = 0) {
		// Valor inteiro em centavos
		let valor = Math.round(valorInicial * 100);
		
		const atualizarInput = () => {
			input.value = formatadorBRL.format(valor / 100);
		};
		atualizarInput();
		
		input.addEventListener("input", (e) => {
			const numeros = e.target.value.replace(/\D/g, "");
			valor = numeros ? parseInt(numeros, 10) : 0;
			atualizarInput();
			input.setSelectionRange(input.value.length, input.value.length);
		});
	}
	
	// ===== Máscara de telefone =====
	telefoneInput.addEventListener("input", (e) => {
		let val = e.target.value.replace(/\D/g, "");
		if(val.length > 11) val = val.slice(0,11);
		if(val.length <= 10) e.target.value = val.replace(/(\d{2})(\d{4})(\d{0,4})/, "($1) $2-$3");
		else e.target.value = val.replace(/(\d{2})(\d{5})(\d{0,4})/, "($1) $2-$3");
	});
	
	// ===== Criar item de pedido =====
	function criarItemPedido(itemData = {}) {
		const item = document.createElement("div");
		item.className = "item";
		
		const precoInicial = Number(itemData.preco) || 0;
		
		item.innerHTML = `
			<input type="text" placeholder="Sabor" value="${itemData.sabor || ""}">
			<input type="text" placeholder="Tamanho" value="${itemData.tamanho || ""}">
			<input type="text" placeholder="Quantidade" value="${itemData.quantidade || ""}">
			<input type="text" class="preco" placeholder="Preço">
			<input type="text" placeholder="Observações" value="${itemData.observacoes || ""}">
			<button type="button" class="removeItem">X</button>
		`;
		
		item.querySelector(".removeItem").addEventListener("click", () => item.remove());
		
		// Formatar preço
		const precoInput = item.querySelector(".preco");
		formatarPrecoInput(precoInput, precoInicial);
		
		itensDiv.appendChild(item);
	}
	
	// Botão adicionar item
	btnAddItem.addEventListener("click", () => criarItemPedido());
	
	// ===== Gerar número do pedido =====
	function gerarNumeroPedido() {
		const data = new Date();
		const y = data.getFullYear();
		const m = String(data.getMonth() + 1).padStart(2, '0');
		const d = String(data.getDate()).padStart(2, '0');
		const random = String(Math.floor(Math.random()*900 + 100));
		return `PED-${y}${m}${d}-${random}`;
	}
	
	if(!pedidoIdInput.value) {
		numeroPedidoInput.value = gerarNumeroPedido();
		statusSelect.value = "Pendente";
	}
	
	// ===== Renderizar pedidos =====
	let pedidosTodos = []; // todos os pedidos do servidor
	let pedidosFiltrados = []; // pedidos visíveis (busca/paginação)
	const pedidosPorPagina = 2;
	let paginaAtual = 1;
	
	function renderizarPedidos(pedidos) {
		lista.innerHTML = "";
		if(!pedidos.length) {
			lista.innerHTML = "<p style='text-align:center;margin-top:15px'>Nenhum pedido encontrado</p>";
			return;
		}
		
		pedidosFiltrados = pedidos; // salva os que estão sendo exibidos
		
		const totalPaginas = Math.ceil(pedidos.length / pedidosPorPagina);
		const inicio = (paginaAtual - 1) * pedidosPorPagina;
		const fim = inicio + pedidosPorPagina;
		const pedidosPagina = pedidos.slice(inicio, fim);
		
		pedidosPagina.forEach(p => {
			const titulo = document.createElement("h4");
			titulo.textContent = `Pedido ${p.numero_pedido} - Cliente: ${p.nome_cliente}`;
			titulo.style.marginTop = "25px";
			titulo.style.color = "#333";
			
			const table = document.createElement("table");
			table.className = "pedidoTable";
			table.innerHTML = `
				<thead>
					<tr>
						<th>Nº Pedido</th>
						<th>Cliente</th>
						<th>Telefone</th>
						<th>Endereço</th>
						<th>Pagamento</th>
						<th>Status</th>
						<th>Data</th>
						<th>Ações</th>
					</tr>
				</thead>
				<tbody>
					<tr>
						<td data-label="Numero">${p.numero_pedido}</td>
						<td data-label="Cliente">${p.nome_cliente}</td>
						<td data-label="Telefone">${p.telefone}</td>
						<td data-label="Endereco">${p.endereco}</td>
						<td data-label="Pagamento">${p.forma_pagamento}</td>
						<td data-label="Status">${p.status || "Pendente"}</td>
						<td data-label="Data">${p.data_pedido ? new Date(p.data_pedido).toLocaleDateString("pt-BR") : ""}</td>
						<td>
							<button class="editar" data-id="${p.id}">Editar</button>
							<button class="deletar" data-id="${p.id}">Excluir</button>
						</td>
					</tr>
				</tbody>
			`;
			
			const itensTable = document.createElement("table");
			itensTable.className = "itensTable";
			itensTable.style.marginBottom = "30px";
			itensTable.innerHTML = `
				<thead>
					<tr>
						<th>Sabor</th>
						<th>Tamanho</th>
						<th>Quantidade</th>
						<th>Preço</th>
						<th>Observações</th>
					</tr>
				</thead>
				<tbody>
					${p.itens.map(i =>`
						<tr>
							<td data-label="Sabor">${i.sabor}</td>
							<td data-label="Tamanho">${i.tamanho}</td>
							<td data-label="Quantidade">${i.quantidade}</td>
							<td data-label="Preco">${i.preco !== undefined ? parseFloat(i.preco).toLocaleString('pt-BR',{style:'currency',currency:'BRL'}) : 'R$ 0,00'}</td>
							<td data-label="Observacoes">${i.observacoes}</td>
						</tr>
					`).join("")}
				</tbody>
			`;
			
			// Editar
			table.querySelector(".editar").addEventListener("click", () => {
				pedidoIdInput.value = p.id;
				numeroPedidoInput.value = p.numero_pedido || "";
				document.getElementById("nome_cliente").value = p.nome_cliente;
				telefoneInput.value = p.telefone || "";
				document.getElementById("endereco").value = p.endereco;
				document.getElementById("forma_pagamento").value = p.forma_pagamento;
				statusSelect.value = p.status || "Pendente";
				itensDiv.innerHTML = "";
				p.itens.forEach(i => criarItemPedido(i));
			});
			
			// Deletar
			table.querySelector(".deletar").addEventListener("click", () => {
				
				if(confirm("Deseja excluir este pedido?")) {
					fetch(`http://localhost:3000/pedidos/${p.id}`, {
						method: "DELETE",
						headers: { Authorization: "Bearer " + token }
					})
					.then(res => res.json())
					.then(resData => {
						alert(resData.message);
						carregarPedidos();
					})
					.catch(err => console.error(err));
				}
			});
			
			lista.appendChild(titulo);
			lista.appendChild(table);
			lista.appendChild(itensTable);
		});
		
		// Paginação
		let div = document.getElementById("paginacao");
		if(!div) {
			div = document.createElement("div");
			div.id = "paginacao";
			div.style.textAlign = "center";
			div.style.margin = "20px 0";
			lista.parentNode.insertBefore(div, lista.nextSibling);
		}
		div.innerHTML = "";
		
		const prevBtn = document.createElement("button");
		prevBtn.textContent = "Anterior";
		prevBtn.disabled = paginaAtual === 1;
		prevBtn.style.marginRight = "10px";
		prevBtn.style.padding = "6px 12px";
		prevBtn.style.borderRadius = "6px";
		prevBtn.style.border = "none";
		prevBtn.style.background = paginaAtual === 1 ? "#ccc" : "#1976f2";
		prevBtn.style.color = "#fff";
		prevBtn.style.cursor = paginaAtual === 1 ? "default" : "pointer";
		prevBtn.addEventListener("click", () => { paginaAtual--; renderizarPedidos(pedidosFiltrados); }); 
		
		const nextBtn = document.createElement("button");
		nextBtn.textContent = "Próximo";
		nextBtn.disabled = paginaAtual === Math.ceil(pedidosFiltrados.length / pedidosPorPagina);
		nextBtn.style.marginLeft = "10px";
		nextBtn.style.padding = "6px 12px";
		nextBtn.style.borderRadius = "6px";
		nextBtn.style.border = "none";
		nextBtn.style.background = nextBtn.disabled ? "#ccc" : "#1976d2";
		nextBtn.style.color = "#fff";
		nextBtn.style.cursor = nextBtn.disabled ? "default" : "pointer";
		nextBtn.addEventListener("click", () => { paginaAtual++; renderizarPedidos(pedidosFiltrados); }) 
		
		const info = document.createElement("span");
		info.textContent = `Página ${paginaAtual} de ${Math.ceil(pedidosFiltrados.length / pedidosPorPagina)}`;
		info.style.margin = "0 10px";
		info.style.fontWeight = "bold";
		
		div.appendChild(prevBtn);
		div.appendChild(info);
		div.appendChild(nextBtn);
	}
	
	// Busca pelo número do pedido
	document.getElementById("buscaPedido").addEventListener("input", (e) => {
		const termo = e.target.value.trim().toLowerCase();
		paginaAtual = 1; // sempre volta para primeira página ao buscar
		if(!termo) { 
			renderizarPedidos(pedidosTodos);
			return; 
		}
		const filtrados = pedidosTodos.filter(p => 
			String(p.numero_pedido).toLowerCase().includes(termo)
		);
		renderizarPedidos(filtrados);
	});
	
	// ===== Criar / Editar Pedido =====
	form.addEventListener("submit", (e) => {
		e.preventDefault();
		
		// Validação telefone
		const telefone = telefoneInput.value.trim();
		const regex = /^\(\d{2}\)\s\d{4,5}-\d{4}$/;
		if(!regex.test(telefone)) {
			alert("Número de telefone inválido");
			telefoneInput.focus();
			return;
		}
		
		const itensArray = Array.from(itensDiv.querySelectorAll(".item")).map(div => {
			const [sabor, tamanho, quantidade, preco, observacoes] = div.querySelectorAll("input");
			return {
					sabor: sabor.value.trim(),
					tamanho: tamanho.value.trim(),
					quantidade: parseInt(quantidade.value) || 0,
					preco: parseFloat(preco.value.replace(/[R$\s\.]/g,"").replace(",", ".")) || 0,
					observacoes: observacoes.value.trim()
			};
		}).filter(i => i.sabor && i.quantidade > 0);
	
		if(itensArray.length === 0) {
			alert("O pedido precisa ter ao menos 1 item válido.");
			return;
		}
		
		const pedido = {
			numero_pedido: numeroPedidoInput.value,
			nome_cliente: document.getElementById("nome_cliente").value.trim(),
			telefone,
			endereco: document.getElementById("endereco").value.trim(),
			forma_pagamento: document.getElementById("forma_pagamento").value,
			status: statusSelect.value || "Pendente",
			itens: itensArray
		};
		
		const method = pedidoIdInput.value ? "PUT" : "POST";
		const url = pedidoIdInput.value ? `http://localhost:3000/pedidos/${pedidoIdInput.value}` : "http://localhost:3000/pedidos";
		
		fetch(url, {
			method,
			headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
			body: JSON.stringify(pedido)
		})
		.then(res => res.json())
		.then(resData => {
			if(resData.error){ alert("Erro: " + resData.error); return; }
			alert(resData.message || "Pedido salvo com sucesso!");
			form.reset();
			itensDiv.innerHTML = "";
			pedidoIdInput.value = "";
			numeroPedidoInput.value = gerarNumeroPedido();
			statusSelect.value = "Pendente";
			carregarPedidos();
		})
		.catch(err => { console.error(err); alert("Erro ao enviar pedido. Veja o console."); });
	});
	
	// ===== Carregar pedidos =====
	function carregarPedidos() {
		fetch("http://localhost:3000/pedidos", { headers: { Authorization: "Bearer " + token } })
		.then(res => res.json()) // <- converte resposta para JSON
		.then(pedidos => {
			pedidosTodos = pedidos;
			paginaAtual = 1;
			renderizarPedidos(pedidosTodos);
		})
		.catch(err => console.error(err));
	}
	
	carregarPedidos();
};