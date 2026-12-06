// ===== 1. SELEÇÃO DOS ELEMENTOS =====
const titulo = document.getElementById("titulo-principal");
const subtitulo = document.querySelector("#subtitulo");
const campoBusca = document.querySelector("#campo-busca");
const filtroArea = document.querySelector("#filtro-area");
const mensagem = document.querySelector("#mensagem");
const lista = document.querySelector("#lista-cursos");
const formulario = document.querySelector("#form-cadastro");
const btnTema = document.querySelector("#btn-tema");
const btnLimpar = document.querySelector("#btn-limpar");

// ===== 2. ÁREAS E CURSOS =====
const NOMES_AREA = {
    programação: "Programação",
    infraestrutura: "Infraestrutura",
    design: "Design"
};
const CURSOS_INICIAIS = [
    { id: 1, nome: "Javascript para web", area: "programação",
      descricao: "Fundamentos da programação para páginas web." },
    { id: 2, nome: "Montagem e Manutenção", area: "infraestrutura",
      descricao: "Componentes, diagnóstico e manutenção." },
    { id: 3, nome: "Design de Interfaces", area: "design",
      descricao: "Organização visual e prototipação." },
];


// ===== 3. FUNÇÕES DO CABEÇÁRIO =====
// Mostra mensagem na página
function mostrarMensagem(texto, tipo = "info") {
    mensagem.textContent = texto;
    mensagem.classList.remove("mensagem--sucesso");
    mensagem.classList.remove("mensagem--erro");

    if (tipo === "sucesso") {
        mensagem.classList.add("mensagem--sucesso");
    } else if (tipo === "erro") {
        mensagem.classList.add("mensagem--erro");
    }
}

// Alterar tema do site
btnTema.addEventListener("click", () => {
    document.body.classList.toggle("tema-alternativo");
    const ativo = document.body.classList.contains("tema-alternativo");

    localStorage.setItem("tema", ativo ? "alternativo" : "padrao");
    mostrarMensagem(ativo ? "Destaque ativado." : "Destaque desativado.");

});

// Filtrar os cursos
function aplicarFiltro() {
    const termo = campoBusca.value.trim().toLowerCase();
    const area = filtroArea.value;
    const card_cursos = document.querySelectorAll(".card-curso");
    
    let visiveis = 0;

    card_cursos.forEach((curso) => {
        const nome = curso.querySelector("h2").textContent.toLowerCase();
        const NomeIguais = nome.includes(termo);
        const AreaIguais = area === "todos" || curso.dataset.area === area;
        const visivel = NomeIguais && AreaIguais;

        curso.classList.toggle("oculto", !visivel);
        if (visivel) {
            visiveis++;
        };
    });

    const texto = visiveis === 1 ? "curso encontrado" : "cursos encontrados";
    mostrarMensagem(`${visiveis} ${texto}.`);
}

// Aplicar funções nos campo de filtro e salvando na memoria
campoBusca.addEventListener("input", () => {
    sessionStorage.setItem("termoBusca", campoBusca.value);
    aplicarFiltro();

});
campoBusca.addEventListener("change", () => {
    sessionStorage.setItem("filtroAtual", filtroArea.value);
    aplicarFiltro();
});

// ===== 4. FUNÇÕES DA ABA DE CURSOS =====

// Aplicar funções no curso, como remover e ver detalhes
lista.addEventListener("click", (event) => {
    const botao = event.target.closest("button");

    if (!botao && !lista.contains(botao)) {
        return;
    }

    const curso = event.target.closest("article");

    if (botao.dataset.acao === "detalhes") {
        const detalhes = curso.querySelector(".detalhes")
        detalhes.classList.toggle("oculto");
        curso.classList.toggle("expandido");

        botao.textContent = detalhes.classList.contains("oculto")
            ? "Ver Detalhes" : "Ocultar detalhes";
        }

    if (botao.dataset.acao === "remover") {
        const id = Number(curso.dataset.id);
        const nome = curso.querySelector("h2").textContent;

        cursos = cursos.filter((cursoFiltro) => cursoFiltro.id !== id);
        salvarCursos(cursos);
        renderizarCursos(cursos);
        mostrarMensagem(`Curso "${nome}" removido. `, "sucesso");
    }
});

// Criar um novo botão escrito texto com ação e classe variante
function criarBotao(texto, acao, variante) {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.classList.add("botao", variante);
    botao.dataset.acao = acao;
    botao.textContent = texto;
    return botao;
}

