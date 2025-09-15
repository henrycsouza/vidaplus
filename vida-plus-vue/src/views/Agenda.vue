<template>
  <div class="agenda-container">
    <h1 class="page-title">Agenda do Médico</h1>

    <!-- Filtros -->
    <div class="filters">
      <label>
        Data:
        <input type="date" v-model="selectedDate" />
      </label>
      <label>
        Status:
        <select v-model="selectedStatus">
          <option value="">Todos</option>
          <option value="confirmado">Confirmado</option>
          <option value="pendente">Pendente</option>
          <option value="cancelado">Cancelado</option>
        </select>
      </label>
    </div>

    <!-- Lista de Agendamentos -->
    <div class="agenda-list">
      <div
        v-for="(item, index) in filteredAppointments"
        :key="index"
        class="agenda-card"
      >
        <div class="agenda-info">
          <h2>{{ item.paciente }}</h2>
          <p><i class="fa fa-clock"></i> {{ item.horario }}</p>
          <span class="status-badge" :class="item.status">
            {{ item.status }}
          </span>
        </div>

        <div class="agenda-actions">
          <button
            class="btn confirm"
            @click="updateStatus(index, 'confirmado')"
          >
            Confirmar
          </button>
          <button class="btn cancel" @click="updateStatus(index, 'cancelado')">
            Cancelar
          </button>
        </div>
      </div>
    </div>

    <!-- Nenhum agendamento -->
    <div v-if="filteredAppointments.length === 0" class="no-data">
      <i class="fa fa-calendar-times"></i>
      <p>Nenhum agendamento encontrado.</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const selectedDate = ref('')
const selectedStatus = ref('')

const appointments = ref([
  {
    paciente: 'João Silva',
    horario: '09:00',
    status: 'pendente',
    data: '2025-08-15'
  },
  {
    paciente: 'Maria Souza',
    horario: '10:30',
    status: 'confirmado',
    data: '2025-08-15'
  },
  {
    paciente: 'Lucas Santos',
    horario: '14:00',
    status: 'pendente',
    data: '2025-08-16'
  }
])

const filteredAppointments = computed(() =>
  appointments.value.filter((app) => {
    const matchDate = selectedDate.value
      ? app.data === selectedDate.value
      : true
    const matchStatus = selectedStatus.value
      ? app.status === selectedStatus.value
      : true
    return matchDate && matchStatus
  })
)

function updateStatus(index, status) {
  appointments.value[index].status = status
}
</script>

<style scoped>
.agenda-container {
  padding: 20px;
  background: #f8f9fc;
  min-height: 100vh;
}

.page-title {
  font-size: 1.8rem;
  font-weight: 700;
  color: #2d3748;
  margin-bottom: 20px;
  text-align: center;
}

.filters {
  display: flex;
  gap: 16px;
  margin-bottom: 20px;
  flex-wrap: wrap;
  justify-content: center;
}

.filters label {
  font-size: 0.95rem;
  font-weight: 600;
  color: #4a5568;
}

.filters input,
.filters select {
  margin-left: 6px;
  padding: 6px 10px;
  border: 1px solid #cbd5e0;
  border-radius: 6px;
  font-size: 0.95rem;
}

.agenda-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.agenda-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: white;
  border-radius: 12px;
  padding: 16px 20px;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.06);
  transition: 0.2s ease-in-out;
}

.agenda-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
}

.agenda-info h2 {
  font-size: 1.1rem;
  font-weight: 600;
  margin-bottom: 6px;
  color: #2d3748;
}

.agenda-info p {
  font-size: 0.9rem;
  color: #4a5568;
  margin: 2px 0;
  display: flex;
  align-items: center;
  gap: 6px;
}

.status-badge {
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 0.8rem;
  font-weight: 600;
  text-transform: capitalize;
}
.status-badge.pendente {
  background: #fefcbf;
  color: #b7791f;
}
.status-badge.confirmado {
  background: #c6f6d5;
  color: #2f855a;
}
.status-badge.cancelado {
  background: #fed7d7;
  color: #c53030;
}

/* Botões */
.agenda-actions {
  display: flex;
  gap: 8px;
}

.btn {
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 0.85rem;
  cursor: pointer;
  border: none;
  transition: 0.2s;
}

.btn.confirm {
  background: #38a169;
  color: white;
}
.btn.confirm:hover {
  background: #2f855a;
}

.btn.cancel {
  background: #e53e3e;
  color: white;
}
.btn.cancel:hover {
  background: #c53030;
}

.no-data {
  text-align: center;
  font-size: 1rem;
  color: #718096;
  margin-top: 30px;
}
.no-data i {
  font-size: 2rem;
  color: #a0aec0;
  margin-bottom: 8px;
}

/* Responsividade */
@media (max-width: 600px) {
  .agenda-card {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .agenda-actions {
    width: 100%;
    justify-content: flex-end;
  }

  .filters {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
