


async function buscarProdutos() {
    
    const url = "https://dummyjson.com/products?limit=10";
    const tabelaProdutos = document.querySelector("#top-products");
    


    try{
        const resposta = await fetch(url);

        if(!resposta.ok){
            throw new Error("Erro ao obter produtos da API");
        }

        
        const dados = await resposta.json();
        const produtos = dados.products;
        
        tabelaProdutos.innerHTML = "";
        produtos.forEach(function (produto){
            const linha = document.createElement("tr");
            const colunaNome = document.createElement("td");
            const colunaStock = document.createElement("td");
            const colunaPreco = document.createElement("td");

            colunaNome.textContent = produto.title;
            colunaStock.textContent = produto.stock;
            colunaPreco.textContent = produto.price.toLocaleString(
                "pt-PT",
                {
                    style: "currency",
                    currency: "EUR"
                }
            );
            linha.append(colunaNome, colunaStock, colunaPreco);
            tabelaProdutos.appendChild(linha);
        });


    }catch (erro){
        console.error("erro:", erro.message);
        tabelaProdutos.innerHTML = `
            <tr>
                <td colspan="3">
                    Não foi possível carregar os produtos.
                </td>
            </tr>
        `
    }
}

buscarProdutos();

//BOTAO DE MENU
const botaoMenu = document.querySelector(".botao-menu");

botaoMenu.addEventListener("click", ()=>{
    const aberto = document.querySelector(".menu");
    aberto.classList.toggle("aberto");
    if(aberto.classList.contains("aberto")){
        botaoMenu.innerHTML = '<i class="fi-rr-cross-small"></i>';
        document.querySelector(".sidebar-nav", ".sidebar-footer").style.display = "block";
        document.querySelector(".sidebar-footer").style.display = "block";
    }else{
        botaoMenu.innerHTML = '<i class="fi-rr-menu-burger"></i>';
        document.querySelector(".sidebar-nav", ".sidebar-footer").style.display = "none";
        document.querySelector(".sidebar-footer").style.display = "none";
    }
})




//VENDAS FICTÍCIAS

const vendas = [
    {id:1, cliente: "Célio", valor: 120, data: "2026-11-01"},
    {id:2, cliente: "Carlos", valor: 80, data: "2026-11-22"},
    {id:3, cliente: "Ana", valor: 150, data: "2026-10-01"},
    {id:4, cliente: "Maria", valor: 200, data: "2026-11-21"},
    {id:3, cliente: "Ana", valor: 260, data: "2026-09-02"},
    {id:4, cliente: "Mara", valor: 300, data: "2026-10-01"},
    {id:5, cliente: "José", valor: 90, data: "2026-11-20"},
    {id:6, cliente: "João", valor: 180, data: "2026-11-19"},
    {id:7, cliente: "Paula", valor: 250, data: "2026-11-18"},
    {id:8, cliente: "Pedro", valor: 110, data: "2026-11-17"},
    {id:9, cliente: "Sofia", valor: 140, data: "2026-11-16"},
    {id:10, cliente: "Rita", valor: 170, data: "2026-11-15"},
    
];



function calcularIndicadores(vendas){
    const receitaTotal = vendas.reduce(function(total, venda){
        return total + venda.valor;
    }, 0);
    
    const totalVendas = vendas.length;

    const totalClientes = new Set(
        vendas.map(cliente=> cliente.cliente)
    ).size;

    const ticketMedio = vendas.length > 0 ? receitaTotal / totalVendas : 0;

    document.querySelectorAll(".crescimento").forEach(span => {
        span.textContent = "";
    });

    return{
        receitaTotal,
        totalVendas,
        totalClientes,
        ticketMedio
    };
    
}


function atualizarIndicadores(indicadores){
    const totalReceita = document.getElementById("total-receita");
    const totalVendas = document.getElementById("total-vendas");
    const totalClientes = document.getElementById("total-clients");
    const ticketMedio = document.getElementById("ticket-medio");

    totalReceita.textContent = indicadores.receitaTotal.toLocaleString(
        "pt-PT",
        {
            style: "currency",
            currency: "EUR"
        }
    );
    
    totalVendas.textContent = indicadores.totalVendas;
    totalClientes.textContent = indicadores.totalClientes;
    ticketMedio.textContent = indicadores.ticketMedio.toLocaleString(
        "pt-PT",
        {
            style: "currency",
            currency: "EUR"
        }
    );
    
}

const indicadores = calcularIndicadores(vendas);
atualizarIndicadores(indicadores);



// PREPARAR DADOS 

function prepararDados(vendas){

    const vendasPorDia = vendas.reduce((acumulador, venda) =>{
        const data = venda.data.split("T")[0];
        acumulador[data] = (acumulador[data] || 0) + venda.valor;
        
        return acumulador;
    },{});
    
    const labels = Object.keys(vendasPorDia).sort();
    const valores = labels.map(data => vendasPorDia[data]);
    
    return  {
        labels,
        valores,
    
    };
}

function filtrarVendasPeriodo(vendas, dias){
    if(dias === "todas"){
        return vendas;
    }

    const datas = vendas.map(venda => new Date(venda.data));
    const dataMaisRecente = new Date(Math.max(...datas));
    const dataLimite = new Date(dataMaisRecente);

    dataLimite.setDate(
        dataLimite.getDate() - (Number(dias) -1)
    );

    return vendas.filter(venda => {
        const dataVenda = new Date(venda.data);

        return dataVenda >= dataLimite;
    });
}




