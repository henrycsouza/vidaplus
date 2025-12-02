<template>
  <div class="agendamentos-page">
    <!-- HEADER -->
    <div class="page-header">
      <div>
        <h1 class="page-title">
          <i class="fas fa-calendar-check"></i>
          Agendamentos
        </h1>
        <p class="page-subtitle">
          Hoje: <strong>{{ agendamentosHoje }}</strong> • Pendente:
          <strong class="pending">{{ pendentes }}</strong> • Total:
          <strong>{{ agendamentos.length }}</strong>
        </p>
      </div>
      <button @click="novoAgendamento" class="btn-add">
        <i class="fas fa-plus"></i>
        Novo Agendamento
      </button>
    </div>

    <!-- TOOLBAR -->
    <div class="toolbar">
      <div class="search-box">
        <i class="fas fa-search"></i>
        <input
          v-model="busca"
          placeholder="Paciente, médico ou especialidade..."
        />
      </div>

      <div class="filters">
        <select v-model="filtroStatus" class="filter-select">
          <option value="">Todos os status</option>
          <option value="confirmado">Confirmado</option>
          <option value="pendente">Pendente</option>
          <option value="concluido">Concluído</option>
          <option value="cancelado">Cancelado</option>
        </select>

        <select v-model="filtroData" class="filter-select">
          <option value="hoje">Hoje</option>
          <option value="amanha">Amanhã</option>
          <option value="semana">Esta semana</option>
          <option value="todas">Todas as datas</option>
        </select>
      </div>
    </div>

    <!-- KANBAN DE STATUS -->
    <div class="kanban-board">
      <div class="kanban-column" v-for="coluna in colunas" :key="coluna.status">
        <div class="column-header" :class="coluna.status">
          <h3>{{ coluna.titulo }}</h3>
          <span class="count">{{
            agendamentosFiltrados(coluna.status).length
          }}</span>
        </div>

        <div
          class="column-body"
          @dragover.prevent
          @drop="drop($event, coluna.status)"
        >
          <div
            v-for="agendamento in agendamentosFiltrados(coluna.status)"
            :key="agendamento.id"
            class="agendamento-card"
            draggable="true"
            @dragstart="dragStart($event, agendamento)"
            @click="editarAgendamento(agendamento)"
            :class="agendamento.status"
          >
            <div class="card-top">
              <span class="hora">{{ agendamento.hora }}</span>
              <span class="data">{{
                formatarDataCurta(agendamento.data)
              }}</span>
            </div>

            <div class="paciente-info">
              <img :src="agendamento.pacienteAvatar" class="avatar" />
              <div>
                <strong>{{ agendamento.paciente }}</strong>
                <small
                  >{{ agendamento.medico }} •
                  {{ agendamento.especialidade }}</small
                >
              </div>
            </div>

            <div class="card-footer">
              <span class="tag convenio">{{
                agendamento.convenio || 'Particular'
              }}</span>
              <button
                @click.stop="confirmarCancelamento(agendamento)"
                class="btn-cancel"
              >
                <i class="fas fa-times"></i>
              </button>
            </div>
          </div>

          <!-- CARD VAZIO PARA DRAG -->
          <div
            v-if="agendamentosFiltrados(coluna.status).length === 0"
            class="empty-card"
          >
            Arraste agendamentos aqui
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL DE AGENDAMENTO -->
    <teleport to="body">
      <div v-if="modalOpen" class="modal-overlay" @click.self="closeModal">
        <div class="modal-agendamento">
          <button @click="closeModal" class="modal-close">
            <i class="fas fa-times"></i>
          </button>

          <h2>
            {{
              agendamentoEditando ? 'Editar Agendamento' : 'Novo Agendamento'
            }}
          </h2>

          <form @submit.prevent="salvarAgendamento">
            <div class="form-grid">
              <div class="input-group">
                <label>Paciente</label>
                <select v-model="form.pacienteId" required>
                  <option value="">Selecione o paciente</option>
                  <option v-for="p in pacientes" :key="p.id" :value="p.id">
                    {{ p.nome }} ({{ formatCPF(p.cpf) }})
                  </option>
                </select>
              </div>

              <div class="input-group">
                <label>Médico</label>
                <select
                  v-model="form.medicoId"
                  @change="carregarHorariosDisponiveis"
                  required
                >
                  <option value="">Selecione o médico</option>
                  <option v-for="m in medicos" :key="m.id" :value="m.id">
                    {{ m.nome }} — {{ m.especialidade }}
                  </option>
                </select>
              </div>
            </div>

            <div class="form-grid">
              <div class="input-group">
                <label>Data</label>
                <input type="date" v-model="form.data" required />
              </div>
              <div class="input-group">
                <label>Horário</label>
                <select
                  v-model="form.hora"
                  required
                  :disabled="!form.medicoId || !form.data"
                >
                  <option value="">Selecione</option>
                  <option v-for="h in horariosDisponiveis" :key="h" :value="h">
                    {{ h }}
                  </option>
                </select>
              </div>
            </div>

            <div class="input-group">
              <label>Convênio</label>
              <input
                v-model="form.convenio"
                placeholder="Ex: Unimed, Particular..."
              />
            </div>

            <div class="input-group">
              <label>Observações</label>
              <textarea
                v-model="form.obs"
                rows="3"
                placeholder="Motivo da consulta, sintomas..."
              ></textarea>
            </div>

            <div class="form-actions">
              <button
                type="button"
                v-if="agendamentoEditando"
                @click="cancelarAgendamento"
                class="btn-cancel"
              >
                Cancelar Agendamento
              </button>
              <button type="submit" class="btn-save">
                {{
                  agendamentoEditando ? 'Salvar Alterações' : 'Agendar Consulta'
                }}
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

