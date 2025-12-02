<template>
  <div class="pacientes-page">
    <header class="page-header">
      <h1>Pacientes</h1>

      <!-- Busca totalmente responsiva -->
      <div class="search-container">
        <div class="search-box">
          <i class="fas fa-search search-icon"></i>
          <input
            type="text"
            v-model="searchQuery"
            placeholder="Buscar paciente por nome ou CPF..."
            @keydown.enter.prevent
          />
        </div>
      </div>
    </header>

    <!-- Loader -->
    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
      <p>Carregando pacientes...</p>
    </div>

    <!-- Lista de Pacientes -->
    <div v-else class="pacientes-grid">
      <div
        v-for="paciente in filteredPacientes"
        :key="paciente.id"
        class="paciente-card"
        @click="openModal(paciente)"
      >
        <div class="card-header">
          <div
            class="avatar"
            :style="{ backgroundImage: `url(${paciente.avatar})` }"
          ></div>
          <div class="info">
            <h3>{{ paciente.nome }}</h3>
            <p>{{ paciente.idade }} anos • {{ paciente.cpf }}</p>
          </div>
          <span :class="['status-badge', paciente.status.toLowerCase()]">
            {{ paciente.status }}
          </span>
        </div>

        <div class="card-body">
          <p>
            <strong>Próxima consulta:</strong> {{ paciente.proximaConsulta }}
          </p>
        </div>

        <div class="card-footer">
          <button @click.stop="openModal(paciente)" class="btn-small primary">
            Ver detalhes
          </button>
        </div>
      </div>

      <div v-if="filteredPacientes.length === 0" class="empty-state">
        Nenhum paciente encontrado
      </div>
    </div>

    <!-- Modal (igual ao anterior) -->
    <teleport to="body">
      <div v-if="modalOpen" class="modal-overlay" @click="closeModal">
        <div class="modal-content" @click.stop tabindex="0" ref="modalRef">
          <button @click="closeModal" class="modal-close">×</button>

          <div class="modal-header-gradient">
            <div
              class="avatar-large"
              :style="{ backgroundImage: `url(${selectedPaciente.avatar})` }"
            ></div>
            <div>
              <h2>{{ selectedPaciente.nome }}</h2>
              <p>
                {{ selectedPaciente.idade }} anos • {{ selectedPaciente.cpf }}
              </p>
            </div>
          </div>

          <div class="modal-body">
            <div class="info-grid">
              <div>
                <strong>Status:</strong>
                <span
                  :class="[
                    'status-inline',
                    selectedPaciente.status.toLowerCase()
                  ]"
                  >{{ selectedPaciente.status }}</span
                >
              </div>
              <div>
                <strong>Próxima consulta:</strong>
                {{ selectedPaciente.proximaConsulta }}
              </div>
            </div>

            <h3>Histórico de Consultas</h3>
            <ul class="history-list">
              <li v-for="(item, i) in selectedPaciente.history" :key="i">
                {{ item }}
              </li>
              <li v-if="!selectedPaciente.history?.length" class="text-muted">
                Nenhuma consulta registrada
              </li>
            </ul>

            <div class="modal-actions">
              <button class="btn-outline" @click="closeModal">Fechar</button>
              <button
                class="btn-primary-gradient"
                @click="enviarMensagem(selectedPaciente)"
              >
                Enviar Mensagem
              </button>
            </div>
          </div>
        </div>
      </div>
    </teleport>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'

