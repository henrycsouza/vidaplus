<template>
  <div class="medicos-page">
    <!-- HEADER -->
    <div class="page-header">
      <div>
        <h1 class="page-title">
          <i class="fas fa-user-md"></i> Gerenciar Médicos
        </h1>
        <p class="page-subtitle">
          {{ medicosFiltrados.length }} médico{{
            medicosFiltrados.length !== 1 ? 's' : ''
          }}
          cadastrado{{ medicosFiltrados.length !== 1 ? 's' : '' }}
        </p>
      </div>
      <button @click="openModal" class="btn-add">
        <i class="fas fa-plus"></i> Novo Médico
      </button>
    </div>

    <!-- BARRA DE BUSCA E FILTRO -->
    <div class="toolbar">
      <div class="search-wrapper">
        <i class="fas fa-search"></i>
        <input
          v-model="search"
          placeholder="Buscar por nome, CRM ou especialidade..."
        />
      </div>
      <div class="select-wrapper">
        <select v-model="filtroEspecialidade">
          <option value="">Todas as especialidades</option>
          <option v-for="esp in especialidades" :key="esp" :value="esp">
            {{ esp }}
          </option>
        </select>
        <i class="fas fa-chevron-down"></i>
      </div>
    </div>

    <!-- CARDS MOBILE -->
    <div class="mobile-view">
      <div
        v-for="medico in medicosFiltrados"
        :key="medico.id"
        class="medico-card"
      >
        <div class="card-top">
          <img :src="medico.avatar" :alt="medico.nome" class="avatar" />
          <div class="info">
            <h3>{{ medico.nome }}</h3>
            <p class="crm">{{ medico.crm.replace('CRM/', 'CRM/') }}</p>
            <span class="status" :class="{ active: medico.ativo }">
              {{ medico.ativo ? 'Ativo' : 'Inativo' }}
            </span>
          </div>
        </div>

        <div class="card-details">
          <div class="detail-row">
            <span class="label">Especialidade:</span>
            <span class="tag" :class="getTagClass(medico.especialidade)">
              {{ medico.especialidade }}
            </span>
          </div>
          <div class="detail-row">
            <span class="label">Telefone:</span>
            <span>{{ medico.telefone }}</span>
          </div>
          <div class="detail-row">
            <span class="label">E-mail:</span>
            <span class="email">{{ medico.email }}</span>
          </div>
        </div>

        <div class="card-actions">
          <button @click="editarMedico(medico)" class="btn edit">
            <i class="fas fa-edit"></i> Editar
          </button>
          <button @click="confirmarRemocao(medico)" class="btn delete">
            <i class="fas fa-trash-alt"></i> Remover
          </button>
        </div>
      </div>
    </div>

    <!-- TABELA DESKTOP (mantida) -->
    <div class="desktop-view">
      <table class="table">
        <thead>
          <tr>
            <th>Foto</th>
            <th>Nome</th>
            <th>CRM</th>
            <th>Especialidade</th>
            <th>Telefone</th>
            <th>Status</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="medico in medicosFiltrados" :key="medico.id">
            <td><img :src="medico.avatar" class="avatar-small" /></td>
            <td>
              <strong>{{ medico.nome }}</strong
              ><br /><small>{{ medico.email }}</small>
            </td>
            <td>
              <strong>{{ medico.crm }}</strong>
            </td>
            <td>
              <span class="tag" :class="getTagClass(medico.especialidade)">{{
                medico.especialidade
              }}</span>
            </td>
            <td>{{ medico.telefone }}</td>
            <td>
              <span class="status" :class="{ active: medico.ativo }">{{
                medico.ativo ? 'Ativo' : 'Inativo'
              }}</span>
            </td>
            <td class="actions">
              <button @click="editarMedico(medico)" class="btn-icon">
                <i class="fas fa-edit"></i>
              </button>
              <button @click="confirmarRemocao(medico)" class="btn-icon delete">
                <i class="fas fa-trash-alt"></i>
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- VAZIO -->
    <div v-if="medicosFiltrados.length === 0" class="empty">
      <i class="fas fa-user-md fa-4x"></i>
      <h3>Nenhum médico encontrado</h3>
      <p>Tente ajustar os filtros</p>
    </div>

    <!-- MODAL (igual antes) -->
    <teleport to="body">
      <div v-if="modalOpen" class="modal-overlay" @click.self="closeModal">
        <div class="modal">
          <button @click="closeModal" class="close">×</button>
          <h2>{{ medicoEditando ? 'Editar' : 'Cadastrar' }} Médico</h2>
          <form @submit.prevent="salvarMedico">
            <input v-model="form.nome" placeholder="Nome completo" required />
            <input
              v-model="form.crm"
              placeholder="CRM (ex: CRM/SP 123456)"
              required
            />
            <input
              v-model="form.email"
              type="email"
              placeholder="E-mail"
              required
            />
            <input v-model="form.telefone" placeholder="Telefone (opcional)" />
            <select v-model="form.especialidade" required>
              <option value="" disabled>Selecione a especialidade</option>
              <option v-for="e in especialidades" :key="e">{{ e }}</option>
            </select>
            <div class="modal-actions">
              <button type="button" @click="closeModal">Cancelar</button>
              <button type="submit" class="save">
                {{ medicoEditando ? 'Salvar' : 'Cadastrar' }}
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

