<template>
  <div class="horarios-page">
    <!-- HEADER -->
    <div class="page-header">
      <div>
        <h1 class="page-title">
          <i class="fas fa-calendar-alt"></i>
          Horários Disponíveis
        </h1>
        <p class="page-subtitle">
          Gerencie os horários de atendimento dos médicos
        </p>
      </div>

      <div class="header-actions">
        <select v-model="medicoSelecionado" class="select-medico">
          <option value="">Todos os médicos</option>
          <option v-for="m in medicos" :key="m.id" :value="m.id">
            {{ m.nome }} — {{ m.especialidade }}
          </option>
        </select>

        <button @click="openModalNovoHorario" class="btn-add">
          <i class="fas fa-plus"></i>
          Novo Horário
        </button>
      </div>
    </div>

    <!-- CALENDÁRIO SEMANAL -->
    <div class="calendar-container">
      <div class="calendar-header">
        <button @click="semanaAnterior" class="nav-btn">
          <i class="fas fa-chevron-left"></i>
        </button>
        <h2 class="current-week">{{ semanaAtualFormatada }}</h2>
        <button @click="semanaProxima" class="nav-btn">
          <i class="fas fa-chevron-right"></i>
        </button>
      </div>

      <div class="calendar-grid">
        <!-- Cabeçalho dos dias -->
        <div v-for="dia in diasDaSemana" :key="dia.date" class="day-header">
          <div class="weekday">{{ dia.weekday }}</div>
          <div class="date">{{ dia.day }}</div>
          <div class="month">{{ dia.month }}</div>
        </div>

        <!-- Colunas dos dias -->
        <div
          v-for="dia in diasDaSemana"
          :key="dia.date"
          class="day-column"
          :class="{ today: dia.isToday }"
        >
          <div
            v-for="slot in horariosDoDia(dia.date)"
            :key="slot.id"
            class="time-slot"
            :class="slot.status"
            @click="editarHorario(slot)"
          >
            <div class="slot-time">{{ slot.hora }}</div>
            <div class="slot-info">
              <strong v-if="slot.medico">{{ slot.medico }}</strong>
              <span v-if="slot.especialidade">{{ slot.especialidade }}</span>
              <span v-else class="livre">Disponível</span>
            </div>
            <div class="slot-status" :class="slot.status"></div>
          </div>

          <div class="add-slot" @click="openModalNovoHorario(dia.date)">
            <i class="fas fa-plus"></i>
            Adicionar horário
          </div>
        </div>
      </div>
    </div>

    <!-- LEGENDA -->
    <div class="legend">
      <div class="legend-item">
        <div class="dot livre"></div>
        <span>Disponível</span>
      </div>
      <div class="legend-item">
        <div class="dot ocupado"></div>
        <span>Ocupado</span>
      </div>
      <div class="legend-item">
        <div class="dot bloqueado"></div>
        <span>Bloqueado</span>
      </div>
    </div>

    <!-- MODAL -->
    <teleport to="body">
      <div v-if="modalOpen" class="modal-overlay" @click.self="closeModal">
        <div class="modal-horario">
          <button @click="closeModal" class="modal-close">
            <i class="fas fa-times"></i>
          </button>

          <h2>{{ horarioEditando ? 'Editar Horário' : 'Novo Horário' }}</h2>
          <p class="modal-date">
            <i class="fas fa-calendar-day"></i>
            {{ formatarDataModal(dataSelecionada) }}
          </p>

          <form @submit.prevent="salvarHorario">
            <div class="form-row">
              <div class="input-group">
                <label>Médico</label>
                <select v-model="formHorario.medicoId" required>
                  <option value="">Selecione o médico</option>
                  <option v-for="m in medicos" :key="m.id" :value="m.id">
                    {{ m.nome }} — {{ m.especialidade }}
                  </option>
                </select>
              </div>
              <div class="input-group">
                <label>Horário</label>
                <input type="time" v-model="formHorario.hora" required />
              </div>
            </div>

            <div class="input-group full">
              <label>Status</label>
              <select v-model="formHorario.status">
                <option value="livre">Disponível</option>
                <option value="ocupado">Ocupado</option>
                <option value="bloqueado">Bloqueado</option>
              </select>
            </div>

            <div
              class="input-group full"
              v-if="formHorario.status === 'ocupado'"
            >
              <label>Paciente (opcional)</label>
              <input
                v-model="formHorario.paciente"
                placeholder="Nome do paciente"
              />
            </div>

            <div class="form-actions">
              <button
                type="button"
                v-if="horarioEditando"
                @click="removerHorario"
                class="btn-delete"
              >
                Remover
              </button>
              <button type="submit" class="btn-save">
                {{ horarioEditando ? 'Salvar' : 'Criar Horário' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </teleport>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const medicoSelecionado = ref('')
const modalOpen = ref(false)
const dataSelecionada = ref('')
const horarioEditando = ref(null)

const formHorario = ref({
  medicoId: '',
  hora: '08:00',
  status: 'livre',
  paciente: ''
})

const medicos = ref([
  { id: 1, nome: 'Dra. Ana Clara Mendes', especialidade: 'Cardiologia' },
  { id: 2, nome: 'Dr. Pedro Henrique Lima', especialidade: 'Dermatologia' },
  { id: 3, nome: 'Dra. Camila Santos', especialidade: 'Pediatria' }
])

const horarios = ref([
  {
    id: 1,
    data: '2025-11-18',
    hora: '08:00',
    medicoId: 1,
    medico: 'Dra. Ana Clara',
    especialidade: 'Cardiologia',
    status: 'ocupado',
    paciente: 'Maria Silva'
  },
  {
    id: 2,
    data: '2025-11-18',
    hora: '09:00',
    medicoId: 1,
    medico: 'Dra. Ana Clara',
    especialidade: 'Cardiologia',
    status: 'livre'
  },
  {
    id: 3,
    data: '2025-11-19',
    hora: '14:00',
    medicoId: 2,
    medico: 'Dr. Pedro H.',
    especialidade: 'Dermatologia',
    status: 'bloqueado'
  },
  {
    id: 4,
    data: '2025-11-20',
    hora: '10:30',
    medicoId: 3,
    medico: 'Dra. Camila',
    especialidade: 'Pediatria',
    status: 'ocupado',
    paciente: 'João Pedro'
  }
])

const hoje = new Date()
const inicioSemana = ref(new Date(hoje))
inicioSemana.value.setDate(hoje.getDate() - hoje.getDay() + 1)

const diasDaSemana = computed(() => {
  const dias = []
  for (let i = 0; i < 7; i++) {
    const data = new Date(inicioSemana.value)
    data.setDate(inicioSemana.value.getDate() + i)
    dias.push({
      date: data.toISOString().split('T')[0],
      weekday: data
        .toLocaleDateString('pt-BR', { weekday: 'short' })
        .replace('-feira', ''),
      day: data.getDate(),
      month: data.toLocaleDateString('pt-BR', { month: 'short' }),
      isToday: data.toDateString() === hoje.toDateString()
    })
  }
  return dias
})

const semanaAtualFormatada = computed(() => {
  const inicio = new Date(inicioSemana.value)
  const fim = new Date(inicioSemana.value)
  fim.setDate(inicio.getDate() + 6)
  return `${inicio.toLocaleDateString('pt-BR', {
    day: 'numeric',
    month: 'long'
  })} — ${fim.toLocaleDateString('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })}`
})

function semanaAnterior() {
  inicioSemana.value.setDate(inicioSemana.value.getDate() - 7)
}

function semanaProxima() {
  inicioSemana.value.setDate(inicioSemana.value.getDate() + 7)
}

function horariosDoDia(data) {
  const horas = [
    '08:00',
    '09:00',
    '10:00',
    '11:00',
    '14:00',
    '15:00',
    '16:00',
    '17:00'
  ]
  const slots = []

  horas.forEach((hora) => {
    const existente = horarios.value.find(
      (h) => h.data === data && h.hora === hora
    )
    if (existente) {
      slots.push(existente)
    } else {
      slots.push({
        id: `new-${data}-${hora}`,
        data,
        hora,
        medico: null,
        status: 'livre'
      })
    }
  })

  if (medicoSelecionado.value) {
    return slots.filter(
      (s) => s.medicoId == medicoSelecionado.value || !s.medicoId
    )
  }
  return slots
}

function formatarDataModal(data) {
  return new Date(data).toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
}

function openModalNovoHorario(data = null) {
  dataSelecionada.value = data || diasDaSemana.value[0].date
  horarioEditando.value = null
  formHorario.value = {
    medicoId: '',
    hora: '08:00',
    status: 'livre',
    paciente: ''
  }
  modalOpen.value = true
}

function editarHorario(slot) {
  dataSelecionada.value = slot.data
  if (slot.id.toString().startsWith('new-')) {
    horarioEditando.value = null
    formHorario.value = {
      medicoId: '',
      hora: slot.hora,
      status: 'livre',
      paciente: ''
    }
  } else {
    horarioEditando.value = slot
    formHorario.value = {
      medicoId: slot.medicoId || '',
      hora: slot.hora,
      status: slot.status,
      paciente: slot.paciente || ''
    }
  }
  modalOpen.value = true
}

function salvarHorario() {
  const medico = medicos.value.find((m) => m.id == formHorario.value.medicoId)
  const novo = {
    id:
      horarioEditando.value?.id &&
      !horarioEditando.value.id.toString().startsWith('new-')
        ? horarioEditando.value.id
        : Date.now(),
    data: dataSelecionada.value,
    hora: formHorario.value.hora,
    medicoId: formHorario.value.medicoId,
    medico: medico?.nome || null,
    especialidade: medico?.especialidade || null,
    status: formHorario.value.status,
    paciente:
      formHorario.value.status === 'ocupado' ? formHorario.value.paciente : null
  }

  if (
    horarioEditando.value &&
    !horarioEditando.value.id.toString().startsWith('new-')
  ) {
    const idx = horarios.value.findIndex(
      (h) => h.id === horarioEditando.value.id
    )
    horarios.value[idx] = novo
  } else {
    horarios.value.push(novo)
  }
  closeModal()
}

function removerHorario() {
  if (confirm('Remover este horário?')) {
    horarios.value = horarios.value.filter(
      (h) => h.id !== horarioEditando.value.id
    )
    closeModal()
  }
}

function closeModal() {
  modalOpen.value = false
}
</script>

<style scoped>
/* ===== GERAL ===== */
.horarios-page {
  padding: 24px;
  background: #f8fafc;
  min-height: 100vh;
}
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 32px;
  flex-wrap: wrap;
  gap: 16px;
}
.page-title {
  font-size: 28px;
  font-weight: 800;
  color: #1e293b;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 12px;
}
.header-actions {
  display: flex;
  gap: 16px;
  align-items: center;
}
.select-medico {
  padding: 12px 16px;
  border: 2px solid #e2e8f0;
  border-radius: 14px;
  background: white;
  font-weight: 500;
}
.btn-add {
  background: linear-gradient(135deg, #06b6d4, #3b82f6);
  color: white;
  border: none;
  padding: 14px 24px;
  border-radius: 16px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 8px 25px rgba(59, 130, 246, 0.3);
  transition: all 0.3s;
}
.btn-add:hover {
  transform: translateY(-4px);
  box-shadow: 0 16px 40px rgba(59, 130, 246, 0.4);
}

/* ===== CALENDÁRIO ===== */
.calendar-container {
  background: white;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
}
.calendar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: white;
}
.nav-btn {
  width: 44px;
  height: 44px;
  background: rgba(255, 255, 255, 0.2);
  border: none;
  border-radius: 50%;
  color: white;
  cursor: pointer;
  font-size: 18px;
  transition: 0.3s;
}
.nav-btn:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: scale(1.1);
}
.current-week {
  font-size: 20px;
  font-weight: 700;
  margin: 0;
}