const loading = ref(true)
const searchQuery = ref('')
const modalOpen = ref(false)
const selectedPaciente = ref({})
const modalRef = ref(null)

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
        avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
        history: [
          '10/07/2025 - Retorno hipertensão',
          '15/07/2025 - Exames de rotina'
        ]
      },
      {
        id: 2,
        nome: 'Carlos Lima',
        idade: 45,
        cpf: '987.654.321-00',
        proximaConsulta: '22/08/2025',
        status: 'Inativo',
        avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
        history: ['01/06/2025 - Consulta inicial']
      },
      {
        id: 3,
        nome: 'Fernanda Rocha',
        idade: 29,
        cpf: '111.222.333-44',
        proximaConsulta: '25/08/2025',
        status: 'Ativo',
        avatar: 'https://randomuser.me/api/portraits/women/68.jpg',
        history: ['05/07/2025 - Check-up anual', '12/07/2025 - Resultados']
      },
      {
        id: 4,
        nome: 'João Pedro Silva',
        idade: 38,
        cpf: '555.444.333-22',
        proximaConsulta: '28/08/2025',
        status: 'Ativo',
        avatar: 'https://randomuser.me/api/portraits/men/45.jpg',
        history: ['18/06/2025 - Dor torácica']
      },
      {
        id: 5,
        nome: 'Mariana Costa',
        idade: 27,
        cpf: '999.888.777-66',
        proximaConsulta: '30/08/2025',
        status: 'Ativo',
        avatar: 'https://randomuser.me/api/portraits/women/22.jpg',
        history: ['20/07/2025 - Pré-natal']
      }
    ]
    loading.value = false
  }, 900)
})

const filteredPacientes = computed(() => {
  const q = searchQuery.value.toLowerCase().trim()
  if (!q) return pacientes.value
  return pacientes.value.filter(
    (p) =>
      p.nome.toLowerCase().includes(q) || p.cpf.includes(q.replace(/\D/g, ''))
  )
})

function openModal(paciente) {
  selectedPaciente.value = paciente
  modalOpen.value = true
  nextTick(() => modalRef.value?.focus())
}

function closeModal() {
  modalOpen.value = false
}

function enviarMensagem(paciente) {
  alert(`Enviando mensagem para ${paciente.nome}...`)
}
</script>

