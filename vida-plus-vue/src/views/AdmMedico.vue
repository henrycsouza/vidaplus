<template>
  <div class="medicos-page">
    <!-- HEADER -->
    <div class="page-header">
      <div>
        <h1 class="page-title">
          <i class="fas fa-user-md"></i>
          Gerenciar Médicos
        </h1>
        <p class="page-subtitle">
          Total de {{ medicos.length }} médicos ativos
        </p>
      </div>
      <button @click="openModal" class="btn-add">
        <i class="fas fa-plus"></i>
        Novo Médico
      </button>
    </div>

    <!-- BUSCA + FILTROS -->
    <div class="toolbar">
      <div class="search-box">
        <i class="fas fa-search"></i>
        <input
          type="text"
          v-model="search"
          placeholder="Buscar por nome, CRM ou especialidade..."
        />
      </div>
      <select v-model="filtroEspecialidade" class="filter-select">
        <option value="">Todas as especialidades</option>
        <option v-for="esp in especialidades" :key="esp" :value="esp">
          {{ esp }}
        </option>
      </select>
    </div>

    <!-- TABELA -->
    <div class="table-container">
      <table class="medicos-table">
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
          <tr
            v-for="(medico, i) in medicosFiltrados"
            :key="medico.id"
            class="table-row"
            :style="{ '--delay': i * 0.05 + 's' }"
          >
            <td class="avatar-cell">
              <img :src="medico.avatar" :alt="medico.nome" class="avatar" />
            </td>
            <td class="nome-cell">
              <strong>{{ medico.nome }}</strong>
              <small>{{ medico.email }}</small>
            </td>
            <td>
              <span class="crm">{{ medico.crm }}</span>
            </td>
            <td></td>
            <td>
              <span
                class="tag"
                :class="`tag-${medico.especialidade
                  .toLowerCase()
                  .replace(/\s/g, '-')}`"
              >
                {{ medico.especialidade }}
              </span>
            </td>
            <td>{{ medico.telefone }}</td>
            <td>
              <span class="status" :class="{ active: medico.ativo }">
                {{ medico.ativo ? 'Ativo' : 'Inativo' }}
              </span>
            </td>
            <td class="actions">
              <button @click="editarMedico(medico)" class="btn edit">
                <i class="fas fa-edit"></i>
              </button>
              <button @click="confirmarRemocao(medico)" class="btn delete">
                <i class="fas fa-trash-alt"></i>
              </button>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- EMPTY STATE -->
      <div v-if="medicosFiltrados.length === 0" class="empty-state">
        <i class="fas fa-user-md fa-3x"></i>
        <p>Nenhum médico encontrado</p>
      </div>
    </div>

    <!-- MODAL CADASTRO/EDIÇÃO -->
    <teleport to="body">
      <div v-if="modalOpen" class="modal-overlay" @click="closeModal">
        <div class="modal" @click.stop>
          <button @click="closeModal" class="modal-close">
            <i class="fas fa-times"></i>
          </button>

          <h2>{{ medicoEditando ? 'Editar Médico' : 'Novo Médico' }}</h2>

          <form @submit.prevent="salvarMedico" class="modal-form">
            <div class="form-grid">
              <div class="input-group">
                <label>Nome completo</label>
                <input
                  v-model="form.nome"
                  required
                  placeholder="Dr. João Silva"
                />
              </div>
              <div class="input-group">
                <label>CRM</label>
                <input
                  v-model="form.crm"
                  required
                  placeholder="CRM/SP 123456"
                />
              </div>
            </div>

            <div class="form-grid">
              <div class="input-group">
                <label>E-mail</label>
                <input type="email" v-model="form.email" required />
              </div>
              <div class="input-group">
                <label>Telefone</label>
                <input v-model="form.telefone" placeholder="(11) 98765-4321" />
              </div>
            </div>

            <div class="input-group">
              <label>Especialidade</label>
              <select v-model="form.especialidade" required>
                <option value="">Selecione...</option>
                <option v-for="esp in especialidades" :key="esp">
                  {{ esp }}
                </option>
              </select>
            </div>

            <div class="form-actions">
              <button type="button" @click="closeModal" class="btn-cancel">
                Cancelar
              </button>
              <button type="submit" class="btn-save">
                <i class="fas fa-check"></i>
                {{ medicoEditando ? 'Salvar Alterações' : 'Cadastrar Médico' }}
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

// DADOS MOCKADOS (depois troca por API)
const medicos = ref([
  {
    id: 1,
    nome: 'Dra. Ana Clara Mendes',
    email: 'ana@vidaplus.com',
    crm: 'CRM/SP 987654',
    especialidade: 'Cardiologia',
    telefone: '(11) 99876-5432',
    ativo: true,
    avatar: 'https://randomuser.me/api/portraits/women/44.jpg'
  },
  {
    id: 2,
    nome: 'Dr. Pedro Henrique Lima',
    email: 'pedro@vidaplus.com',
    crm: 'CRM/RJ 123456',
    especialidade: 'Dermatologia',
    telefone: '(21) 98765-4321',
    ativo: true,
    avatar: 'https://randomuser.me/api/portraits/men/32.jpg'
  },
  {
    id: 3,
    nome: 'Dra. Camila Santos',
    email: 'camila@vidaplus.com',
    crm: 'CRM/MG 555666',
    especialidade: 'Pediatria',
    telefone: '(31) 97654-3210',
    ativo: false,
    avatar: 'https://randomuser.me/api/portraits/women/68.jpg'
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

const medicosFiltrados = computed(() => {
  return medicos.value.filter((m) => {
    const matchSearch =
      m.nome.toLowerCase().includes(search.value.toLowerCase()) ||
      m.crm.includes(search.value) ||
      m.especialidade.toLowerCase().includes(search.value.toLowerCase())
    const matchFilter =
      !filtroEspecialidade.value ||
      m.especialidade === filtroEspecialidade.value
    return matchSearch && matchFilter
  })
})

function openModal(medico = null) {
  medicoEditando.value = medico
  if (medico) {
    form.value = { ...medico }
  } else {
    form.value = {
      nome: '',
      crm: '',
      email: '',
      telefone: '',
      especialidade: ''
    }
  }
  modalOpen.value = true
}

function closeModal() {
  modalOpen.value = false
  setTimeout(() => {
    medicoEditando.value = null
    form.value = {
      nome: '',
      crm: '',
      email: '',
      telefone: '',
      especialidade: ''
    }
  }, 300)
}

function salvarMedico() {
  if (medicoEditando.value) {
    Object.assign(medicoEditando.value, form.value)
  } else {
    medicos.value.push({
      id: Date.now(),
      ...form.value,
      ativo: true,
      avatar: `https://randomuser.me/api/portraits/${
        Math.random() > 0.5 ? 'men' : 'women'
      }/${Math.floor(Math.random() * 99)}.jpg`
    })
  }
  closeModal()
}

function confirmarRemocao(medico) {
  if (confirm(`Remover o médico ${medico.nome}?`)) {
    medicos.value = medicos.value.filter((m) => m.id !== medico.id)
  }
}

function editarMedico(medico) {
  openModal(medico)
}
</script>

<style scoped>
.medicos-page {
  padding: 24px;
  animation: fadeIn 0.6s ease;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 28px;
}

.page-title {
  font-size: 28px;
  font-weight: 800;
  color: #1e293b;
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 0;
}

.page-subtitle {
  color: #64748b;
  margin: 4px 0 0;
  font-weight: 500;
}

.btn-add {
  background: linear-gradient(135deg, #0ea5e9, #10b981);
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 14px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  box-shadow: 0 8px 20px rgba(14, 165, 233, 0.3);
  transition: all 0.3s ease;
}

.btn-add:hover {
  transform: translateY(-3px);
  box-shadow: 0 12px 30px rgba(14, 165, 233, 0.4);
}

/* TOOLBAR */
.toolbar {
  display: flex;
  gap: 16px;
  margin-bottom: 24px;
  flex-wrap: wrap;
}

.search-box {
  position: relative;
  flex: 1;
  min-width: 280px;
}

.search-box i {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  color: #94a3b8;
  z-index: 1;
}

.search-box input {
  width: 100%;
  padding: 14px 14px 14px 44px;
  border: 2px solid #e2e8f0;
  border-radius: 14px;
  font-size: 15px;
  transition: all 0.3s ease;
  background: #f8fafc;
}

.search-box input:focus {
  outline: none;
  border-color: #0ea5e9;
  background: white;
  box-shadow: 0 0 0 4px rgba(14, 165, 233, 0.1);
}

.filter-select {
  padding: 14px;
  border: 2px solid #e2e8f0;
  border-radius: 14px;
  background: #f8fafc;
  min-width: 220px;
}

/* TABELA */
.table-container {
  background: white;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  overflow-x: auto;
}

.medicos-table {
  width: 100%;
  border-collapse: collapse;
}

.medicos-table th {
  background: #f8fafc;
  padding: 16px;
  text-align: left;
  font-weight: 600;
  color: #475569;
  font-size: 14px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.table-row {
  opacity: 0;
  transform: translateY(20px);
  animation: slideUp 0.6s ease forwards;
  animation-delay: var(--delay);
  transition: all 0.3s ease;
}

.table-row:hover {
  background: #f0f9ff;
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.08);
}

@keyframes slideUp {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid #e0e7ff;
}

.nome-cell strong {
  display: block;
  font-size: 16px;
  color: #1e293b;
}
.nome-cell small {
  color: #64748b;
  font-size: 13px;
}

.crm {
  font-family: 'Courier New', monospace;
  background: #f1f5f9;
  padding: 4px 10px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
}

.tag {
  padding: 6px 14px;
  border-radius: 30px;
  font-size: 13px;
  font-weight: 600;
  color: white;
}

.tag-cardiologia {
  background: #ef4444;
}
.tag-dermatologia {
  background: #f59e0b;
}
.tag-pediatria {
  background: #10b981;
}
.tag-ortopedia {
  background: #3b82f6;
}

.status {
  padding: 6px 12px;
  border-radius: 30px;
  font-size: 13px;
  font-weight: 600;
}

.status.active {
  background: #dcfce7;
  color: #166534;
}

.status:not(.active) {
  background: #fee2e2;
  color: #991b1b;
}

.actions button {
  width: 40px;
  height: 40px;
  border: none;
  border-radius: 12px;
  margin: 0 4px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn.edit {
  background: #e0e7ff;
  color: #3b82f6;
}

.btn.edit:hover {
  background: #3b82f6;
  color: white;
  transform: scale(1.1);
}

.btn.delete {
  background: #fee2e2;
  color: #ef4444;
}

.btn.delete:hover {
  background: #ef4444;
  color: white;
  transform: scale(1.1);
}

/* MODAL */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  animation: fadeIn 0.4s ease;
}

.modal {
  background: white;
  width: 90%;
  max-width: 600px;
  border-radius: 20px;
  padding: 32px;
  position: relative;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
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

.modal h2 {
  margin: 0 0 24px;
  color: #1e293b;
  font-size: 24px;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 20px;
}

.input-group {
  margin-bottom: 20px;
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
  transition: all 0.3s ease;
}

.input-group input:focus,
.input-group select:focus {
  outline: none;
  border-color: #0ea5e9;
  box-shadow: 0 0 0 4px rgba(14, 165, 233, 0.1);
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 20px;
}

.btn-cancel {
  padding: 12px 24px;
  background: #f1f5f9;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  font-weight: 600;
}

.btn-save {
  padding: 12px 28px;
  background: linear-gradient(135deg, #0ea5e9, #10b981);
  color: white;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 8px;
}

/* RESPONSIVO */
@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  .toolbar {
    flex-direction: column;
  }
  .form-grid {
    grid-template-columns: 1fr;
  }
}
</style>
