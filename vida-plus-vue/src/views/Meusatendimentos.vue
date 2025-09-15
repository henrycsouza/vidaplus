<template>
  <div class="page">
    <header class="page-header">
      <h1>Meus Atendimentos</h1>
      <div class="controls">
        <input
          v-model="q"
          @input="page = 1"
          placeholder="Pesquisar por paciente, observação..."
          aria-label="Pesquisar atendimentos"
          class="input"
        />

        <select
          v-model="statusFilter"
          @change="page = 1"
          class="select"
          aria-label="Filtrar status"
        >
          <option value="">Todos os status</option>
          <option value="agendado">Agendado</option>
          <option value="confirmado">Confirmado</option>
          <option value="cancelado">Cancelado</option>
          <option value="concluido">Concluído</option>
        </select>

        <select
          v-model="typeFilter"
          @change="page = 1"
          class="select"
          aria-label="Filtrar tipo"
        >
          <option value="">Todos os tipos</option>
          <option value="presencial">Presencial</option>
          <option value="teleconsulta">Teleconsulta</option>
        </select>

        <button class="btn" @click="exportCSV" title="Exportar CSV">
          Exportar CSV
        </button>
      </div>
    </header>

    <section
      class="table-wrap"
      role="region"
      aria-label="Lista de atendimentos"
    >
      <table class="table">
        <thead>
          <tr>
            <th>Paciente</th>
            <th>Data / Hora</th>
            <th>Tipo</th>
            <th>Status</th>
            <th>Observação</th>
            <th aria-hidden="true">Ações</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="apt in paged" :key="apt.id">
            <td>{{ apt.patient }}</td>
            <td>{{ formatDate(apt.date) }}</td>
            <td class="caps">
              {{ apt.type === 'presencial' ? 'Presencial' : 'Teleconsulta' }}
            </td>
            <td>
              <span :class="['status', apt.status]">{{
                capitalize(apt.status)
              }}</span>
            </td>
            <td class="note">{{ apt.note || '—' }}</td>
            <td class="actions">
              <button class="btn-sm" @click="view(apt)" title="Ver detalhes">
                Ver
              </button>

              <button
                v-if="apt.status === 'agendado'"
                class="btn-sm primary"
                @click="confirmar(apt)"
                title="Confirmar atendimento"
              >
                Confirmar
              </button>

              <button
                v-if="apt.status !== 'cancelado' && apt.status !== 'concluido'"
                class="btn-sm warn"
                @click="openReschedule(apt)"
                title="Reagendar"
              >
                Reagendar
              </button>

              <button
                v-if="apt.status !== 'cancelado' && apt.status !== 'concluido'"
                class="btn-sm danger"
                @click="cancelar(apt)"
                title="Cancelar"
              >
                Cancelar
              </button>
            </td>
          </tr>

          <tr v-if="filtered.length === 0">
            <td colspan="6" class="empty">Nenhum atendimento encontrado.</td>
          </tr>
        </tbody>
      </table>

      <!-- Paginação -->
      <div
        v-if="totalPages > 1"
        class="pager"
        role="navigation"
        aria-label="Paginação"
      >
        <button class="btn-sm" :disabled="page === 1" @click="page--">
          Anterior
        </button>
        <span>Página {{ page }} de {{ totalPages }}</span>
        <button class="btn-sm" :disabled="page === totalPages" @click="page++">
          Próxima
        </button>

        <select
          v-model.number="perPage"
          class="select-mini"
          aria-label="Itens por página"
        >
          <option :value="5">5</option>
          <option :value="10">10</option>
          <option :value="20">20</option>
        </select>
      </div>
    </section>

    <!-- Modal Ver / Reagendar -->
    <div v-if="modalOpen" class="modal-backdrop" @click.self="closeModal">
      <div
        class="modal"
        role="dialog"
        aria-modal="true"
        :aria-label="modalTitle"
      >
        <header class="modal-header">
          <h3>{{ modalTitle }}</h3>
          <button class="close" @click="closeModal" aria-label="Fechar">
            ×
          </button>
        </header>

        <div class="modal-body">
          <p><strong>Paciente:</strong> {{ current.patient }}</p>
          <p><strong>Data/Hora:</strong> {{ formatDate(current.date) }}</p>
          <p><strong>Tipo:</strong> {{ capitalize(current.type) }}</p>
          <p><strong>Status:</strong> {{ capitalize(current.status) }}</p>
          <p><strong>Observação:</strong> {{ current.note || '—' }}</p>

          <div v-if="isRescheduling" class="reschedule">
            <label for="newDate">Nova data/hora</label>
            <input id="newDate" type="datetime-local" v-model="newDate" />
            <label for="reason">Motivo (opcional)</label>
            <input
              id="reason"
              v-model="rescheduleReason"
              placeholder="Breve motivo..."
            />
          </div>
        </div>

        <footer class="modal-footer">
          <button class="btn-sm" @click="closeModal">Fechar</button>

          <button
            v-if="isRescheduling"
            class="btn-sm primary"
            @click="confirmReschedule"
            :disabled="!newDate"
          >
            Salvar nova data
          </button>

          <button v-else class="btn-sm" @click="startReschedule">
            Reagendar
          </button>
        </footer>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// --- MOCK de atendimentos (substitua por fetch real) ---
