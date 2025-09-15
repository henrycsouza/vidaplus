<template>
  <main class="pacientes-container" @keyup.esc="modalOpen && closeModal()">
    <h1 class="page-title">Pacientes</h1>

    <!-- Filtro -->
    <div class="filter-bar">
      <input
        type="text"
        placeholder="Buscar paciente..."
        v-model="searchQuery"
        @keydown.enter.prevent="buscarPacientes"
        aria-label="Buscar paciente"
      />
      <button @click="buscarPacientes" class="btn-primary" aria-label="Buscar">
        <i class="fa fa-search" aria-hidden="true"></i>
        <span class="sr-only">Buscar</span>
      </button>
    </div>

    <!-- Loader -->
    <div
      v-if="loading"
      class="loader"
      role="status"
      aria-live="polite"
      aria-label="Carregando"
    ></div>

    <!-- Conteúdo (desktop + mobile) -->
    <div v-else>
      <!-- Desktop Table -->
      <div class="desktop-only table-wrapper">
        <table class="pacientes-table">
          <thead>
            <tr>
              <th>Nome</th>
              <th>Idade</th>
              <th>Próxima Consulta</th>
              <th>Status</th>
              <th class="th-acoes">Ações</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="paciente in filteredPacientes" :key="paciente.id">
              <td>{{ paciente.nome }}</td>
              <td>{{ paciente.idade }}</td>
              <td>{{ paciente.proximaConsulta }}</td>
              <td>
                <span :class="['status', paciente.status.toLowerCase()]">
                  {{ paciente.status }}
                </span>
              </td>
              <td class="td-acoes">
                <button
                  class="btn-icon"
                  @click="openModal(paciente)"
                  :aria-label="`Detalhes de ${paciente.nome}`"
                >
                  <i class="fa fa-eye" aria-hidden="true"></i>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
        <p v-if="filteredPacientes.length === 0" class="no-results">
          Nenhum paciente encontrado 😕
        </p>
      </div>

      <!-- Mobile Cards -->
      <div class="mobile-only cards-mobile">
        <transition-group name="fade" tag="div">
          <div
            v-for="paciente in filteredPacientes"
            :key="paciente.id"
            class="paciente-card"
            role="button"
            tabindex="0"
            :aria-label="`Abrir detalhes de ${paciente.nome}`"
            @click="openModal(paciente)"
            @keyup.enter="openModal(paciente)"
          >
            <div class="card-header">
              <h3>{{ paciente.nome }}</h3>
              <span :class="['status', paciente.status.toLowerCase()]">{{
                paciente.status
              }}</span>
            </div>
            <div class="card-body">
              <p>
                <i class="fa fa-user" aria-hidden="true"></i>
                <strong>Idade:</strong> {{ paciente.idade }}
              </p>
              <p>
                <i class="fa fa-calendar" aria-hidden="true"></i>
                <strong>Próxima Consulta:</strong>
                {{ paciente.proximaConsulta }}
              </p>
            </div>
            <div class="card-actions">
              <button class="btn-primary" @click.stop="openModal(paciente)">
                <i class="fa fa-eye" aria-hidden="true"></i> Detalhes
              </button>
            </div>
          </div>
        </transition-group>

        <p v-if="filteredPacientes.length === 0" class="no-results">
          Nenhum paciente encontrado 😕
        </p>
      </div>
    </div>

    <!-- Modal -->
    <transition name="fade">
      <div
        v-if="modalOpen"
        id="pacientes-modal"
        class="modal-overlay"
        @click.self="closeModal"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="`modalTitle-${selectedPaciente?.id || ''}`"
        tabindex="0"
      >
        <div class="modal">
          <div class="modal-header">
            <h2
              class="modal-title"
              :id="`modalTitle-${selectedPaciente?.id || ''}`"
            >
              {{ selectedPaciente.nome }}
            </h2>
            <button
              class="close-btn"
              @click="closeModal"
              aria-label="Fechar modal"
            >
              &times;
            </button>
          </div>

          <div class="modal-body">
            <div class="info-grid">
              <div><strong>Idade:</strong> {{ selectedPaciente.idade }}</div>
              <div><strong>CPF:</strong> {{ selectedPaciente.cpf }}</div>
              <div>
                <strong>Próxima Consulta:</strong>
                {{ selectedPaciente.proximaConsulta }}
              </div>
              <div>
                <strong>Status:</strong>
                <span
                  :class="['status', selectedPaciente.status?.toLowerCase()]"
                  >{{ selectedPaciente.status }}</span
                >
              </div>
            </div>

            <h3>Histórico de Consultas</h3>
            <ul class="history-list">
              <li v-for="(c, index) in selectedPaciente.history" :key="index">
                {{ c }}
              </li>
            </ul>
          </div>

          <div class="modal-footer">
            <button class="btn" @click="closeModal">Fechar</button>
            <button
              class="btn btn-primary"
              @click="enviarMensagem(selectedPaciente)"
            >
              <i class="fa fa-paper-plane" aria-hidden="true"></i> Enviar
              Mensagem
            </button>
          </div>
        </div>
      </div>
    </transition>
  </main>