const busca = ref('')
const filtroStatus = ref('')
const filtroData = ref('hoje')
const modalOpen = ref(false)
const agendamentoEditando = ref(null)
const draggedItem = ref(null)

const form = ref({
  pacienteId: '',
  medicoId: '',
  data: '',
  hora: '',
  convenio: '',
  obs: ''
})

const agendamentos = ref([
  {
    id: 1,
    paciente: 'Maria Silva',
    pacienteId: 1,
    pacienteAvatar: 'https://randomuser.me/api/portraits/women/67.jpg',
    medico: 'Dra. Ana Clara',
    medicoId: 1,
    especialidade: 'Cardiologia',
    data: '2025-11-18',
    hora: '14:30',
    convenio: 'Unimed',
    status: 'confirmado',
    obs: 'Dor no peito'
  },
  {
    id: 2,
    paciente: 'José Carlos',
    pacienteId: 2,
    pacienteAvatar: 'https://randomuser.me/api/portraits/men/45.jpg',
    medico: 'Dr. Pedro H.',
    medicoId: 2,
    especialidade: 'Dermatologia',
    data: '2025-11-18',
    hora: '10:00',
    convenio: 'Bradesco',
    status: 'pendente',
    obs: ''
  },
  {
    id: 3,
    paciente: 'Fernanda Lima',
    pacienteId: 3,
    pacienteAvatar: 'https://randomuser.me/api/portraits/women/23.jpg',
    medico: 'Dra. Camila',
    medicoId: 3,
    especialidade: 'Pediatria',
    data: '2025-11-19',
    hora: '09:30',
    convenio: 'Particular',
    status: 'concluido',
    obs: 'Vacinação'
  }
])

const pacientes = ref([
  { id: 1, nome: 'Maria Silva', cpf: '12345678900' },
  { id: 2, nome: 'José Carlos', cpf: '98765432100' },
  { id: 3, nome: 'Fernanda Lima', cpf: '45678912300' }
])

const medicos = ref([
  { id: 1, nome: 'Dra. Ana Clara Mendes', especialidade: 'Cardiologia' },
  { id: 2, nome: 'Dr. Pedro Henrique Lima', especialidade: 'Dermatologia' },
  { id: 3, nome: 'Dra. Camila Santos', especialidade: 'Pediatria' }
])

const horariosDisponiveis = ref([])

const colunas = [
  { status: 'pendente', titulo: 'Pendente', cor: 'orange' },
  { status: 'confirmado', titulo: 'Confirmado', cor: 'blue' },
  { status: 'concluido', titulo: 'Concluído', cor: 'green' },
  { status: 'cancelado', titulo: 'Cancelado', cor: 'red' }
]

const agendamentosHoje = computed(() => {
  const hoje = new Date().toISOString().split('T')[0]
  return agendamentos.value.filter((a) => a.data === hoje).length
})

const pendentes = computed(
  () => agendamentos.value.filter((a) => a.status === 'pendente').length
)

