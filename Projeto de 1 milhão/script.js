// Estado da Aplicação
let orcamento = 0;
let despesas = [];
let graficoCategorias;

// Seletores do DOM
const formDespesa = document.getElementById('form-despesa');
const inputOrcamento = document.getElementById('input-orcamento');
const despesaIdInput = document.getElementById('despesa-id');
const descricaoInput = document.getElementById('descricao-despesa');
const valorInput = document.getElementById('valor-despesa');
const dataInput = document.getElementById('data-despesa');
const categoriaInput = document.getElementById('categoria-despesa');
const btnAdicionar = document.getElementById('btn-adicionar');
const btnAtualizar = document.getElementById('btn-atualizar');
const btnCancelar = document.getElementById('btn-cancelar');

// Funções de Persistência (LocalStorage)
function salvarDados() {
    localStorage.setItem('orcamento', JSON.stringify(orcamento));
    localStorage.setItem('despesas', JSON.stringify(despesas));
}

function carregarDados() {
    orcamento = JSON.parse(localStorage.getItem('orcamento')) || 0;
    despesas = JSON.parse(localStorage.getItem('despesas')) || [];
    inputOrcamento.value = orcamento > 0 ? orcamento : '';
}

// Funções de Renderização (Atualização da UI)
function renderizarTudo() {
    renderizarResumo();
    renderizarTabela();
    renderizarGrafico();
}

function renderizarResumo() {
    const totalGasto = despesas.reduce((acc, despesa) => acc + despesa.valor, 0);
    const saldo = orcamento - totalGasto;

    document.getElementById('display-orcamento-total').textContent = orcamento.toFixed(2);
    document.getElementById('display-total-gasto').textContent = totalGasto.toFixed(2);
    document.getElementById('display-saldo-restante').textContent = saldo.toFixed(2);
    
    const cardSaldo = document.querySelector('.card.saldo p');
    cardSaldo.style.color = saldo < 0 ? '#ef4444' : 'var(--cor-secundaria)';
}

function renderizarTabela() {
    const corpoTabela = document.querySelector('#tabela-despesas tbody');
    corpoTabela.innerHTML = '';

    despesas.forEach(despesa => {
        const linha = corpoTabela.insertRow();
        linha.innerHTML = `
            <td>${new Date(despesa.data).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}</td>
            <td>${despesa.descricao}</td>
            <td>${despesa.categoria}</td>
            <td>${despesa.valor.toFixed(2)}</td>
            <td>
                <button class="action-btn edit-btn" onclick="iniciarEdicao('${despesa.id}')">✏️</button>
                <button class="action-btn delete-btn" onclick="excluirDespesa('${despesa.id}')">🗑️</button>
            </td>
        `;
    });
}

function renderizarGrafico() {
    const dadosAgrupados = despesas.reduce((acc, {categoria, valor}) => {
        acc[categoria] = (acc[categoria] || 0) + valor;
        return acc;
    }, {});

    const labels = Object.keys(dadosAgrupados);
    const data = Object.values(dadosAgrupados);
    
    const ctx = document.getElementById('grafico-categorias').getContext('2d');
    if (graficoCategorias) {
        graficoCategorias.destroy();
    }
    
    graficoCategorias = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#8b5cf6'],
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { position: 'bottom' } }
        }
    });
}

// Funções de Lógica de Negócio (CRUD)
function definirOrcamento() {
    const valor = parseFloat(inputOrcamento.value);
    if (valor > 0) {
        orcamento = valor;
        salvarDados();
        renderizarResumo();
    } else {
        alert('Por favor, insira um valor de orçamento válido.');
    }
}

function adicionarDespesa(e) {
    e.preventDefault();
    const novaDespesa = {
        id: Date.now().toString(),
        descricao: descricaoInput.value,
        valor: parseFloat(valorInput.value),
        data: dataInput.value,
        categoria: categoriaInput.value
    };
    despesas.push(novaDespesa);
    salvarDados();
    renderizarTudo();
    formDespesa.reset();
}

function iniciarEdicao(id) {
    const despesa = despesas.find(d => d.id === id);
    if (!despesa) return;

    despesaIdInput.value = despesa.id;
    descricaoInput.value = despesa.descricao;
    valorInput.value = despesa.valor;
    dataInput.value = despesa.data;
    categoriaInput.value = despesa.categoria;

    btnAdicionar.classList.add('hidden');
    btnAtualizar.classList.remove('hidden');
    btnCancelar.classList.remove('hidden');
}

function atualizarDespesa() {
    const id = despesaIdInput.value;
    const index = despesas.findIndex(d => d.id === id);
    if (index === -1) return;

    despesas[index] = {
        id: id,
        descricao: descricaoInput.value,
        valor: parseFloat(valorInput.value),
        data: dataInput.value,
        categoria: categoriaInput.value
    };

    salvarDados();
    renderizarTudo();
    cancelarEdicao();
}

function cancelarEdicao() {
    formDespesa.reset();
    despesaIdInput.value = '';
    btnAdicionar.classList.remove('hidden');
    btnAtualizar.classList.add('hidden');
    btnCancelar.classList.add('hidden');
}

function excluirDespesa(id) {
    if (confirm('Tem certeza que deseja excluir esta despesa?')) {
        despesas = despesas.filter(d => d.id !== id);
        salvarDados();
        renderizarTudo();
    }
}

// Função de Exportação
function exportarParaExcel() {
    const nomeArquivo = 'dashboard_financeiro.xls';
    const tabelaHtml = document.getElementById('tabela-despesas').outerHTML;
    const template = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="UTF-8"></head><body>${tabelaHtml}</body></html>`;

    const blob = new Blob([template], { type: 'application/vnd.ms-excel' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = nomeArquivo;
    link.click();
}

// Inicialização da Aplicação
document.addEventListener('DOMContentLoaded', () => {
    carregarDados();
    renderizarTudo();
    formDespesa.addEventListener('submit', adicionarDespesa);
});