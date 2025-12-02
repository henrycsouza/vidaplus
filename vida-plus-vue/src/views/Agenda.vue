<template>
  <div class="agenda-page">
    <header class="page-header">
      <h1>Agenda do Médico</h1>
      <div class="date-display">
        <i class="fas fa-calendar-alt"></i>
        <span>{{ formatDate(selectedDate || today) }}</span>
      </div>
    </header>

    <!-- FILTROS 100% RESPONSIVOS NO CELULAR -->
    <div class="filters-container">
      <div class="filters-bar">
        <div class="filter-group">
          <label><i class="fas fa-calendar-day"></i> Data</label>
          <input type="date" v-model="selectedDate" class="filter-input" />
        </div>

        <div class="filter-group">
          <label><i class="fas fa-filter"></i> Status</label>
          <select v-model="selectedStatus" class="filter-input">
            <option value="">Todos os agendamentos</option>
            <option value="confirmado">Confirmados</option>
            <option value="pendente">Pendentes</option>
            <option value="cancelado">Cancelados</option>
          </select>
        </div>

        <button @click="clearFilters" class="btn-clear" :disabled="!hasFilters">
          Limpar filtros
        </button>
      </div>
    </div>

    <!-- Lista de Agendamentos -->
    <div class="appointments-grid">
      <div
        v-for="appt in filteredAppointments"
        :key="appt.id"
        class="appointment-card"
        :class="appt.status"
      >
        <div class="card-header">
          <div class="patient-info">
            <div
              class="avatar"
              :style="{ backgroundImage: `url(${appt.avatar})` }"
            ></div>
            <div>
              <h3>{{ appt.paciente }}</h3>
              <p class="time">
                <strong>{{ appt.horario }}</strong>
              </p>
            </div>
          </div>
          <span class="status-badge" :class="appt.status">
            {{ statusLabel(appt.status) }}
          </span>
        </div>

        <div class="card-body">
          <p v-if="appt.motivo" class="motivo">
            <strong>Motivo:</strong> {{ appt.motivo }}
          </p>
          <p v-if="appt.convenio" class="convenio">{{ appt.convenio }}</p>
        </div>

        <div class="card-actions">
          <button
            v-if="appt.status === 'pendente'"
            @click="updateStatus(appt, 'confirmado')"
            class="btn-confirm"
          >
            Confirmar
          </button>
          <button
            v-if="appt.status !== 'cancelado'"
            @click="updateStatus(appt, 'cancelado')"
            class="btn-cancel"
          >
            Cancelar
          </button>
          <button @click="openPatient(appt)" class="btn-outline">
            Ver paciente
          </button>
        </div>
      </div>

      <!-- Sem agendamentos -->
      <div v-if="filteredAppointments.length === 0" class="empty-state">
        <p>Nenhum agendamento encontrado para os filtros selecionados.</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

const today = new Date().toISOString().split('T')[0]
const selectedDate = ref(today)
const selectedStatus = ref('')

const appointments = ref([
  {
    id: 1,
    paciente: 'João Silva',
    horario: '09:00',
    status: 'pendente',
    data: '2025-12-02',
    motivo: 'Retorno - Hipertensão',
    convenio: 'Unimed',
    avatar: 'https://randomuser.me/api/portraits/men/32.jpg'
  },
  {
    id: 2,
    paciente: 'Maria Souza',
    horario: '10:30',
    status: 'confirmado',
    data: '2025-12-02',
    motivo: 'Primeira consulta',
    convenio: 'Particular',
    avatar: 'https://randomuser.me/api/portraits/women/44.jpg'
  },
  {
    id: 3,
    paciente: 'Lucas Santos',
    horario: '14:00',
    status: 'pendente',
    data: '2025-12-02',
    motivo: 'Exames de rotina',
    convenio: 'Bradesco Saúde',
    avatar: 'https://randomuser.me/api/portraits/men/68.jpg'
  }
])

const filteredAppointments = computed(() => {
  return appointments.value.filter((appt) => {
    const matchDate = !selectedDate.value || appt.data === selectedDate.value
    const matchStatus =
      !selectedStatus.value || appt.status === selectedStatus.value
    return matchDate && matchStatus
  })
})

const hasFilters = computed(
  () => selectedDate.value !== today || selectedStatus.value !== ''
)

function updateStatus(appt, newStatus) {
  appt.status = newStatus
}

function openPatient(appt) {
  alert(`Abrir prontuário de ${appt.paciente}`)
}

function clearFilters() {
  selectedDate.value = today
  selectedStatus.value = ''
}

function statusLabel(status) {
  const labels = {
    confirmado: 'Confirmado',
    pendente: 'Pendente',
    cancelado: 'Cancelado'
  }
  return labels[status] || status
}

function formatDate(date) {
  return new Date(date).toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
}

onMounted(() => {
  selectedDate.value = today
})
</script>

<style scoped>
.agenda-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #f0f9ff 0%, #e0e7ff 100%);
  padding: 2rem 1rem;
  font-family: 'Inter', sans-serif;
}

