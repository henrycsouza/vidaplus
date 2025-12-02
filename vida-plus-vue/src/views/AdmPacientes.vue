<template>
  <div class="pacientes-page">
    <!-- HEADER -->
    <div class="page-header">
      <div>
        <h1 class="page-title">
          <i class="fas fa-users"></i>
          Gerenciar Pacientes
        </h1>
        <p class="page-subtitle">
          Total de <strong>{{ pacientes.length }}</strong> pacientes cadastrados
          • <span class="active-count">{{ pacientesAtivos }}</span> ativos este
          mês
        </p>
      </div>
      <button @click="openModal" class="btn-add">
        <i class="fas fa-plus"></i>
        Novo Paciente
      </button>
    </div>

    <!-- FILTROS + BUSCA -->
    <div class="toolbar">
      <div class="search-box">
        <i class="fas fa-search"></i>
        <input
          v-model="search"
          placeholder="Buscar por nome, CPF, convênio ou telefone..."
          @input="debouncedSearch"
        />
      </div>

      <div class="filters">
        <select v-model="filtroConvenio" class="filter-select">
          <option value="">Todos os convênios</option>
          <option v-for="conv in convenios" :key="conv" :value="conv">
            {{ conv }}
          </option>
        </select>

        <select v-model="filtroStatus" class="filter-select">
          <option value="">Todos os status</option>
          <option value="ativo">Ativos</option>
          <option value="inativo">Inativos</option>
          <option value="pendente">Pendentes</option>
        </select>
      </div>
    </div>

    <!-- GRID DE PACIENTES (CARDS) -->
    <div class="pacientes-grid">
      <div
        v-for="(paciente, i) in pacientesFiltrados"
        :key="paciente.id"
        class="paciente-card"
        :style="{ '--delay': i * 0.08 + 's' }"
        @click="openDetails(paciente)"
      >
        <!-- Avatar + Status -->
        <div class="card-header">
          <div class="avatar-wrapper">
            <img :src="paciente.avatar" :alt="paciente.nome" class="avatar" />
            <span class="status-dot" :class="paciente.status"></span>
          </div>
          <span class="last-visit">{{ ultimaConsulta(paciente) }}</span>
        </div>

        <!-- Info Principal -->
        <div class="card-body">
          <h3 class="nome">{{ paciente.nome }}</h3>
          <p class="cpf">{{ formatCPF(paciente.cpf) }}</p>

          <div class="info-row">
            <span class="label">Convênio</span>
            <span class="value convenio">{{
              paciente.convenio || 'Particular'
            }}</span>
          </div>
          <div class="info-row">
            <span class="label">Telefone</span>
            <span class="value">{{ paciente.telefone }}</span>
          </div>
        </div>

        <!-- Tags + Ações -->
        <div class="card-footer">
          <div class="tags">
            <span class="tag" :class="paciente.status">{{
              statusTexto(paciente.status)
            }}</span>
            <span v-if="paciente.alergia" class="tag alert">Alergia</span>
            <span v-if="paciente.cronico" class="tag chronic">Crônico</span>
          </div>
          <button @click.stop="editarPaciente(paciente)" class="btn-edit">
            <i class="fas fa-edit"></i>
          </button>
        </div>
      </div>
    </div>

    <!-- EMPTY STATE -->
    <div v-if="pacientesFiltrados.length === 0" class="empty-state">
      <i class="fas fa-user-slash fa-4x"></i>
      <h3>Nenhum paciente encontrado</h3>
      <p>Tente ajustar os filtros ou cadastrar um novo paciente.</p>
    </div>

    <!-- MODAL DETALHES / EDIÇÃO -->
    <teleport to="body">
      <div v-if="modalOpen" class="modal-overlay" @click.self="closeModal">
        <div class="modal-large">
          <button @click="closeModal" class="modal-close">
            <i class="fas fa-times"></i>
          </button>

          <div class="modal-header">
            <img :src="pacienteSelecionado.avatar" class="modal-avatar" />
            <div>
              <h2>{{ pacienteSelecionado.nome }}</h2>
              <p>CPF: {{ formatCPF(pacienteSelecionado.cpf) }}</p>
            </div>
          </div>

          <div class="modal-tabs">
            <button :class="{ active: tab === 'info' }" @click="tab = 'info'">
              Informações
            </button>
            <button
              :class="{ active: tab === 'consultas' }"
              @click="tab = 'consultas'"
            >
              Consultas
            </button>
          </div>

          <!-- ABA INFORMAÇÕES -->
          <div v-if="tab === 'info'" class="modal-content">
            <form @submit.prevent="salvarPaciente">
              <div class="form-grid">
                <div class="input-group">
                  <label>Nome completo</label>
                  <input v-model="form.nome" required />
                </div>
                <div class="input-group">
                  <label>CPF</label>
                  <input
                    v-model="form.cpf"
                    @input="formatarCPFInput"
                    maxlength="14"
                  />
                </div>
              </div>

              <div class="form-grid">
                <div class="input-group">
                  <label>E-mail</label>
                  <input type="email" v-model="form.email" />
                </div>
                <div class="input-group">
                  <label>Telefone</label>
                  <input v-model="form.telefone" />
                </div>
              </div>

              <div class="form-grid">
                <div class="input-group">
                  <label>Convênio</label>
                  <select v-model="form.convenio">
                    <option value="">Particular</option>
                    <option v-for="c in convenios" :key="c">{{ c }}</option>
                  </select>
                </div>
                <div class="input-group">
                  <label>Status</label>
                  <select v-model="form.status">
                    <option value="ativo">Ativo</option>
                    <option value="inativo">Inativo</option>
                    <option value="pendente">Pendente</option>
                  </select>
                </div>
              </div>

              <div class="checkbox-group">
                <label>
                  <input type="checkbox" v-model="form.alergia" />
                  <span class="checkmark"></span>
                  Possui alergia medicamentosa
                </label>
                <label>
                  <input type="checkbox" v-model="form.cronico" />
                  <span class="checkmark"></span>
                  Doença crônica
                </label>
              </div>

              <div class="form-actions">
                <button
                  type="button"
                  class="btn-delete"
                  @click="confirmarExclusao"
                >
                  <i class="fas fa-trash"></i> Excluir Paciente
                </button>
                <button type="submit" class="btn-save">
                  <i class="fas fa-save"></i> Salvar Alterações
                </button>
              </div>
            </form>
          </div>

          <!-- ABA CONSULTAS -->
          <div v-if="tab === 'consultas'" class="consultas-list">
            <p
              class="no-data"
              v-if="pacienteSelecionado.consultas?.length === 0"
            >
              Nenhuma consulta registrada
            </p>
            <div
              v-else
              class="consulta-item"
              v-for="c in pacienteSelecionado.consultas"
              :key="c.id"
            >
              <div>
                <strong>{{ c.data }} • {{ c.horario }}</strong>
                <p>Dr(a). {{ c.medico }} • {{ c.especialidade }}</p>
              </div>
              <span class="status-consulta" :class="c.status">{{
                c.status
              }}</span>
            </div>
          </div>
        </div>
      </div>
    </teleport>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

