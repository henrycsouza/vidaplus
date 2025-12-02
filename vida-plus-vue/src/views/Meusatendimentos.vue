<template>
  <div class="atendimentos-page">
    <header class="page-header">
      <h1>Meus Atendimentos</h1>
      <div class="header-actions">
        <div class="search-bar">
          <input
            v-model="q"
            @input="page = 1"
            placeholder="Pesquisar paciente ou observação..."
            class="search-input"
          />
        </div>

        <div class="filters">
          <select
            v-model="statusFilter"
            @change="page = 1"
            class="filter-select"
          >
            <option value="">Todos os status</option>
            <option value="agendado">Agendado</option>
            <option value="confirmado">Confirmado</option>
            <option value="cancelado">Cancelado</option>
            <option value="concluido">Concluído</option>
          </select>

          <select v-model="typeFilter" @change="page = 1" class="filter-select">
            <option value="">Todos os tipos</option>
            <option value="presencial">Presencial</option>
            <option value="teleconsulta">Teleconsulta</option>
          </select>
        </div>

        <button @click="exportCSV" class="btn-export">Exportar CSV</button>
      </div>
    </header>

    <!-- Tabela -->
    <div class="table-container">
      <div class="table-card">
        <table class="atendimentos-table">
          <thead>
            <tr>
              <th>Paciente</th>
              <th>Data e Hora</th>
              <th>Tipo</th>
              <th>Status</th>
              <th>Observação</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="apt in paged" :key="apt.id" class="table-row">
              <td>
                <div class="patient-cell">
                  <div class="avatar-sm">{{ apt.patient[0] }}</div>
                  <strong>{{ apt.patient }}</strong>
                </div>
              </td>
              <td class="date-cell">{{ formatDate(apt.date) }}</td>
              <td>
                <span class="type-badge" :class="apt.type">
                  {{
                    apt.type === 'presencial' ? 'Presencial' : 'Teleconsulta'
                  }}
                </span>
              </td>
              <td>
                <span class="status-badge" :class="apt.status">
                  {{ statusLabel(apt.status) }}
                </span>
              </td>
              <td class="note-cell">{{ apt.note || '—' }}</td>
              <td class="actions-cell">
                <button @click="view(apt)" class="btn-action view">Ver</button>
                <button
                  v-if="apt.status === 'agendado'"
                  @click="confirmar(apt)"
                  class="btn-action confirm"
                >
                  Confirmar
                </button>
                <button
                  v-if="
                    apt.status !== 'cancelado' && apt.status !== 'concluido'
                  "
                  @click="openReschedule(apt)"
                  class="btn-action reschedule"
                >
                  Reagendar
                </button>
                <button
                  v-if="
                    apt.status !== 'cancelado' && apt.status !== 'concluido'
                  "
                  @click="cancelar(apt)"
                  class="btn-action cancel"
                >
                  Cancelar
                </button>
              </td>
            </tr>
            <tr v-if="filtered.length === 0">
              <td colspan="6" class="empty-row">
                Nenhum atendimento encontrado com os filtros aplicados.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Paginação -->
      <div v-if="totalPages > 1" class="pagination">
        <button @click="page--" :disabled="page === 1" class="pagination-btn">
          Anterior
        </button>
        <span class="page-info">
          Página <strong>{{ page }}</strong> de
          <strong>{{ totalPages }}</strong>
        </span>
        <button
          @click="page++"
          :disabled="page === totalPages"
          class="pagination-btn"
        >
          Próxima
        </button>
        <select v-model.number="perPage" class="per-page-select">
          <option :value="10">10</option>
          <option :value="20">20</option>
          <option :value="50">50</option>
        </select>
      </div>
    </div>

    <!-- Modal Detalhes / Reagendamento -->
    <teleport to="body">
      <div v-if="modalOpen" class="modal-overlay" @click.self="closeModal">
        <div class="modal-content">
          <div class="modal-header-gradient">
            <h2>{{ modalTitle }}</h2>
            <button @click="closeModal" class="modal-close">×</button>
          </div>

          <div class="modal-body">
            <div class="info-grid">
              <div><strong>Paciente:</strong></div>
              <div>{{ current.patient }}</div>
              <div><strong>Data/Hora:</strong></div>
              <div>{{ formatDate(current.date) }}</div>
              <div><strong>Tipo:</strong></div>
              <div>
                {{
                  current.type === 'presencial' ? 'Presencial' : 'Teleconsulta'
                }}
              </div>
              <div><strong>Status:</strong></div>
              <div>
                <span class="status-badge inline" :class="current.status">
                  {{ statusLabel(current.status) }}
                </span>
              </div>
              <div><strong>Observação:</strong></div>
              <div>{{ current.note || 'Nenhuma' }}</div>
            </div>

            <!-- Reagendamento -->
            <div v-if="isRescheduling" class="reschedule-section">
              <h3>Nova data e hora</h3>
              <input
                type="datetime-local"
                v-model="newDate"
                class="datetime-input"
              />
              <textarea
                v-model="rescheduleReason"
                placeholder="Motivo do reagendamento (opcional)"
                rows="3"
                class="reason-input"
              ></textarea>
            </div>
          </div>

          <div class="modal-actions">
            <button @click="closeModal" class="btn-outline">Fechar</button>
            <button
              v-if="!isRescheduling"
              @click="startReschedule"
              class="btn-primary"
            >
              Reagendar Atendimento
            </button>
            <button
              v-if="isRescheduling"
              @click="confirmReschedule"
              :disabled="!newDate"
              class="btn-gradient"
            >
              Confirmar Reagendamento
            </button>
          </div>
        </div>
      </div>
    </teleport>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const q = ref('')