const all = ref([
  {
    id: 1,
    patient: 'Maria Silva',
    date: addHoursISO(new Date(), 24), // amanhã
    type: 'presencial',
    status: 'agendado',
    note: 'Trazer exames'
  },
  {
    id: 2,
    patient: 'Carlos Souza',
    date: addHoursISO(new Date(), 48),
    type: 'teleconsulta',
    status: 'confirmado',
    note: ''
  },
  {
    id: 3,
    patient: 'Ana Pereira',
    date: addHoursISO(new Date(), -2),
    type: 'presencial',
    status: 'concluido',
    note: 'Retorno em 6 meses'
  },
  {
    id: 4,
    patient: 'João Santos',
    date: addHoursISO(new Date(), 3),
    type: 'teleconsulta',
    status: 'agendado',
    note: ''
  }
])

// filtros e UI
const q = ref('')
const statusFilter = ref('')
const typeFilter = ref('')
const page = ref(1)
const perPage = ref(10)

// modal / current
const modalOpen = ref(false)
const current = ref({})
const isRescheduling = ref(false)
const newDate = ref('')
const rescheduleReason = ref('')

// helpers
function addHoursISO(base, hours) {
  const d = new Date(base.getTime() + hours * 3600 * 1000)
  return d.toISOString()
}

// filtros computados
const filtered = computed(() => {
  const term = q.value.trim().toLowerCase()
  return all.value.filter((a) => {
    if (statusFilter.value && a.status !== statusFilter.value) return false
    if (typeFilter.value && a.type !== typeFilter.value) return false
    if (!term) return true
    return (
      a.patient.toLowerCase().includes(term) ||
      (a.note && a.note.toLowerCase().includes(term))
    )
  })
})

// paginação
const totalPages = computed(() =>
  Math.max(1, Math.ceil(filtered.value.length / perPage.value))
)
const paged = computed(() => {
  const start = (page.value - 1) * perPage.value
  return filtered.value.slice(start, start + perPage.value)
})

// utilidades
function formatDate(iso) {
  const d = new Date(iso)
  return d.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
}
function capitalize(s) {
  if (!s) return ''
  return s.charAt(0).toUpperCase() + s.slice(1)
}

// ações
function view(apt) {
  current.value = { ...apt }
  isRescheduling.value = false
  newDate.value = ''
  rescheduleReason.value = ''
  modalOpen.value = true
}

function confirmar(apt) {
  apt.status = 'confirmado'
  toast(`Atendimento de ${apt.patient} confirmado.`)
}

function cancelar(apt) {
  if (!confirm(`Confirmar cancelamento do atendimento de ${apt.patient}?`))
    return
  apt.status = 'cancelado'
  toast(`Atendimento de ${apt.patient} cancelado.`)
}

function openReschedule(apt) {
  current.value = { ...apt }
  isRescheduling.value = true
  // preenche newDate com o date atual no formato datetime-local
  newDate.value = isoToInputDatetime(current.value.date)
  modalOpen.value = true
}

function startReschedule() {
  isRescheduling.value = true
  newDate.value = isoToInputDatetime(current.value.date)
}

function isoToInputDatetime(iso) {
  const d = new Date(iso)
  // format YYYY-MM-DDThh:mm
  const pad = (n) => String(n).padStart(2, '0')
  const yyyy = d.getFullYear()
  const mm = pad(d.getMonth() + 1)
  const dd = pad(d.getDate())
  const hh = pad(d.getHours())
  const min = pad(d.getMinutes())
  return `${yyyy}-${mm}-${dd}T${hh}:${min}`
}

function inputToISO(input) {
  // input = "YYYY-MM-DDTHH:MM"
  const d = new Date(input)
  return d.toISOString()
}

function confirmReschedule() {
  if (!newDate.value) return
  const idx = all.value.findIndex((a) => a.id === current.value.id)
  if (idx === -1) return
  all.value[idx].date = inputToISO(newDate.value)
  all.value[idx].note = rescheduleReason.value || all.value[idx].note
  all.value[idx].status = 'agendado'
  toast(`Atendimento de ${all.value[idx].patient} reagendado.`)
  closeModal()
}