const search = ref('')
const filtroConvenio = ref('')
const filtroStatus = ref('')
const modalOpen = ref(false)
const tab = ref('info')
const pacienteSelecionado = ref(null)

const form = ref({
  nome: '',
  cpf: '',
  email: '',
  telefone: '',
  convenio: '',
  status: 'ativo',
  alergia: false,
  cronico: false
})

const pacientes = ref([
  {
    id: 1,
    nome: 'Maria Silva Oliveira',
    cpf: '12345678900',
    email: 'maria.silva@email.com',
    telefone: '(11) 98765-4321',
    convenio: 'Unimed',
    status: 'ativo',
    alergia: true,
    cronico: true,
    ultimaConsulta: '2025-11-10',
    avatar: 'https://randomuser.me/api/portraits/women/67.jpg',
    consultas: [
      {
        id: 1,
        data: '2025-11-10',
        horario: '14:30',
        medico: 'Ana Clara',
        especialidade: 'Cardiologia',
        status: 'concluída'
      }
    ]
  },
  {
    id: 2,
    nome: 'José Carlos Santos',
    cpf: '98765432100',
    email: 'jose.carlos@email.com',
    telefone: '(21) 99887-7766',
    convenio: 'Bradesco Saúde',
    status: 'ativo',
    alergia: false,
    cronico: false,
    ultimaConsulta: '2025-11-05',
    avatar: 'https://randomuser.me/api/portraits/men/45.jpg',
    consultas: []
  },
  {
    id: 3,
    nome: 'Fernanda Lima Costa',
    cpf: '45678912300',
    email: 'fernanda@email.com',
    telefone: '(31) 97654-3210',
    convenio: 'Particular',
    status: 'pendente',
    alergia: true,
    cronico: false,
    ultimaConsulta: null,
    avatar: 'https://randomuser.me/api/portraits/women/23.jpg',
    consultas: []
  }
])

