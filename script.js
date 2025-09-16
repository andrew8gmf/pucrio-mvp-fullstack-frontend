// Constante que define a URL base da API para as operações com tarefas.
// Alterar esta variável é o suficiente para apontar o frontend para um backend diferente.
const API_URL = 'http://127.0.0.1:5000/api/tasks';

// --- Seletores de Elementos do DOM ---
// A centralização dos seletores de elementos do DOM em um único local facilita a manutenção.
// Se o HTML for alterado, apenas este bloco de código precisará ser atualizado.
const tasksContainer = document.getElementById('tasks-container');
const taskModal = new bootstrap.Modal(document.getElementById('taskModal'));
const modalTitle = document.getElementById('taskModalLabel');
const taskForm = document.getElementById('taskForm');
const taskIdInput = document.getElementById('taskId');
const taskTitleInput = document.getElementById('taskTitle');
const taskDescriptionInput = document.getElementById('taskDescription');
const taskStatusSelect = document.getElementById('taskStatus');
const statusField = document.getElementById('status-field');
const openModalBtn = document.getElementById('openModalBtn');

// --- Event Listeners ---
// O evento DOMContentLoaded garante que o script só será executado após o carregamento completo da página.
document.addEventListener('DOMContentLoaded', init);
openModalBtn.addEventListener('click', openCreateModal);
taskForm.addEventListener('submit', handleFormSubmission);

/**
 * Função de inicialização.
 * É o ponto de entrada da aplicação.
 */
function init() {
    fetchAndRenderTasks();
}

/**
 * Busca as tarefas da API e as renderiza na página.
 * Inclui tratamento de erro para falhas na comunicação com a API.
 */
async function fetchAndRenderTasks() {
    try {
        const response = await fetch(API_URL);
        const tasks = await response.json();
        renderTasks(tasks);
    } catch (error) {
        // Informa ao usuário sobre a falha de comunicação com a API.
        // Isso é crucial para a experiência do usuário em caso de problemas no backend.
        console.error('Erro ao buscar tarefas:', error);
        tasksContainer.innerHTML = '<p class="text-center text-danger">Falha ao carregar as tarefas. Por favor, verifique a conexão com a API.</p>';
    }
}

/**
 * Exclui uma tarefa com base no ID.
 */
async function deleteTask(id) {
    // Confirmação do usuário antes de uma ação destrutiva é uma boa prática de UX.
    if (!confirm('Tem certeza de que deseja excluir esta tarefa?')) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            fetchAndRenderTasks(); // Atualiza a lista de tarefas após a exclusão.
        } else {
            const errorData = await response.json();
            alert(`Erro: ${errorData.error || 'Falha ao excluir a tarefa.'}`);
        }
    } catch (error) {
        console.error('Erro ao excluir tarefa:', error);
        alert('Ocorreu um erro inesperado ao excluir a tarefa.');
    }
}

/**
 * Busca os dados de uma tarefa específica e abre o modal para edição.
 */
async function fetchTaskForEdit(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);
        const task = await response.json();

        // Preenche o formulário do modal com os dados da tarefa buscada.
        modalTitle.textContent = 'Editar Tarefa';
        taskIdInput.value = task.id;
        taskTitleInput.value = task.title;
        taskDescriptionInput.value = task.description;
        taskStatusSelect.value = task.status;

        // Garante que o campo de status seja visível no modo de edição.
        statusField.style.display = 'block';
        taskModal.show();
    } catch (error) {
        console.error('Erro ao buscar tarefa para edição:', error);
        alert('Falha ao buscar os detalhes da tarefa para edição.');
    }
}

/**
 * Renderiza a lista de tarefas no container principal.
 */
function renderTasks(tasks) {
    // Limpa o container antes de renderizar as novas tarefas para evitar duplicação.
    tasksContainer.innerHTML = '';
    if (tasks.length === 0) {
        tasksContainer.innerHTML = '<p class="text-center text-muted">Nenhuma tarefa encontrada. Adicione uma nova!</p>';
        return;
    }

    tasks.forEach(task => {
        const cardElement = createTaskCard(task);
        tasksContainer.appendChild(cardElement);
    });
}

/**
 * Cria o elemento HTML (card) para uma única tarefa.
 */
function createTaskCard(task) {
    const card = document.createElement('div');
    card.classList.add('col-md-4', 'mb-4');

    // Define o texto e a classe do status com base no valor do campo 'status'.
    const statusText = task.status === 'completed' ? 'Concluída' : 'Pendente';
    const statusClass = task.status === 'completed' ? 'bg-success' : 'bg-warning text-dark';
    const cardCompletedClass = task.status === 'completed' ? 'completed-task' : '';

    card.innerHTML = `
        <div class="card h-100 task-card ${cardCompletedClass}">
            <div class="card-body d-flex flex-column">
                <h5 class="card-title">${task.title}</h5>
                <p class="card-text">${task.description || ''}</p>
                <div class="mt-auto pt-3 border-top">
                    <span class="badge ${statusClass}">
                        ${statusText}
                    </span>
                    <div class="mt-2">
                        <button class="btn btn-sm btn-info me-2" onclick="fetchTaskForEdit(${task.id})">
                            <i class="fas fa-edit"></i> Editar
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="deleteTask(${task.id})">
                            <i class="fas fa-trash-alt"></i> Excluir
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    return card;
}

/**
 * Abre o modal para criação de uma nova tarefa.
 */
function openCreateModal() {
    modalTitle.textContent = 'Criar Tarefa';
    taskForm.reset(); // Limpa o formulário para uma nova entrada.
    taskIdInput.value = ''; // Garante que não haja um ID de tarefa.

    // Oculta o campo de status, pois uma nova tarefa sempre começa como 'pendente'.
    // A API é responsável por definir o status padrão.
    statusField.style.display = 'none';
    taskModal.show();
}

/**
 * Manipula a submissão do formulário, decidindo se deve criar ou atualizar uma tarefa.
 */
async function handleFormSubmission(e) {
    e.preventDefault();
    const taskId = taskIdInput.value;
    const task = {
        title: taskTitleInput.value,
        description: taskDescriptionInput.value,
        status: taskStatusSelect.value
    };

    // A presença de um `taskId` determina se a operação
    // será uma atualização (PUT) ou uma criação (POST).
    // Esta é uma forma comum de reutilizar formulários para múltiplas operações.
    let url = API_URL;
    let method = 'POST';

    if (taskId) {
        url = `${API_URL}/${taskId}`;
        method = 'PUT';
    }

    try {
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(task)
        });

        if (response.ok) {
            taskModal.hide();
            fetchAndRenderTasks(); // Recarrega as tarefas para refletir a mudança.
        } else {
            const errorData = await response.json();
            alert(`Erro: ${errorData.error || 'Falha ao salvar a tarefa.'}`);
        }
    } catch (error) {
        console.error('Erro ao enviar formulário:', error);
        alert('Ocorreu um erro inesperado ao salvar a tarefa.');
    }
}