</template>

<script setup>
import { ref, computed, onMounted, watch, nextTick } from 'vue'

const loading = ref(true)
const searchQuery = ref('')
const modalOpen = ref(false)
const selectedPaciente = ref({})
const pacientes = ref([])

onMounted(() => {
  setTimeout(() => {
    pacientes.value = [
      {
        id: 1,
        nome: 'Ana Souza',
        idade: 32,
        cpf: '123.456.789-00',
        proximaConsulta: '20/08/2025',
        status: 'Ativo',
        history: ['Consulta 01 - 10/07/2025', 'Consulta 02 - 15/07/2025']
      },
      {
        id: 2,
        nome: 'Carlos Lima',
        idade: 45,
        cpf: '987.654.321-00',
        proximaConsulta: '22/08/2025',
        status: 'Inativo',
        history: ['Consulta 01 - 01/06/2025']
      },
      {
        id: 3,
        nome: 'Fernanda Rocha',
        idade: 29,
        cpf: '111.222.333-44',
        proximaConsulta: '25/08/2025',
        status: 'Ativo',
        history: ['Consulta 01 - 05/07/2025', 'Consulta 02 - 12/07/2025']
      }
    ]
    loading.value = false
  }, 800)
})

const filteredPacientes = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return pacientes.value
  return pacientes.value.filter((p) => p.nome.toLowerCase().includes(q))
})

function openModal(paciente) {
  selectedPaciente.value = paciente
  modalOpen.value = true
}
function closeModal() {
  modalOpen.value = false
}
function enviarMensagem(paciente) {
  alert(`Enviar mensagem para ${paciente.nome}`)
}
function buscarPacientes() {
  // Mantido para ações futuras (chamar API). O filtro já é reativo ao searchQuery.
}

watch(modalOpen, async (val) => {
  if (val) {
    await nextTick()
    const el = document.getElementById('pacientes-modal')
    if (el) el.focus()
  }
})
</script>

<style scoped>
/* ====== Theme (escopo do componente) ====== */
.pacientes-container {
  --bg: #f9fafb;
  --text: #1e293b;
  --muted: #64748b;
  --card: #ffffff;
  --primary: #2563eb;
  --primary-600: #1d4ed8;
  --primary-700: #1e40af;
  --success-bg: #dcfce7;
  --success: #15803d;
  --danger-bg: #fee2e2;
  --danger: #b91c1c;
  --shadow: 0 8px 24px rgba(2, 6, 23, 0.08);
}

/* ====== Layout ====== */
.pacientes-container {
  padding: 2rem;
  font-family: Inter, system-ui, -apple-system, Segoe UI, Roboto, Arial,
    sans-serif;
  background: var(--bg);
  min-height: 100vh;
  color: var(--text);
}
.page-title {
  font-size: 2rem;
  font-weight: 800;
  color: var(--text);
  margin-bottom: 1.25rem;
  text-align: center;
}

/* ====== Filtro ====== */
.filter-bar {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}
.filter-bar input {
  flex: 1;
  padding: 12px 14px;
  border-radius: 10px;
  border: 1px solid #e5e7eb;
  font-size: 1rem;
  transition: 0.2s;
  background: #fff;
}
.filter-bar input:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.25);
  outline: none;
}
.btn-primary {
  background: var(--primary);
  color: #fff;
  border: none;
  padding: 12px 16px;
  border-radius: 10px;
  cursor: pointer;
  font-weight: 700;
  transition: background 0.2s, transform 0.06s;
}
.btn-primary:hover {
  background: var(--primary-600);
}
.btn-primary:active {
  transform: translateY(1px);
}
.btn-primary:focus-visible {
  outline: 2px solid var(--primary-700);
  outline-offset: 2px;
}