// Ler Cookie e procurar nele o valor com nome.
function lerCookie(nome) {
    const par = document.cookie
        .split("; ")
        .find((item) => item.startsWith(`${nome}=`));
    
    return par ? par.split("=")[1] : null;
}

// Gravar nos cookies um novo valor e tempo que dura.
function gravarCookie(nome, valor, dias) {
    const segundos = dias * 24 * 60 * 60;
    document.cookie = `${nome}=${valor}; max-age=${segundos}; path=/`;
}

// Função para retornar um cartão com novo curso
function criarCardCurso(curso) {
    const cartao = document.createElement("article");
    cartao.classList.add("card-curso");
    cartao.dataset.id = curso.id;
    cartao.dataset.area = curso.area;

    const tituloCard = document.createElement("h2");
    tituloCard.textContent = curso.nome;

    const descricao = document.createElement("p");
    descricao.classList.add("descricao");
    descricao.textContent = curso.descricao;

    const detalhes = document.createElement("p");
    detalhes.classList.add("detalhes", "oculto");
    detalhes.textContent = `Área: ${NOMES_AREA[curso.area]} - código ${curso.id}`;

    cartao.append(
        tituloCard,
        descricao,
        criarBotao("Ver detalhes", "detalhes", "botao--principal"),
        detalhes,
        criarBotao("Remover", "remover", "botao--perigo")

    );

    return cartao;
}

// Identificar se o usuário é novo ou já veio no site
function darBoasVindas() {
    const ultimaVisita = lerCookie("ultimaVisita");

    if (ultimaVisita) {
        const data = new Date(Number(ultimaVisita)).toLocaleDateString("pt-BR");
        mostrarMensagem(`Bem-vindo(a) de volta! Última visita ${data}.`, "sucesso");
    } else {
        mostrarMensagem("Bem-vindo(a) ao Painel de Cursos!", "sucesso");
    }

    gravarCookie("ultimaVisita", Date.now(), 30);
}

// Colocar os cursos na página
function renderizarCursos(cursos) {
    lista.replaceChildren();
    cursos.forEach((curso) => {
        lista.append(criarCardCurso(curso));
    });
    aplicarFiltro();
}

// Implementando no formulário a funcionalidade de criar cursos
formulario.addEventListener("submit", (event) => {
    event.preventDefault();

    const campoNome = document.querySelector("#nome-curso");
    const nome = campoNome.value.trim();
    const area = document.querySelector("#area-curso").value;

    if (nome === "") {
        mostrarMensagem("Informe o nome do curso.", "erro");
        return;
    }

    
    const novoCurso = {
        id: Date.now(),
        nome: nome,
        area: area,
        descricao: `Curso de ${NOMES_AREA[area]} cadastrado pelo formulário.`
    }

    cursos.push(novoCurso);
    salvarCursos(cursos);
    renderizarCursos(cursos);

    campoNome.value = "";
    mostrarMensagem(`Curso "${nome}" cadastrado!`, "sucesso");

});

// Procurando na memória os filtros
campoBusca.value = sessionStorage.getItem("temoBusca") || "";
filtroArea.value = sessionStorage.getItem("filtroAtual") || "todos";

// Criando Página inicial
titulo.textContent = "Cursos de Tecnologia";
let cursos = carregarCursos();
renderizarCursos(cursos);
darBoasVindas()

// Verificando tema na memória
if (localStorage.getItem("tema") === "alternativo") {
    document.body.classList.add("tema-alternativo");
}

// Salvar cursos da memória
function salvarCursos(cursos) {
    try {
        localStorage.setItem("cursos", JSON.stringify(cursos));
    } catch (erro) {
        mostrarMensagem("Não foi possível salvar os dados.", "erro");
    }
}

// Carregar cursos da memória
function carregarCursos() {
    try {
        const dados = localStorage.getItem("cursos");
        return dados ? JSON.parse(dados) : CURSOS_INICIAIS;
    } catch (erro) {
        return CURSOS_INICIAIS;
    }
}

// Implementando limpar filtro no botão
btnLimpar.addEventListener("click", () => {
    campoBusca.value = "";
    filtroArea.value = "todos";
    sessionStorage.removeItem("termoBusca");
    sessionStorage.removeItem("filtroAtual");
    aplicarFiltro();
    campoBusca.focus();
});