const agendamentosFiltrados = (status) => {
  return agendamentos.value.filter((a) => {
    if (status && a.status !== status) return false
    if (filtroStatus.value && a.status !== filtroStatus.value) return false

    const hoje = new Date().toISOString().split('T')[0]
    const amanha = new Date(Date.now() + 86400000).toISOString().split('T')[0]

    if (filtroData.value === 'hoje' && a.data !== hoje) return false
    if (filtroData.value === 'amanha' && a.data !== amanha) return false
    if (filtroData.value === 'semana') {
      const inicioSemana = new Date()
      inicioSemana.setDate(inicioSemana.getDate() - inicioSemana.getDay() + 1)
      if (new Date(a.data) < inicioSemana) return false
    }

    const termo = busca.value.toLowerCase()
    if (
      termo &&
      !a.paciente.toLowerCase().includes(termo) &&
      !a.medico.toLowerCase().includes(termo) &&
      !a.especialidade.toLowerCase().includes(termo)
    )
      return false

    return true
  })
}

function formatarDataCurta(data) {
  return new Date(data).toLocaleDateString('pt-BR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short'
  })
}

function formatCPF(cpf) {
  const v = cpf.replace(/\D/g, '')
  return v.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')
}

// DRAG & DROP
function dragStart(e, item) {
  draggedItem.value = item
  e.dataTransfer.effectAllowed = 'move'
  setTimeout(() => (e.target.style.opacity = '0.5'), 0)
}

function drop(e, novoStatus) {
  e.preventDefault()
  if (draggedItem.value) {
    draggedItem.value.status = novoStatus
    draggedItem.value = null
  }
}

// MODAL
function novoAgendamento() {
  agendamentoEditando.value = null
  form.value = {
    pacienteId: '',
    medicoId: '',
    data: '',
    hora: '',
    convenio: '',
    obs: ''
  }
  modalOpen.value = true
}

function editarAgendamento(ag) {
  agendamentoEditando.value = ag
  form.value = { ...ag }
  carregarHorariosDisponiveis()
  modalOpen.value = true
}

function salvarAgendamento() {
  const paciente = pacientes.value.find((p) => p.id == form.value.pacienteId)
  const medico = medicos.value.find((m) => m.id == form.value.medicoId)

  const novo = {
    id: agendamentoEditando.value?.id || Date.now(),
    paciente: paciente.nome,
    pacienteId: paciente.id,
    pacienteAvatar: `https://randomuser.me/api/portraits/${
      paciente.id % 2 === 0 ? 'women' : 'men'
    }/${paciente.id * 10}.jpg`,
    medico: medico.nome,
    medicoId: medico.id,
    especialidade: medico.especialidade,
    ...form.value,
    status: agendamentoEditando.value?.status || 'pendente'
  }

  if (agendamentoEditando.value) {
    const idx = agendamentos.value.findIndex(
      (a) => a.id === agendamentoEditando.value.id
    )
    agendamentos.value[idx] = novo
  } else {
    agendamentos.value.push(novo)
  }
  closeModal()
}

function cancelarAgendamento() {
  if (confirm('Cancelar este agendamento?')) {
    agendamentoEditando.value.status = 'cancelado'
    closeModal()
  }
}

function confirmarCancelamento(ag) {
  if (confirm(`Cancelar agendamento de ${ag.paciente}?`)) {
    ag.status = 'cancelado'
  }
}

function carregarHorariosDisponiveis() {
  if (!form.value.medicoId || !form.value.data) {
    horariosDisponiveis.value = []
    return
  }
  // Simulação — na vida real vem do backend
  horariosDisponiveis.value = [
    '08:00',
    '09:00',
    '10:00',
    '14:00',
    '15:00',
    '16:00'
  ]
}

function closeModal() {
  modalOpen.value = false
}
</script>