function closeModal() {
  modalOpen.value = false
  isRescheduling.value = false
  current.value = {}
  newDate.value = ''
  rescheduleReason.value = ''
}

// export CSV
function exportCSV() {
  const rows = [
    ['Paciente', 'DataHora', 'Tipo', 'Status', 'Observacao'],
    ...filtered.value.map((a) => [
      a.patient,
      formatDate(a.date),
      a.type,
      a.status,
      (a.note || '').replace(/\n/g, ' ')
    ])
  ]
  const csv = rows
    .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
    .join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `meus_atendimentos_${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
  toast('CSV exportado')
}

// simples toast
function toast(msg) {
  // substitua por sua lib de toasts se tiver
  alert(msg)
}
</script>

<style scoped>
.page {
  padding: 20px;
  max-width: 1100px;
  margin: 0 auto;
  font-family: system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue',
    Arial;
}

.page-header {
  display: flex;
  gap: 16px;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
  flex-wrap: wrap;
}

.page-header h1 {
  margin: 0;
  font-size: 1.6rem;
}

.controls {
  display: flex;
  gap: 8px;
  align-items: center;
}

.input {
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid #ddd;
  min-width: 240px;
}

.select {
  padding: 8px;
  border-radius: 8px;
  border: 1px solid #ddd;
}

.select-mini {
  margin-left: 12px;
  padding: 6px;
  border-radius: 6px;
  border: 1px solid #ddd;
}

.btn {
  background: #1976d2;
  color: #fff;
  border: none;
  padding: 8px 10px;
  border-radius: 8px;
  cursor: pointer;
}

.table-wrap {
  overflow: auto;
  background: #fff;
  border-radius: 10px;
  border: 1px solid #eee;
  box-shadow: 0 6px 18px rgba(9, 10, 12, 0.04);
}

.table {
  width: 100%;
  border-collapse: collapse;
}

.table th,
.table td {
  padding: 12px 14px;
  text-align: left;
  border-bottom: 1px solid #f3f4f6;
  vertical-align: middle;
}

.table th {
  background: #fafafa;
  font-weight: 700;
  color: #374151;
  font-size: 0.95rem;
}

.caps {
  text-transform: capitalize;
}

.note {
  max-width: 260px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: #6b7280;
}

.actions {
  display: flex;
  gap: 6px;
}

.btn-sm {
  padding: 6px 8px;
  border-radius: 6px;
  border: 1px solid #ddd;
  background: #fff;
  cursor: pointer;
  font-size: 0.9rem;
}

.btn-sm.primary {
  background: #1976d2;
  color: white;
  border-color: transparent;
}

.btn-sm.warn {
  background: #f59e0b;
  color: white;
  border-color: transparent;
}

.btn-sm.danger {
  background: #ef4444;
  color: white;
  border-color: transparent;
}

/* status labels */
.status {
  padding: 6px 8px;
  border-radius: 999px;
  font-weight: 600;
  font-size: 0.8rem;
  display: inline-block;
  color: white;
}
.status.agendado {
  background: #6b7280;
}
.status.confirmado {
  background: #1976d2;
}
.status.cancelado {
  background: #ef4444;
}
.status.concluido {
  background: #10b981;
}

.empty {
  text-align: center;
  padding: 20px;
  color: #6b7280;
}

/* pager */
.pager {
  display: flex;
  align-items: center;
  gap: 12px;
  justify-content: flex-end;
  padding: 12px;
}

/* modal */
.modal-backdrop {
  position: fixed;
  inset: 0;
  display: grid;
  place-items: center;
  background: rgba(0, 0, 0, 0.45);
  z-index: 1200;
}

.modal {
  width: 520px;
  max-width: 96%;
  background: white;
  border-radius: 10px;
  box-shadow: 0 10px 40px rgba(2, 6, 23, 0.3);
  overflow: hidden;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid #f3f4f6;
  background: #fafafa;
}

.modal-body {
  padding: 16px;
  color: #111827;
}

.modal-footer {
  padding: 12px 16px;
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  border-top: 1px solid #f3f4f6;
  background: #fff;
}

.close {
  border: none;
  background: transparent;
  font-size: 1.2rem;
  cursor: pointer;
}

.reschedule input[type='datetime-local'],
.reschedule input[type='text'] {
  width: 100%;
  padding: 8px;
  margin-top: 6px;
  border-radius: 8px;
  border: 1px solid #ddd;
}

/* responsivo */
@media (max-width: 720px) {
  .controls {
    width: 100%;
    flex-direction: column;
    align-items: stretch;
  }
  .input {
    min-width: auto;
    width: 100%;
  }
  .table th,
  .table td {
    padding: 10px;
    font-size: 0.9rem;
  }
  .actions {
    flex-wrap: wrap;
    gap: 6px;
  }
}
</style>