const search = ref('')
const filtroEspecialidade = ref('')
const modalOpen = ref(false)
const medicoEditando = ref(null)
const form = ref({
  nome: '',
  crm: '',
  email: '',
  telefone: '',
  especialidade: ''
})

const medicos = ref([
  {
    id: 1,
    nome: 'Dra. Ana Clara Mendes',
    crm: 'CRM/SP 987654',
    email: 'ana@vidaplus.com',
    especialidade: 'Cardiologia',
    telefone: '(11) 99876-5432',
    ativo: true,
    avatar: 'https://randomuser.me/api/portraits/women/44.jpg'
  },
  {
    id: 2,
    nome: 'Dr. Pedro Henrique Lima',
    crm: 'CRM/RJ 123456',
    email: 'pedro@vidaplus.com',
    especialidade: 'Dermatologia',
    telefone: '(21) 98765-4321',
    ativo: true,
    avatar: 'https://randomuser.me/api/portraits/men/32.jpg'
  },
  {
    id: 3,
    nome: 'Dra. Camila Santos',
    crm: 'CRM/MG 555666',
    email: 'camila@vidaplus.com',
    especialidade: 'Pediatria',
    telefone: '(31) 97654-3210',
    ativo: true,
    avatar: 'https://randomuser.me/api/portraits/women/68.jpg'
  },
  {
    id: 4,
    nome: 'Dr. Lucas Oliveira',
    crm: 'CRM/RS 789123',
    email: 'lucas@vidaplus.com',
    especialidade: 'Ortopedia',
    telefone: '(51) 98765-1234',
    ativo: false,
    avatar: 'https://randomuser.me/api/portraits/men/45.jpg'
  }
])

const especialidades = [
  'Cardiologia',
  'Dermatologia',
  'Pediatria',
  'Ortopedia',
  'Neurologia',
  'Ginecologia',
  'Psiquiatria',
  'Oftalmologia'
]

const medicosFiltrados = computed(() =>
  medicos.value.filter((m) => {
    const s = search.value.toLowerCase()
    return (
      (m.nome.toLowerCase().includes(s) ||
        m.crm.toLowerCase().includes(s) ||
        m.especialidade.toLowerCase().includes(s)) &&
      (!filtroEspecialidade.value ||
        m.especialidade === filtroEspecialidade.value)
    )
  })
)

function getTagClass(e) {
  const cores = {
    Cardiologia: 'red',
    Dermatologia: 'orange',
    Pediatria: 'green',
    Ortopedia: 'blue',
    Neurologia: 'purple',
    Ginecologia: 'pink'
  }
  return 'tag-' + (cores[e] || 'gray')
}

function openModal(m = null) {
  medicoEditando.value = m
  form.value = m
    ? { ...m }
    : { nome: '', crm: '', email: '', telefone: '', especialidade: '' }
  modalOpen.value = true
}
function closeModal() {
  modalOpen.value = false
  setTimeout(() => (medicoEditando.value = null), 300)
}
function salvarMedico() {
  if (medicoEditando.value) Object.assign(medicoEditando.value, form.value)
  else
    medicos.value.push({
      id: Date.now(),
      ...form.value,
      ativo: true,
      avatar: `https://randomuser.me/api/portraits/${
        Math.random() > 0.5 ? 'men' : 'women'
      }/${Math.floor(Math.random() * 99)}.jpg`
    })
  closeModal()
}
function confirmarRemocao(m) {
  if (confirm(`Remover ${m.nome}?`))
    medicos.value = medicos.value.filter((x) => x.id !== m.id)
}
const editarMedico = (m) => openModal(m)
</script>