const convenios = [
  'Unimed',
  'Bradesco Saúde',
  'Amil',
  'SulAmérica',
  'Particular'
]

const pacientesAtivos = computed(
  () => pacientes.value.filter((p) => p.status === 'ativo').length
)

const pacientesFiltrados = computed(() => {
  return pacientes.value.filter((p) => {
    const busca = search.value.toLowerCase()
    const matchSearch =
      p.nome.toLowerCase().includes(busca) ||
      p.cpf.includes(busca.replace(/\D/g, '')) ||
      p.telefone.includes(busca) ||
      (p.convenio && p.convenio.toLowerCase().includes(busca))
    const matchConvenio =
      !filtroConvenio.value || p.convenio === filtroConvenio.value
    const matchStatus = !filtroStatus.value || p.status === filtroStatus.value
    return matchSearch && matchConvenio && matchStatus
  })
})

function formatCPF(cpf) {
  if (!cpf) return ''
  const v = cpf.replace(/\D/g, '')
  return v.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')
}

function formatarCPFInput() {
  let v = form.value.cpf.replace(/\D/g, '').slice(0, 11)
  v = v.replace(/(\d{3})(\d)/, '$1.$2')
  v = v.replace(/(\d{3})(\d)/, '$1.$2')
  v = v.replace(/(\d{3})(\d{2})$/, '$1-$2')
  form.value.cpf = v
}

function ultimaConsulta(paciente) {
  if (!paciente.ultimaConsulta) return 'Nunca consultou'
  const data = new Date(paciente.ultimaConsulta)
  const diff = Math.floor((new Date() - data) / (1000 * 60 * 60 * 24))
  return diff === 0 ? 'Hoje' : diff < 30 ? `Há ${diff} dias` : 'Mais de 1 mês'
}

function statusTexto(status) {
  return (
    { ativo: 'Ativo', inativo: 'Inativo', pendente: 'Pendente' }[status] ||
    status
  )
}

function openDetails(paciente) {
  pacienteSelecionado.value = { ...paciente }
  form.value = { ...paciente }
  modalOpen.value = true
}

function editarPaciente(paciente) {
  openDetails(paciente)
}

function openModal() {
  pacienteSelecionado.value = null
  form.value = {
    nome: '',
    cpf: '',
    email: '',
    telefone: '',
    convenio: '',
    status: 'ativo',
    alergia: false,
    cronico: false
  }
  tab.value = 'info'
  modalOpen.value = true
}

function closeModal() {
  modalOpen.value = false
}

function salvarPaciente() {
  if (pacienteSelecionado.value) {
    const index = pacientes.value.findIndex(
      (p) => p.id === pacienteSelecionado.value.id
    )
    pacientes.value[index] = { ...pacienteSelecionado.value, ...form.value }
  } else {
    pacientes.value.push({
      id: Date.now(),
      ...form.value,
      ultimaConsulta: null,
      consultas: [],
      avatar: `https://randomuser.me/api/portraits/${
        Math.random() > 0.5 ? 'women' : 'men'
      }/${Math.floor(Math.random() * 90)}.jpg`
    })
  }
  closeModal()
}

function confirmarExclusao() {
  if (
    confirm(
      `Excluir permanentemente o paciente ${pacienteSelecionado.value.nome}?`
    )
  ) {
    pacientes.value = pacientes.value.filter(
      (p) => p.id !== pacienteSelecionado.value.id
    )
    closeModal()
  }
}

// Debounce na busca
let timeout
function debouncedSearch() {
  clearTimeout(timeout)
  timeout = setTimeout(() => {}, 300)
}

onMounted(() => {
  document.body.style.overflow = modalOpen.value ? 'hidden' : ''
})
</script>

<style scoped>
/* === LAYOUT GERAL === */
.pacientes-page {
  padding: 24px;
  animation: fadeIn 0.6s ease;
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

.active-count {
  color: #10b981;
  font-weight: 700;
}

.btn-add {
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  color: white;
  border: none;
  padding: 14px 28px;
  border-radius: 16px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 8px 25px rgba(139, 92, 246, 0.3);
  transition: all 0.3s ease;
}

.btn-add:hover {
  transform: translateY(-4px);
  box-shadow: 0 16px 35px rgba(139, 92, 246, 0.4);
}

/* === TOOLBAR === */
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
  font-size: 15px;
  background: #f8fafc;
  transition: all 0.3s ease;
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
  background: #f8fafc;
  min-width: 180px;
  font-weight: 500;
}

/* === GRID DE CARDS === */
.pacientes-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 24px;
}