<style scoped>
.agendamentos-page {
  padding: 24px;
  background: #f8fafc;
  min-height: 100vh;
}
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 32px;
  gap: 16px;
  flex-wrap: wrap;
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
.page-subtitle .pending {
  color: #f59e0b;
  font-weight: 700;
}
.btn-add {
  background: linear-gradient(135deg, #ec4899, #8b5cf6);
  color: white;
  border: none;
  padding: 14px 28px;
  border-radius: 16px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 8px 30px rgba(236, 72, 153, 0.3);
  transition: all 0.3s;
}
.btn-add:hover {
  transform: translateY(-4px);
  box-shadow: 0 16px 40px rgba(236, 72, 153, 0.4);
}

.toolbar {
  display: flex;
  gap: 20px;
  margin-bottom: 32px;
  flex-wrap: wrap;
}
.search-box {
  position: relative;
  flex: 1;
  min-width: 300px;
}
.search-box i {
  position: absolute;
  left: 16px;
  top: 50%;
  transform: translateY(-50%);
  color: #94a3b8;
}
.search-box input {
  width: 100%;
  padding: 16px 16px 16px 48px;
  border: 2px solid #e2e8f0;
  border-radius: 16px;
  background: white;
  font-size: 15px;
}
.search-box input:focus {
  outline: none;
  border-color: #8b5cf6;
  box-shadow: 0 0 0 5px rgba(139, 92, 246, 0.15);
}
.filters {
  display: flex;
  gap: 12px;
}
.filter-select {
  padding: 16px;
  border: 2px solid #e2e8f0;
  border-radius: 16px;
  background: white;
  min-width: 180px;
}

.kanban-board {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 24px;
}
.kanban-column {
  background: #f1f5f9;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.08);
}
.column-header {
  padding: 20px;
  color: white;
  font-weight: 700;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.column-header.pendente {
  background: linear-gradient(135deg, #f59e0b, #f97316);
}
.column-header.confirmado {
  background: linear-gradient(135deg, #3b82f6, #6366f1);
}
.column-header.concluido {
  background: linear-gradient(135deg, #10b981, #22c55e);
}
.column-header.cancelado {
  background: linear-gradient(135deg, #ef4444, #dc2626);
}
.count {
  background: rgba(255, 255, 255, 0.3);
  padding: 6px 12px;
  border-radius: 30px;
  font-size: 14px;
}

.column-body {
  padding: 16px;
  min-height: 500px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.agendamento-card {
  background: white;
  border-radius: 16px;
  padding: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  cursor: grab;
  transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  border-left: 6px solid;
}
.agendamento-card:hover {
  transform: translateY(-8px) scale(1.02);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
}
.agendamento-card.pendente {
  border-color: #f59e0b;
}
.agendamento-card.confirmado {
  border-color: #3b82f6;
}
.agendamento-card.concluido {
  border-color: #10b981;
}
.agendamento-card.cancelado {
  border-color: #ef4444;
  opacity: 0.7;
}

.card-top {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
  font-size: 14px;
  font-weight: 600;
  color: #475569;
}
.hora {
  color: #1e293b;
}
.paciente-info {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 12px 0;
}
.avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  border: 3px solid #e0e7ff;
}
.paciente-info strong {
  display: block;
  font-size: 16px;
  color: #1e293b;
}
.paciente-info small {
  color: #64748b;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12px;
}
.tag {
  padding: 6px 12px;
  border-radius: 30px;
  font-size: 12px;
  font-weight: 700;
  background: #e0e7ff;
  color: #6366f1;
}
.btn-cancel {
  background: #fee2e2;
  color: #ef4444;
  border: none;
  width: 36px;
  height: 36px;
  border-radius: 12px;
  cursor: pointer;
}

.empty-card {
  text-align: center;
  padding: 40px;
  color: #94a3b8;
  font-style: italic;
}

/* MODAL */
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
.modal-agendamento {
  background: white;
  width: 90%;
  max-width: 600px;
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

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 20px;
}
.input-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  color: #334155;
}
.input-group input,
.input-group select,
.input-group textarea {
  width: 100%;
  padding: 14px;
  border: 2px solid #e2e8f0;
  border-radius: 12px;
  font-size: 15px;
  transition: 0.3s;
}
.input-group input:focus,
.input-group select:focus,
.input-group textarea:focus {
  outline: none;
  border-color: #8b5cf6;
  box-shadow: 0 0 0 4px rgba(139, 92, 246, 0.1);
}

.form-actions {
  display: flex;
  justify-content: space-between;
  margin-top: 32px;
  gap: 12px;
}
.btn-cancel {
  background: #fee2e2;
  color: #dc2626;
  border: none;
  padding: 14px 24px;
  border-radius: 14px;
  font-weight: 600;
  cursor: pointer;
}
.btn-save {
  background: linear-gradient(135deg, #ec4899, #8b5cf6);
  color: white;
  border: none;
  padding: 14px 32px;
  border-radius: 14px;
  font-weight: 700;
  cursor: pointer;
}

@media (max-width: 768px) {
  .kanban-board {
    grid-template-columns: 1fr;
  }
  .form-grid {
    grid-template-columns: 1fr;
  }
}
</style>