.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  min-height: 600px;
}
.day-header {
  text-align: center;
  padding: 20px 8px;
  background: #f8fafc;
  border-bottom: 2px solid #e2e8f0;
  font-weight: 600;
  color: #475569;
}
.weekday {
  font-size: 14px;
  text-transform: capitalize;
}
.date {
  font-size: 24px;
  font-weight: 800;
  color: #1e293b;
  margin: 4px 0;
}
.month {
  font-size: 13px;
  color: #64748b;
}

.day-column {
  border-right: 1px solid #e2e8f0;
  position: relative;
}
.day-column.today {
  background: linear-gradient(to bottom, #eff6ff, transparent);
  border-left: 4px solid #3b82f6;
}

.time-slot {
  padding: 14px;
  border-bottom: 1px solid #f1f5f9;
  cursor: pointer;
  transition: 0.3s;
  position: relative;
  overflow: hidden;
}
.time-slot:hover {
  background: #f0f9ff;
  transform: translateX(4px);
}
.time-slot.livre {
  color: #10b981;
  background: linear-gradient(to right, #f0fdf4, transparent);
}
.time-slot.ocupado {
  color: #dc2626;
  background: linear-gradient(to right, #fee2e2, transparent);
}
.time-slot.bloqueado {
  color: #92400e;
  background: linear-gradient(to right, #fffbeb, transparent);
  text-decoration: line-through;
}

.slot-time {
  font-weight: 700;
  font-size: 15px;
  margin-bottom: 6px;
}
.slot-info strong {
  display: block;
  font-size: 14px;
}
.slot-info span {
  font-size: 12px;
  opacity: 0.9;
}
.livre {
  font-style: italic;
}

.slot-status {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 6px;
}
.slot-status.livre {
  background: #10b981;
}
.slot-status.ocupado {
  background: #dc2626;
}
.slot-status.bloqueado {
  background: #f59e0b;
}

.add-slot {
  padding: 20px;
  text-align: center;
  color: #64748b;
  cursor: pointer;
  border-top: 2px dashed #cbd5e1;
  margin-top: auto;
  transition: 0.3s;
}
.add-slot:hover {
  background: #f0f9ff;
  color: #3b82f6;
}

.legend {
  display: flex;
  justify-content: center;
  gap: 32px;
  margin-top: 32px;
  flex-wrap: wrap;
}
.legend-item {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 600;
  color: #475569;
}
.dot {
  width: 16px;
  height: 16px;
  border-radius: 50%;
}
.dot.livre {
  background: #10b981;
}
.dot.ocupado {
  background: #dc2626;
}
.dot.bloqueado {
  background: #f59e0b;
}

/* ===== MODAL ===== */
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

.modal-horario {
  background: white;
  width: 90%;
  max-width: 500px;
  border-radius: 24px;
  padding: 32px;
  box-shadow: 0 30px 80px rgba(0, 0, 0, 0.3);
  position: relative;
  animation: modalPop 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

@keyframes modalPop {
  from {
    transform: scale(0.8);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}

.modal-close {
  position: absolute;
  top: 16px;
  right: 16px;
  background: #f1f5f9;
  border: none;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  cursor: pointer;
  font-size: 18px;
  color: #64748b;
}

.modal-date {
  color: #64748b;
  margin: 8px 0 24px;
  font-weight: 500;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 20px;
}
.input-group.full {
  grid-column: 1 / -1;
}
.input-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  color: #334155;
}
.input-group input,
.input-group select {
  width: 100%;
  padding: 14px;
  border: 2px solid #e2e8f0;
  border-radius: 12px;
  font-size: 15px;
  transition: 0.3s;
}
.input-group input:focus,
.input-group select:focus {
  outline: none;
  border-color: #6366f1;
  box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.1);
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 32px;
}
.btn-delete {
  background: #fee2e2;
  color: #dc2626;
  border: none;
  padding: 12px 20px;
  border-radius: 12px;
  cursor: pointer;
  font-weight: 600;
}
.btn-save {
  background: linear-gradient(135deg, #06b6d4, #3b82f6);
  color: white;
  border: none;
  padding: 14px 32px;
  border-radius: 14px;
  font-weight: 700;
  cursor: pointer;
}

/* ===== RESPONSIVO ===== */
@media (max-width: 768px) {
  .calendar-grid {
    grid-template-columns: 1fr;
  }
  .day-column,
  .day-header {
    border-right: none;
    border-bottom: 1px solid #e2e8f0;
  }
  .form-row {
    grid-template-columns: 1fr;
  }
}
</style>