.paciente-card {
  background: white;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.08);
  transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  opacity: 0;
  transform: translateY(30px);
  animation: cardEnter 0.7s ease forwards;
  animation-delay: var(--delay);
  cursor: pointer;
}

@keyframes cardEnter {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.paciente-card:hover {
  transform: translateY(-12px) scale(1.02);
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.15);
}

.card-header {
  padding: 20px;
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  color: white;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.avatar-wrapper {
  position: relative;
}

.avatar {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  border: 4px solid white;
  object-fit: cover;
}

.status-dot {
  position: absolute;
  bottom: 4px;
  right: 4px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 3px solid white;
}

.status-dot.ativo {
  background: #10b981;
}
.status-dot.inativo {
  background: #ef4444;
}
.status-dot.pendente {
  background: #f59e0b;
}

.last-visit {
  font-size: 13px;
  opacity: 0.9;
}

.card-body {
  padding: 20px;
}

.nome {
  margin: 0 0 8px;
  font-size: 18px;
  font-weight: 700;
  color: #1e293b;
}

.cpf {
  margin: 0 0 16px;
  color: #64748b;
  font-family: 'Courier New', monospace;
  font-weight: 600;
}

.info-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  font-size: 14px;
}

.label {
  color: #94a3b8;
  font-weight: 500;
}

.value {
  font-weight: 600;
  color: #334155;
}

.convenio {
  color: #8b5cf6;
  font-weight: 700;
}

.card-footer {
  padding: 16px 20px;
  background: #f8fafc;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.tags {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.tag {
  padding: 6px 12px;
  border-radius: 30px;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
}

.tag.ativo {
  background: #dcfce7;
  color: #166534;
}
.tag.inativo {
  background: #fee2e2;
  color: #991b1b;
}
.tag.pendente {
  background: #fef3c7;
  color: #92400e;
}
.tag.alert {
  background: #fee2e2;
  color: #dc2626;
}
.tag.chronic {
  background: #e0e7ff;
  color: #4f46e5;
}

.btn-edit {
  background: #e0e7ff;
  color: #6366f1;
  border: none;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-edit:hover {
  background: #6366f1;
  color: white;
  transform: scale(1.1);
}

/* === MODAL GRANDE === */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  padding: 20px;
}

.modal-large {
  background: white;
  width: 100%;
  max-width: 900px;
  max-height: 90vh;
  border-radius: 24px;
  overflow: hidden;
  box-shadow: 0 30px 80px rgba(0, 0, 0, 0.3);
  animation: modalZoom 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

@keyframes modalZoom {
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
  top: 20px;
  right: 20px;
  background: #f1f5f9;
  border: none;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  font-size: 20px;
  color: #64748b;
  cursor: pointer;
  z-index: 10;
}

.modal-header {
  padding: 40px 40px 20px;
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  color: white;
  display: flex;
  align-items: center;
  gap: 20px;
}

.modal-avatar {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  border: 6px solid white;
}

.modal-header h2 {
  margin: 0;
  font-size: 26px;
}

.modal-tabs {
  display: flex;
  background: #f1f5f9;
}

.modal-tabs button {
  flex: 1;
  padding: 16px;
  border: none;
  background: transparent;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.modal-tabs button.active {
  background: white;
  color: #8b5cf6;
  box-shadow: 0 -4px 10px rgba(0, 0, 0, 0.05);
}

.modal-content {
  padding: 32px;
  max-height: 60vh;
  overflow-y: auto;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 20px;
}

.checkbox-group {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin: 20px 0;
}

.checkbox-group label {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  font-weight: 500;
}

.form-actions {
  display: flex;
  justify-content: space-between;
  margin-top: 32px;
}

.btn-delete {
  background: #fee2e2;
  color: #dc2626;
  border: none;
  padding: 14px 24px;
  border-radius: 14px;
  font-weight: 600;
  cursor: pointer;
}

.btn-save {
  background: linear-gradient(135deg, #10b981, #0ea5e9);
  color: white;
  border: none;
  padding: 14px 32px;
  border-radius: 14px;
  font-weight: 700;
  cursor: pointer;
}

/* === EMPTY STATE === */
.empty-state {
  text-align: center;
  padding: 80px 20px;
  color: #94a3b8;
}

.empty-state i {
  color: #cbd5e1;
  margin-bottom: 20px;
}

/* RESPONSIVO */
@media (max-width: 768px) {
  .pacientes-grid {
    grid-template-columns: 1fr;
  }
  .form-grid {
    grid-template-columns: 1fr;
  }
  .modal-header {
    flex-direction: column;
    text-align: center;
  }
}
</style>