<style scoped>
.pacientes-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #f0f9ff 0%, #e0e7ff 100%);
  padding: 2rem;
  font-family: 'Inter', sans-serif;
  color: #1e293b;
}
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2.5rem;
  flex-wrap: wrap;
  gap: 1.5rem;
}
.page-header h1 {
  font-size: 2.6rem;
  font-weight: 900;
  margin: 0;
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
.search-container {
  flex: 1;
  max-width: 500px;
  width: 100%;
}
.search-box {
  position: relative;
  display: flex;
  align-items: center;
}
.search-box input {
  width: 100%;
  padding: 1rem 1.2rem 1rem 3.2rem;
  border-radius: 16px;
  border: 2px solid #e2e8f0;
  background: white;
  font-size: 1rem;
  transition: all 0.3s;
}
.search-box input:focus {
  outline: none;
  border-color: #8b5cf6;
  box-shadow: 0 0 0 4px rgba(139, 92, 246, 0.2);
}
.search-icon {
  position: absolute;
  left: 1rem;
  color: #94a3b8;
  font-size: 1.3rem;
  pointer-events: none;
}
.loading-state {
  text-align: center;
  padding: 6rem 0;
}
.spinner {
  width: 80px;
  height: 80px;
  border: 6px solid #e0e7ff;
  border-top: 6px solid #8b5cf6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1.5rem;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
.pacientes-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
  gap: 1.8rem;
}
.paciente-card {
  background: white;
  border-radius: 24px;
  padding: 1.8rem;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.08);
  transition: all 0.4s;
  cursor: pointer;
  position: relative;
  overflow: hidden;
}
.paciente-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 6px;
  background: linear-gradient(90deg, #8b5cf6, #ec4899);
}
.paciente-card:hover {
  transform: translateY(-12px);
  box-shadow: 0 25px 60px rgba(0, 0, 0, 0.15);
}
.card-header {
  display: flex;
  align-items: center;
  gap: 1.2rem;
  margin-bottom: 1rem;
}
.avatar {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background-size: cover;
  background-position: center;
  border: 4px solid #e0e7ff;
  flex-shrink: 0;
}
.card-header .info h3 {
  margin: 0;
  font-size: 1.35rem;
  font-weight: 700;
  color: #1e293b;
}
.card-header .info p {
  margin: 0.4rem 0 0;
  color: #64748b;
  font-size: 0.95rem;
}
.status-badge {
  margin-left: auto;
  padding: 6px 14px;
  border-radius: 30px;
  font-weight: 700;
  font-size: 0.85rem;
}
.status-badge.ativo {
  background: #dcfce7;
  color: #15803d;
}
.status-badge.inativo {
  background: #fee2e2;
  color: #b91c1c;
}
.card-body p {
  margin: 0.8rem 0;
  color: #475569;
}
.card-footer {
  margin-top: 1.2rem;
  text-align: right;
}
.btn-small.primary {
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  color: white;
  border: none;
  padding: 0.7rem 1.4rem;
  border-radius: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
}
.btn-small.primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(139, 92, 246, 0.3);
}
.empty-state {
  grid-column: 1/-1;
  text-align: center;
  padding: 4rem;
  color: #94a3b8;
  font-size: 1.2rem;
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
  max-width: 620px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 30px 100px rgba(0, 0, 0, 0.3);
  position: relative;
  animation: modalPop 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  outline: none;
}
@keyframes modalPop {
  from {
    transform: scale(0.85);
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
  font-size: 24px;
  cursor: pointer;
  z-index: 10;
}
.modal-header-gradient {
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  color: white;
  padding: 40px 40px 30px;
  border-radius: 24px 24px 0 0;
  margin: -32px -32px 32px;
  display: flex;
  align-items: center;
  gap: 24px;
}
.avatar-large {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background-size: cover;
  background-position: center;
  border: 6px solid white;
  flex-shrink: 0;
}
.modal-header-gradient h2 {
  margin: 0;
  font-size: 28px;
  font-weight: 800;
}
.modal-header-gradient p {
  margin: 8px 0 0;
  opacity: 0.9;
  font-size: 1.1rem;
}
.modal-body {
  padding: 0 40px 40px;
}
.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 24px;
  font-size: 1.05rem;
}
.status-inline.ativo,
.status-inline.inativo {
  padding: 4px 12px;
  border-radius: 20px;
  font-weight: 700;
  font-size: 0.9rem;
}
.status-inline.ativo {
  background: #dcfce7;
  color: #15803d;
}
.status-inline.inativo {
  background: #fee2e2;
  color: #b91c1c;
}
.modal-body h3 {
  margin: 24px 0 12px;
  color: #1e293b;
  font-size: 1.3rem;
}
.history-list {
  list-style: none;
  padding: 0;
  margin: 0;
}
.history-list li {
  padding: 10px 0;
  border-bottom: 1px solid #f1f5f9;
  color: #475569;
}
.history-list li:last-child {
  border-bottom: none;
}
.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 32px;
}
.btn-outline {
  background: transparent;
  color: #64748b;
  border: 2px solid #e2e8f0;
  padding: 0.8rem 1.6rem;
  border-radius: 12px;
  font-weight: 600;
  cursor: pointer;
}
.btn-primary-gradient {
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  color: white;
  border: none;
  padding: 0.8rem 1.8rem;
  border-radius: 12px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 10px 30px rgba(139, 92, 246, 0.3);
}
.btn-primary-gradient:hover {
  transform: translateY(-3px);
  box-shadow: 0 15px 35px rgba(139, 92, 246, 0.4);
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: stretch;
  }
  .search-container {
    max-width: none;
  }
  .pacientes-grid {
    grid-template-columns: 1fr;
  }
  .modal-header-gradient {
    flex-direction: column;
    text-align: center;
    padding: 32px 24px;
    gap: 16px;
  }
  .info-grid {
    grid-template-columns: 1fr;
  }
}
</style>
