const API_URL = 'http://127.0.0.1:5000/api/tasks';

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

document.addEventListener('DOMContentLoaded', init);
openModalBtn.addEventListener('click', openCreateModal);
taskForm.addEventListener('submit', handleFormSubmission);

function init() {
    fetchAndRenderTasks();
}

async function fetchAndRenderTasks() {
    try {
        const response = await fetch(API_URL);
        const tasks = await response.json();
        renderTasks(tasks);
    } catch (error) {
        console.error('Erro ao buscar tarefas:', error);
        tasksContainer.innerHTML = '<p class="text-center text-danger">Falha ao carregar as tarefas. Por favor, verifique a conexão com a API.</p>';
    }
}

async function deleteTask(id) {
    if (!confirm('Tem certeza de que deseja excluir esta tarefa?')) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            fetchAndRenderTasks();
        } else {
            const errorData = await response.json();
            alert(`Erro: ${errorData.error || 'Falha ao excluir a tarefa.'}`);
        }
    } catch (error) {
        console.error('Erro ao excluir tarefa:', error);
        alert('Ocorreu um erro inesperado ao excluir a tarefa.');
    }
}

async function fetchTaskForEdit(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);
        const task = await response.json();

        modalTitle.textContent = 'Editar Tarefa';
        taskIdInput.value = task.id;
        taskTitleInput.value = task.title;
        taskDescriptionInput.value = task.description;
        taskStatusSelect.value = task.status;

        statusField.style.display = 'block';
        taskModal.show();
    } catch (error) {
        console.error('Erro ao buscar tarefa para edição:', error);
        alert('Falha ao buscar os detalhes da tarefa para edição.');
    }
}

function renderTasks(tasks) {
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

function createTaskCard(task) {
    const card = document.createElement('div');
    card.classList.add('col-md-4', 'mb-4');
    const statusText = task.status === 'completed' ? 'Concluída' : 'Pendente';
    card.innerHTML = `
        <div class="card h-100 task-card ${task.status === 'completed' ? 'completed-task' : ''}">
            <div class="card-body d-flex flex-column">
                <h5 class="card-title">${task.title}</h5>
                <p class="card-text">${task.description || ''}</p>
                <div class="mt-auto pt-3 border-top">
                    <span class="badge ${task.status === 'completed' ? 'bg-success' : 'bg-warning text-dark'}">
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

function openCreateModal() {
    modalTitle.textContent = 'Criar Tarefa';
    taskForm.reset();
    taskIdInput.value = '';
    statusField.style.display = 'none';
    taskModal.show();
}

async function handleFormSubmission(e) {
    e.preventDefault();
    const taskId = taskIdInput.value;
    const task = {
        title: taskTitleInput.value,
        description: taskDescriptionInput.value,
        status: taskStatusSelect.value
    };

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
            fetchAndRenderTasks();
        } else {
            const errorData = await response.json();
            alert(`Erro: ${errorData.error || 'Falha ao salvar a tarefa.'}`);
        }
    } catch (error) {
        console.error('Erro ao enviar formulário:', error);
        alert('Ocorreu um erro inesperado ao salvar a tarefa.');
    }
}