/* ====== Loader ====== */
.loader {
  width: 52px;
  height: 52px;
  border: 5px solid #e5e7eb;
  border-top: 5px solid var(--primary);
  border-radius: 50%;
  margin: 56px auto;
  animation: spin 1s linear infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* ====== Tabela Desktop ====== */
.table-wrapper {
  overflow-x: auto;
}
.pacientes-table {
  width: 100%;
  border-collapse: collapse;
  background: var(--card);
  border-radius: 14px;
  overflow: hidden;
  box-shadow: var(--shadow);
}
.pacientes-table th,
.pacientes-table td {
  padding: 14px 18px;
  text-align: left;
}
.pacientes-table thead {
  background: var(--primary);
  color: #fff;
  font-weight: 700;
}
.pacientes-table tbody tr {
  border-bottom: 1px solid #eef2f7;
}
.pacientes-table tbody tr:hover {
  background: #f8fbff;
}
.th-acoes,
.td-acoes {
  width: 80px;
}

/* ====== Status ====== */
.status {
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 700;
  display: inline-block;
}
.status.ativo {
  background: var(--success-bg);
  color: var(--success);
}
.status.inativo {
  background: var(--danger-bg);
  color: var(--danger);
}

/* ====== Ícones/Ações ====== */
.btn-icon {
  background: transparent;
  border: none;
  color: var(--primary);
  font-size: 18px;
  cursor: pointer;
  transition: 0.2s;
}
.btn-icon:hover {
  color: var(--primary-600);
}
.btn-icon:focus-visible {
  outline: 2px solid var(--primary-700);
  outline-offset: 2px;
}

/* ====== Cards Mobile ====== */
.cards-mobile {
  display: none;
}
.paciente-card {
  background: var(--card);
  border-radius: 14px;
  padding: 16px;
  box-shadow: var(--shadow);
  margin-bottom: 15px;
  transition: transform 0.2s ease;
}
.paciente-card:hover {
  transform: translateY(-3px);
}
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}
.card-actions {
  margin-top: 12px;
}

/* ====== Modal ====== */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.6);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}
.modal {
  background: var(--card);
  border-radius: 14px;
  width: 92%;
  max-width: 540px;
  box-shadow: 0 12px 38px rgba(2, 6, 23, 0.2);
  animation: slideUp 0.25s ease;
}
@keyframes slideUp {
  from {
    transform: translateY(24px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 18px;
  border-bottom: 1px solid #eef2f7;
}
.modal-title {
  font-size: 1.25rem;
  font-weight: 800;
  color: var(--text);
}
.close-btn {
  background: transparent;
  border: none;
  font-size: 28px;
  cursor: pointer;
  color: var(--muted);
}
.close-btn:hover {
  color: var(--text);
}
.modal-body {
  padding: 16px 18px;
}
.modal-body .info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 16px;
}
.modal-body h3 {
  margin: 8px 0 10px;
  font-size: 1.05rem;
  color: var(--text);
}
.history-list {
  padding-left: 18px;
  color: #475569;
  font-size: 0.95rem;
}
.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 14px 18px;
  border-top: 1px solid #eef2f7;
}
.btn {
  padding: 10px 16px;
  border-radius: 10px;
  border: none;
  cursor: pointer;
  font-weight: 700;
  background: #cbd5e1;
  color: #0f172a;
  transition: 0.2s;
}
.btn:hover {
  filter: brightness(0.95);
}
.btn.btn-primary {
  background: var(--primary);
  color: #fff;
}
.btn.btn-primary:hover {
  background: var(--primary-600);
}

/* ====== Vazio ====== */
.no-results {
  text-align: center;
  color: var(--muted);
  font-weight: 600;
  margin-top: 20px;
}

/* ====== Animações base ====== */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* ====== Responsivo ====== */
@media (max-width: 900px) {
  .modal-body .info-grid {
    grid-template-columns: 1fr;
  }
}
@media (max-width: 768px) {
  .desktop-only {
    display: none;
  }
  .cards-mobile {
    display: block;
  }
}
@media (max-width: 520px) {
  .filter-bar {
    gap: 8px;
  }
  .btn-primary {
    padding: 10px 12px;
  }
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
</style>