.page-header {
  text-align: center;
  margin-bottom: 2rem;
}

.page-header h1 {
  font-size: 2.8rem;
  font-weight: 900;
  margin: 0 0 0.8rem;
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.date-display {
  font-size: 1.25rem;
  color: #64748b;
  font-weight: 500;
}

.date-display i {
  color: #8b5cf6;
  margin-right: 8px;
}

/* CONTAINER DOS FILTROS CENTRALIZADO */
.filters-container {
  display: flex;
  justify-content: center;
  margin-bottom: 2.5rem;
}

.filters-bar {
  background: white;
  padding: 1.5rem;
  border-radius: 20px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 900px;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1rem;
  align-items: end;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.filter-group label {
  font-weight: 600;
  color: #475569;
  font-size: 0.95rem;
  display: flex;
  align-items: center;
  gap: 6px;
}

.filter-input {
  padding: 0.9rem 1rem;
  border: 2px solid #e2e8f0;
  border-radius: 12px;
  font-size: 1rem;
  background: white;
  transition: all 0.3s;
}

.filter-input:focus {
  outline: none;
  border-color: #8b5cf6;
  box-shadow: 0 0 0 4px rgba(139, 92, 246, 0.2);
}

.btn-clear {
  background: transparent;
  color: #64748b;
  border: 2px solid #e2e8f0;
  padding: 0.9rem 1.5rem;
  border-radius: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  align-self: stretch;
}

.btn-clear:hover:not(:disabled) {
  background: #f8faff;
  border-color: #8b5cf6;
  color: #8b5cf6;
}

.btn-clear:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Cards */
.appointments-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
  gap: 1.8rem;
  max-width: 1200px;
  margin: 0 auto;
}

.appointment-card {
  background: white;
  border-radius: 24px;
  padding: 1.8rem;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.08);
  transition: all 0.4s ease;
  position: relative;
  overflow: hidden;
}

.appointment-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 6px;
  background: linear-gradient(90deg, #8b5cf6, #ec4899);
}

.appointment-card.pendente::before {
  background: #fbbf24;
}
.appointment-card.confirmado::before {
  background: #10b981;
}
.appointment-card.cancelado::before {
  background: #ef4444;
  opacity: 0.8;
}

.appointment-card:hover {
  transform: translateY(-10px);
  box-shadow: 0 25px 60px rgba(0, 0, 0, 0.15);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
  gap: 1rem;
}

.patient-info {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex: 1;
}

.avatar {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background-size: cover;
  background-position: center;
  border: 4px solid #e0e7ff;
  flex-shrink: 0;
}

.patient-info h3 {
  margin: 0;
  font-size: 1.35rem;
  color: #1e293b;
  font-weight: 700;
}

.time {
  margin: 0.4rem 0 0;
  font-size: 1.1rem;
  color: #8b5cf6;
  font-weight: 600;
}

.status-badge {
  padding: 8px 16px;
  border-radius: 30px;
  font-weight: 700;
  font-size: 0.85rem;
}

.status-badge.pendente {
  background: #fffbeb;
  color: #d97706;
}
.status-badge.confirmado {
  background: #d1fae5;
  color: #059669;
}
.status-badge.cancelado {
  background: #fee2e2;
  color: #dc2626;
}

.card-body {
  margin: 1rem 0;
  padding-left: 76px;
}

.motivo,
.convenio {
  margin: 0.5rem 0;
  color: #475569;
  font-size: 0.95rem;
}

.card-actions {
  display: flex;
  gap: 0.8rem;
  margin-top: 1.2rem;
  flex-wrap: wrap;
}

.btn-confirm,
.btn-cancel,
.btn-outline {
  padding: 0.8rem 1.4rem;
  border: none;
  border-radius: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-confirm {
  background: linear-gradient(135deg, #10b981, #059669);
  color: white;
}

.btn-cancel {
  background: linear-gradient(135deg, #ef4444, #dc2626);
  color: white;
}

.btn-outline {
  background: transparent;
  color: #64748b;
  border: 2px solid #e2e8f0;
}

.btn-confirm:hover,
.btn-cancel:hover,
.btn-outline:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
}

.empty-state {
  grid-column: 1 / -1;
  text-align: center;
  padding: 4rem 2rem;
  color: #94a3b8;
  font-size: 1.3rem;
}

/* RESPONSIVO PERFEITO */
@media (max-width: 768px) {
  .agenda-page {
    padding: 1.5rem 1rem;
  }
  .page-header h1 {
    font-size: 2.4rem;
  }

  .filters-bar {
    grid-template-columns: 1fr;
    padding: 1.2rem;
  }

  .btn-clear {
    padding: 1rem;
    font-size: 1rem;
  }

  .appointments-grid {
    grid-template-columns: 1fr;
  }

  .card-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .card-body {
    padding-left: 0;
  }

  .card-actions {
    flex-direction: column;
  }

  .btn-confirm,
  .btn-cancel,
  .btn-outline {
    width: 100%;
  }
}
</style>