<style scoped>
.medicos-page {
  padding: 1.5rem;
  background: #f8faff;
  min-height: 100vh;
  font-family: 'Segoe UI', sans-serif;
}

/* HEADER */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 2rem;
  flex-wrap: wrap;
  gap: 1rem;
}
.page-title {
  font-size: 2rem;
  font-weight: 900;
  margin: 0;
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
.page-subtitle {
  color: #64748b;
  margin: 0.5rem 0 0;
}

/* BARRA DE BUSCA E FILTRO */
.toolbar {
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  flex-wrap: wrap;
}
.search-wrapper,
.select-wrapper {
  position: relative;
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
  overflow: hidden;
}
.search-wrapper i {
  position: absolute;
  left: 16px;
  top: 50%;
  transform: translateY(-50%);
  color: #94a3b8;
  z-index: 1;
}
.search-wrapper input {
  width: 100%;
  padding: 1rem 1rem 1rem 3rem;
  border: none;
  font-size: 1rem;
}
.select-wrapper select {
  width: 100%;
  padding: 1rem 2.5rem 1rem 1rem;
  border: none;
  font-size: 1rem;
  appearance: none;
  background: transparent;
}
.select-wrapper i {
  position: absolute;
  right: 16px;
  top: 50%;
  transform: translateY(-50%);
  color: #64748b;
  pointer-events: none;
}

/* CARD MOBILE - AGORA 100% IGUAL À FOTO */
.mobile-view {
  display: grid;
  gap: 1.2rem;
}
.medico-card {
  background: white;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
}
.card-top {
  display: flex;
  align-items: center;
  padding: 1.5rem;
  gap: 1rem;
  background: white;
}
.avatar {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  border: 4px solid white;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  flex-shrink: 0;
}
.info h3 {
  margin: 0 0 4px;
  font-size: 1.25rem;
  font-weight: 700;
  color: #1e293b;
}
.info .crm {
  margin: 0;
  color: #64748b;
  font-weight: 600;
}
.status {
  margin-left: auto;
  padding: 6px 16px;
  border-radius: 30px;
  font-size: 0.85rem;
  font-weight: 700;
}
.status.active {
  background: #d1fae5;
  color: #059669;
}
.status:not(.active) {
  background: #fee2e2;
  color: #dc2626;
}

.card-details {
  padding: 0 1.5rem 1rem;
  background: white;
}
.detail-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.7rem 0;
  border-bottom: 1px solid #f1f5f9;
}
.detail-row:last-child {
  border-bottom: none;
}
.label {
  color: #64748b;
  font-weight: 500;
}
.tag {
  padding: 6px 14px;
  border-radius: 30px;
  color: white;
  font-weight: 700;
  font-size: 0.9rem;
}
.tag-red {
  background: #ef4444;
}
.tag-orange {
  background: #f59e0b;
}
.tag-green {
  background: #10b981;
}
.tag-blue {
  background: #3b82f6;
}
.tag-purple {
  background: #8b5cf6;
}
.tag-pink {
  background: #ec4899;
}
.tag-gray {
  background: #64748b;
}
.email {
  color: #1e293b;
  font-weight: 500;
}

.card-actions {
  display: flex;
  gap: 1rem;
  padding: 1rem 1.5rem;
  background: #f8fafc;
}
.card-actions .btn {
  flex: 1;
  padding: 0.9rem;
  border: none;
  border-radius: 12px;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}
.btn.edit {
  background: #e0e7ff;
  color: #6366f1;
}
.btn.delete {
  background: #fee2e2;
  color: #ef4444;
}

/* RESPONSIVO */
@media (min-width: 769px) {
  .mobile-view {
    display: none;
  }
}
@media (max-width: 768px) {
  .desktop-view {
    display: none;
  }
  .page-header {
    flex-direction: column;
    align-items: stretch;
  }
  .btn-add {
    width: 100%;
  }
  .toolbar {
    flex-direction: column;
  }
  .search-wrapper,
  .select-wrapper {
    width: 100%;
  }
}
</style>