// GRÁFICO

let graficoVenda;

function criarGrafico(vendas){
    const canvas = document.getElementById("sales-chart");
    const dadosGrafico = prepararDados(vendas);
    if(graficoVenda){
        graficoVenda.destroy();
    }

    graficoVenda = new Chart(canvas, {
        type: "line",
        data:{
            labels: dadosGrafico.labels,
            datasets: [
                {
                    label: "Receita de vendas",
                    data: dadosGrafico.valores,
                    borderColor: "#2563eb",
                    backgroundColor: "rgba(37, 99, 235, 0.1)",
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 4,
                    pointHoverRadius: 7
                }
            ]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins:{
                legend:{
                    display: false
                },

                tooltip:{
                    callbacks:{
                        label: function(context){
                            return context.parsed.y.toLocaleString(
                                "pt-PT",
                                {
                                    style: "currency",
                                    currency: "EUR"
                                }
                            );
                        }
                    }
                }
            },

            scales: {
                y:{
                    beginAtZero: true,
                    ticks:{
                        callback: function(valor){
                            return valor + " €";
                        }
                    }
                }
            }
        }

    });
}

//PAGINAÇÃO DA TABELA DE CLIENTES
let paginaAtual = 1;
let vendasPorPagina = 5;
let vendasTabelaAtual = [];

function criarBotoesPaginacao(totalPaginas){
    const container = document.getElementById("sales-pagination");
    container.innerHTML = "";

    //BOTÃO ANTERIOR
    const botaoAnterior = document.createElement("button");
    botaoAnterior.textContent = "Anterior";
    botaoAnterior.disabled = paginaAtual == 1;

    botaoAnterior.addEventListener("click", ()=>{
        paginaAtual --;
        renderizarPaginaVendas();
    });

    //TEXTO ENTRE OS BOTÕES SOBRE A PÁGINA ATUAL
    const textoPagina = document.createElement("span");
    textoPagina.textContent = `Pagina ${paginaAtual} de ${totalPaginas}`;
    
    //BOTÃO SEGUINTE
    const botaoSeguinte = document.createElement("button");
    botaoSeguinte.textContent = "Seguinte";
    botaoSeguinte.disabled = paginaAtual === totalPaginas;

    botaoSeguinte.addEventListener("click", ()=>{
        paginaAtual ++;
        renderizarPaginaVendas();
    });

    //ADICIONANDO OS BOTÕES NA PÁGINA
    container.append(
        botaoAnterior,
        textoPagina,
        botaoSeguinte
    );
}

//Renderização das páginas

function renderizarPaginaVendas(){
    const tabela = document.getElementById("recent-sales");

    const totalPaginas = Math.max(
        1, 
        Math.ceil(vendasTabelaAtual.length / vendasPorPagina)
    );

    if(paginaAtual > totalPaginas){
        paginaAtual = totalPaginas;
    }

    const inicio = (paginaAtual - 1) * vendasPorPagina;
    const vendasPagina = vendasTabelaAtual.slice(
        inicio,
        inicio + vendasPorPagina
    );

    tabela.innerHTML = "";

    vendasPagina.forEach(venda =>{
        const linha = document.createElement("tr");
        linha.innerHTML =`
            <td>${venda.cliente}</td>
            <td>${new Date(venda.data).toLocaleDateString("pt-PT")}</td>
            <td>${venda.valor.toLocaleString("pt-PT", {
                style: "currency",
                currency: "EUR"
            })}</td>

        `;
        tabela.appendChild(linha);
        
    });
    criarBotoesPaginacao(totalPaginas);

}

// ATUALIZAR TABELA DE VENDAS

function atualizarTabelaVendas(vendas){
    vendasTabelaAtual = [...vendas].sort((a, b) => {
        return new Date(b.data) - new Date(a.data);
    });

    renderizarPaginaVendas()
}
//PESQUISA DE CLIENTES POR NOME
function pesquisarVendas(vendas, pesquisa){
    const termo = pesquisa.toLowerCase().trim();

    return vendas.filter(venda => {
        return venda.cliente.toLowerCase().includes(termo);
    });
}





//atualizar o dashboard
function AtualizarDashBoard(){
    const periodo = document.getElementById("period-filter").value;
    const vendasFiltradas = filtrarVendasPeriodo(
        vendas, 
        periodo
    );
    const pesquisa = document.getElementById("search-input").value;
    const termoPesquisa = pesquisa;

    const vendaFiltradas = filtrarVendasPeriodo(
        vendas, 
        periodo
    );

    const vendasPesquisadas = pesquisarVendas(
        vendaFiltradas,
        termoPesquisa
    );
    const indicadores = calcularIndicadores(vendasFiltradas);

    atualizarIndicadores(indicadores);
    criarGrafico(vendasFiltradas);
    atualizarTabelaVendas(vendasPesquisadas);
}

//EVENTOS DO FILTRO
document.getElementById("period-filter").addEventListener(
    "change", ()=>{
        paginaAtual = 1;
        AtualizarDashBoard();
    });

//FILTRO DE PESQUISA
document.getElementById("search-input"). addEventListener(
    "input",
    ()=>{
        paginaAtual = 1;
        AtualizarDashBoard();
    } );

AtualizarDashBoard();