const statusFilter = ref('')
const typeFilter = ref('')
const page = ref(1)
const perPage = ref(10)

const modalOpen = ref(false)
const current = ref({})
const isRescheduling = ref(false)
const newDate = ref('')
const rescheduleReason = ref('')

// Mock de dados (substitua por API real)
const all = ref([
  {
    id: 1,
    patient: 'Maria Silva',
    date: '2025-08-20T10:00:00',
    type: 'presencial',
    status: 'agendado',
    note: 'Trazer exames de sangue'
  },
  {
    id: 2,
    patient: 'Carlos Souza',
    date: '2025-08-21T14:30:00',
    type: 'teleconsulta',
    status: 'confirmado',
    note: ''
  },
  {
    id: 3,
    patient: 'Ana Pereira',
    date: '2025-08-15T09:00:00',
    type: 'presencial',
    status: 'concluido',
    note: 'Retorno marcado para 6 meses'
  },
  {
    id: 4,
    patient: 'João Santos',
    date: '2025-08-22T16:00:00',
    type: 'teleconsulta',
    status: 'agendado',
    note: 'Primeira consulta'
  },
  {
    id: 5,
    patient: 'Fernanda Lima',
    date: '2025-08-19T11:15:00',
    type: 'presencial',
    status: 'agendado',
    note: 'Acompanhar pressão arterial'
  }
])

const filtered = computed(() => {
  return all.value.filter((a) => {
    const matchesSearch =
      !q.value ||
      a.patient.toLowerCase().includes(q.value.toLowerCase()) ||
      (a.note && a.note.toLowerCase().includes(q.value.toLowerCase()))
    const matchesStatus = !statusFilter.value || a.status === statusFilter.value
    const matchesType = !typeFilter.value || a.type === typeFilter.value
    return matchesSearch && matchesStatus && matchesType
  })
})

const totalPages = computed(() =>
  Math.ceil(filtered.value.length / perPage.value)
)
const paged = computed(() => {
  const start = (page.value - 1) * perPage.value
  return filtered.value.slice(start, start + perPage.value)
})

function formatDate(iso) {
  return new Date(iso).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

function statusLabel(status) {
  return (
    {
      agendado: 'Agendado',
      confirmado: 'Confirmado',
      cancelado: 'Cancelado',
      concluido: 'Concluído'
    }[status] || status
  )
}

function view(apt) {
  current.value = { ...apt }
  isRescheduling.value = false
  newDate.value = ''
  rescheduleReason.value = ''
  modalOpen.value = true
}

function confirmar(apt) {
  apt.status = 'confirmado'
  alert(`Atendimento de ${apt.patient} confirmado com sucesso!`)
}

function cancelar(apt) {
  if (confirm(`Cancelar atendimento de ${apt.patient}?`)) {
    apt.status = 'cancelado'
    alert('Atendimento cancelado.')
  }
}

function openReschedule(apt) {
  current.value = { ...apt }
  isRescheduling.value = true
  newDate.value = apt.date.slice(0, 16)
  modalOpen.value = true
}

function startReschedule() {
  isRescheduling.value = true
  newDate.value = current.value.date.slice(0, 16)
}

function confirmReschedule() {
  if (!newDate.value) return
  const idx = all.value.findIndex((a) => a.id === current.value.id)
  if (idx !== -1) {
    all.value[idx].date = newDate.value + ':00'
    all.value[idx].note = rescheduleReason.value || all.value[idx].note
    all.value[idx].status = 'agendado'
    alert(`Atendimento reagendado com sucesso!`)
    closeModal()
  }
}

function closeModal() {
  modalOpen.value = false
  isRescheduling.value = false
  current.value = {}
}

function exportCSV() {
  const headers = ['Paciente', 'Data/Hora', 'Tipo', 'Status', 'Observação']
  const rows = filtered.value.map((a) => [
    a.patient,
    formatDate(a.date),
    a.type === 'presencial' ? 'Presencial' : 'Teleconsulta',
    statusLabel(a.status),
    (a.note || '').replace(/\n/g, ' ')
  ])
  const csv = [headers, ...rows].map((r) => r.join(',')).join('\n')
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `atendimentos_${new Date().toISOString().slice(0, 10)}.csv`
  link.click()
  URL.revokeObjectURL(url)
  alert('CSV exportado com sucesso!')
}
</script>

<style scoped>
.atendimentos-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #f0f9ff 0%, #e0e7ff 100%);
  padding: 2rem;
  font-family: 'Inter', sans-serif;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2.5rem;
  flex-wrap: wrap;
  gap: 1rem;
}

.page-header h1 {
  font-size: 2.6rem;
  font-weight: 900;
  margin: 0;
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.header-actions {
  display: flex;
  gap: 1rem;
  align-items: center;
  flex-wrap: wrap;
}

.search-bar {
  position: relative;
}

.search-input {
  padding: 1rem 1.2rem 1rem 3rem;
  border: 2px solid #e2e8f0;
  border-radius: 16px;
  font-size: 1rem;
  width: 320px;
  background: white
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2'%3E%3Ccircle cx='11' cy='11' r='8'/%3E%3Cline x1='21' y1='21' x2='16.65' y2='16.65'/%3E%3C/svg%3E")
    no-repeat 16px center;
  transition: all 0.3s;
}

.search-input:focus {
  outline: none;
  border-color: #8b5cf6;
  box-shadow: 0 0 0 4px rgba(139, 92, 246, 0.2);
}

.filters {
  display: flex;
  gap: 1rem;
}

.filter-select {
  padding: 1rem 1.2rem;
  border: 2px solid #e2e8f0;
  border-radius: 16px;
  background: white;
  font-size: 0.95rem;
  min-width: 180px;
  transition: all 0.3s;
}

.filter-select:focus {
  outline: none;
  border-color: #8b5cf6;
  box-shadow: 0 0 0 4px rgba(139, 92, 246, 0.2);
}

.btn-export {
  background: linear-gradient(135deg, #10b981, #059669);
  color: white;
  border: none;
  padding: 1rem 1.8rem;
  border-radius: 16px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 8px 25px rgba(16, 185, 129, 0.3);
  transition: all 0.3s;
}

.btn-export:hover {
  transform: translateY(-3px);
  box-shadow: 0 15px 35px rgba(16, 185, 129, 0.4);
}

/* Tabela */
.table-container {
  background: white;
  border-radius: 24px;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.12);
}

.table-card {
  position: relative;
  overflow: hidden;
}

.table-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 6px;
  background: linear-gradient(90deg, #8b5cf6, #ec4899);
}

.atendimentos-table {
  width: 100%;
  border-collapse: collapse;
}

.atendimentos-table th {
  background: #f8fafc;
  padding: 1.5rem 1.2rem;
  text-align: left;
  font-weight: 700;
  color: #1e293b;
  font-size: 1rem;
}

.table-row {
  transition: all 0.3s;
  border-bottom: 1px solid #f1f5f9;
}

.table-row:hover {
  background: #f8faff;
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(139, 92, 246, 0.08);
}

.table-row td {
  padding: 1.4rem 1.2rem;
  vertical-align: middle;
}

.patient-cell {
  display: flex;
  align-items: center;
  gap: 1rem;
  font-weight: 600;
}

.avatar-sm {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 1.1rem;
}

.date-cell {
  color: #475569;
  font-weight: 500;
}

.type-badge {
  padding: 8px 16px;
  border-radius: 30px;
  font-size: 0.85rem;
  font-weight: 600;
}

.type-badge.presencial {
  background: #dbeafe;
  color: #4338ca;
}

.type-badge.teleconsulta {
  background: #fef3c7;
  color: #92400e;
}

.status-badge {
  padding: 8px 16px;
  border-radius: 30px;
  font-weight: 700;
  font-size: 0.85rem;
}

.status-badge.agendado {
  background: #e2e8f0;
  color: #475569;
}
.status-badge.confirmado {
  background: #dbeafe;
  color: #4338ca;
}
.status-badge.cancelado {
  background: #fee2e2;
  color: #dc2626;
}
.status-badge.concluido {
  background: #d1fae5;
  color: #059669;
}
.status-badge.inline {
  display: inline-block;
}

.note-cell {
  color: #64748b;
  max-width: 280px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.actions-cell {
  display: flex;
  gap: 0.8rem;
  flex-wrap: wrap;
}

.btn-action {
  padding: 0.7rem 1.2rem;
  border-radius: 12px;
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.3s;
  border: none;
}

.btn-action.view {
  background: #f1f5f9;
  color: #475569;
}

.btn-action.confirm {
  background: linear-gradient(135deg, #10b981, #059669);
  color: white;
}

.btn-action.reschedule {
  background: linear-gradient(135deg, #f59e0b, #d97706);
  color: white;
}

.btn-action.cancel {
  background: linear-gradient(135deg, #ef4444, #dc2626);
  color: white;
}

.btn-action:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
}

.empty-row {
  text-align: center;
  padding: 4rem 2rem;
  color: #94a3b8;
  font-size: 1.2rem;
}

/* Paginação */
.pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.5rem 2rem;
  background: #f8fafc;
  border-top: 1px solid #e2e8f0;
  flex-wrap: wrap;
  gap: 1rem;
}

.pagination-btn {
  background: white;
  border: 2px solid #e2e8f0;
  color: #64748b;
  padding: 0.8rem 1.6rem;
  border-radius: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
}

.pagination-btn:hover:not(:disabled) {
  background: #8b5cf6;
  color: white;
  border-color: #8b5cf6;
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-info {
  font-weight: 600;
  color: #475569;
}

.per-page-select {
  padding: 0.8rem 1rem;
  border: 2px solid #e2e8f0;
  border-radius: 12px;
  background: white;
}

/* Modal */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(12px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  padding: 20px;
}

.modal-content {
  background: white;
  border-radius: 24px;
  max-width: 600px;
  width: 100%;
  overflow: hidden;
  box-shadow: 0 30px 100px rgba(0, 0, 0, 0.3);
}

.modal-header-gradient {
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  color: white;
  padding: 2rem;
  position: relative;
}

.modal-header-gradient h2 {
  margin: 0;
  font-size: 1.8rem;
  font-weight: 800;
}

.modal-close {
  position: absolute;
  top: 1.5rem;
  right: 1.5rem;
  background: rgba(255, 255, 255, 0.2);
  border: none;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  font-size: 1.8rem;
  color: white;
  cursor: pointer;
}

.modal-body {
  padding: 2rem;
}

.info-grid {
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: 1rem 2rem;
  margin-bottom: 1.5rem;
  font-size: 1.05rem;
}

.info-grid strong {
  color: #1e293b;
  font-weight: 600;
}

.reschedule-section h3 {
  margin: 1.5rem 0 1rem;
  color: #1e293b;
  font-weight: 700;
}

.datetime-input,
.reason-input {
  width: 100%;
  padding: 1rem 1.2rem;
  border: 2px solid #e2e8f0;
  border-radius: 14px;
  font-size: 1rem;
  margin-bottom: 1rem;
  transition: all 0.3s;
}

.datetime-input:focus,
.reason-input:focus {
  outline: none;
  border-color: #8b5cf6;
  box-shadow: 0 0 0 4px rgba(139, 92, 246, 0.2);
}

.modal-actions {
  padding: 1.5rem 2rem;
  background: #f8fafc;
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  border-top: 1px solid #e2e8f0;
}

.btn-outline {
  background: transparent;
  color: #64748b;
  border: 2px solid #e2e8f0;
  padding: 1rem 2rem;
  border-radius: 14px;
  font-weight: 600;
  cursor: pointer;
}

.btn-primary,
.btn-gradient {
  padding: 1rem 2rem;
  border: none;
  border-radius: 14px;
  font-weight: 700;
  cursor: pointer;
}

.btn-primary {
  background: linear-gradient(135deg, #f59e0b, #d97706);
  color: white;
}

.btn-gradient {
  background: linear-gradient(135deg, #10b981, #059669);
  color: white;
}

.btn-primary:hover,
.btn-gradient:hover {
  transform: translateY(-3px);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.2);
}

/* Responsivo */
@media (max-width: 992px) {
  .header-actions {
    flex-direction: column;
    align-items: stretch;
  }
  .search-input {
    width: 100%;
  }
  .filters {
    justify-content: space-between;
  }
}

@media (max-width: 768px) {
  .atendimentos-table th,
  .atendimentos-table td {
    padding: 1rem 0.8rem;
    font-size: 0.95rem;
  }
  .actions-cell {
    flex-direction: column;
  }
  .pagination {
    justify-content: center;
    flex-wrap: wrap;
  }
}
</style>
