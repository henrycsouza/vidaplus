<template>
  <div class="settings-page">
    <!-- Cabeçalho -->
    <header class="page-header">
      <h1>Configurações</h1>
      <p class="subtitle">Gerencie sua conta, segurança e preferências</p>
    </header>

    <!-- Loader Premium -->
    <div v-if="loading" class="loader-container">
      <div class="loader"></div>
    </div>

    <!-- Grid de Configurações -->
    <div v-else class="settings-grid">
      <div
        v-for="item in settings"
        :key="item.id"
        class="setting-card"
        @click="handleClick(item)"
        @keyup.enter="handleClick(item)"
        tabindex="0"
        role="button"
        :aria-label="`Abrir ${item.title}`"
      >
        <div class="card-header-bar"></div>
        <div class="card-content">
          <h3>{{ item.title }}</h3>
          <p>{{ item.description }}</p>
          <button
            class="action-btn"
            :class="{ processing: processing && currentAction === item.id }"
            :disabled="processing"
          >
            <span
              v-if="processing && currentAction === item.id"
              class="btn-loader"
            ></span>
            {{
              processing && currentAction === item.id
                ? 'Processando...'
                : item.buttonText
            }}
          </button>
        </div>
      </div>
    </div>

    <!-- Toast de Feedback -->
    <transition name="toast">
      <div v-if="toast.show" class="toast" :class="toast.type">
        {{ toast.message }}
      </div>
    </transition>

    <!-- Modal de Confirmação -->
    <teleport to="body">
      <div v-if="showConfirm" class="modal-backdrop" @click="cancelAction">
        <div class="modal" @click.stop>
          <h2>Confirmar Ação</h2>
          <p>
            Tem certeza que deseja <strong>{{ confirmItem?.title }}</strong
            >?
          </p>
          <div class="modal-actions">
            <button @click="executeAction(confirmItem)" class="btn confirm">
              Sim, Confirmar
            </button>
            <button @click="cancelAction" class="btn cancel">Cancelar</button>
          </div>
        </div>
      </div>
    </teleport>

    <!-- Modal de Informações -->
    <teleport to="body">
      <div v-if="showInfoModal" class="modal-backdrop" @click="closeInfoModal">
        <div class="modal info" @click.stop>
          <h2>{{ infoModalTitle }}</h2>
          <div class="info-content" v-html="infoModalContent"></div>
          <button @click="closeInfoModal" class="btn confirm">Fechar</button>
        </div>
      </div>
    </teleport>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const loading = ref(true)
const processing = ref(false)
const currentAction = ref(null)
const toast = ref({ show: false, message: '', type: 'success' })

const settings = ref([])
const showConfirm = ref(false)
const confirmItem = ref(null)
const showInfoModal = ref(false)
const infoModalTitle = ref('')
const infoModalContent = ref('')

onMounted(async () => {
  await new Promise((r) => setTimeout(r, 1100))
  settings.value = [
    {
      id: 1,
      title: 'Autenticação em Dois Fatores',
      description: 'Adicione uma camada extra de segurança à sua conta',
      buttonText: 'Ativar 2FA',
      confirm: false
    },
    {
      id: 2,
      title: 'Encerrar Sessões Ativas',
      description: 'Desconecte todos os dispositivos logados',
      buttonText: 'Encerrar Tudo',
      confirm: true
    },
    {
      id: 3,
      title: 'Gerenciar Permissões',
      description: 'Controle de acesso a recursos do sistema',
      buttonText: 'Gerenciar',
      confirm: false
    },
    {
      id: 4,
      title: 'Sobre o VidaPlus',
      description: 'Versão, equipe e informações do sistema',
      buttonText: 'Ver Detalhes',
      confirm: false
    },
    {
      id: 5,
      title: 'Termos de Uso',
      description: 'Leia os termos e condições de uso',
      buttonText: 'Ler Termos',
      confirm: false
    },
    {
      id: 6,
      title: 'Excluir Conta Permanentemente',
      description: 'Ação irreversível • Todos os dados serão apagados',
      buttonText: 'Excluir Conta',
      confirm: true,
      danger: true
    }
  ]
  loading.value = false
})

function handleClick(item) {
  if (processing.value) return

  if (item.id === 4) {
    infoModalTitle.value = 'Sobre o VidaPlus'
    infoModalContent.value = `
      <p><strong>Versão:</strong> 2.1.0</p>
      <p><strong>Desenvolvedor:</strong> VidaPlus Labs</p>
      <p><strong>Lançamento:</strong> Março 2025</p>
      <hr>
      <p>O VidaPlus é a plataforma mais completa de gestão de saúde digital do Brasil.</p>
      <p><em>Você está usando uma versão premium com todas as funcionalidades liberadas.</em></p>
    `
    showInfoModal.value = true
  } else if (item.id === 5) {
    infoModalTitle.value = 'Termos de Uso'
    infoModalContent.value = `
      <p>Ao utilizar o VidaPlus, você concorda com:</p>
      <ul>
        <li>Uso responsável dos dados médicos</li>
        <li>Não compartilhamento de acesso</li>
        <li>Atualização regular de informações</li>
      </ul>
      <p><em>Termos completos disponíveis em vidaplus.com.br/termos</em></p>
    `
    showInfoModal.value = true
  } else if (item.confirm) {
    confirmItem.value = item
    showConfirm.value = true
  } else {
    executeAction(item)
  }
}

async function executeAction(item) {
  if (showConfirm.value) showConfirm.value = false
  processing.value = true
  currentAction.value = item.id

  await new Promise((r) => setTimeout(r, 1600))

  const messages = {
    1: 'Autenticação em dois fatores ativada com sucesso!',
    3: 'Permissões atualizadas.',
    6: 'Conta excluída permanentemente.'
  }

  showToast(
    messages[item.id] || `${item.title} executado com sucesso!`,
    item.id === 6 ? 'error' : 'success'
  )

  processing.value = false
  currentAction.value = null
}

function cancelAction() {
  showConfirm.value = false
  confirmItem.value = null
}

function closeInfoModal() {
  showInfoModal.value = false
}

function showToast(message, type = 'success') {
  toast.value = { show: true, message, type }
  setTimeout(() => (toast.value.show = false), 4000)
}
</script>

<style scoped>
.settings-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #f0f9ff 0%, #e0e7ff 100%);
  padding: 2rem;
  font-family: 'Inter', sans-serif;
}

/* Cabeçalho */
.page-header {
  text-align: center;
  margin-bottom: 3.5rem;
}
.page-header h1 {
  font-size: 3.2rem;
  font-weight: 900;
  margin: 0 0 0.8rem;
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
.subtitle {
  font-size: 1.3rem;
  color: #64748b;
  font-weight: 500;
}

/* Loader */
.loader-container {
  display: flex;
  justify-content: center;
  padding: 6rem 0;
}
.loader {
  width: 80px;
  height: 80px;
  border: 8px solid #e2e8f0;
  border-top-color: #8b5cf6;
  border-radius: 50%;
  animation: spin 1s ease-in-out infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* Grid */
.settings-grid {
  max-width: 1200px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
  gap: 2.5rem;
}

/* Card */
.setting-card {
  background: white;
  border-radius: 28px;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.12);
  transition: all 0.4s ease;
  cursor: pointer;
}
.setting-card:hover {
  transform: translateY(-16px);
  box-shadow: 0 35px 80px rgba(0, 0, 0, 0.22);
}
.card-header-bar {
  height: 8px;
  background: linear-gradient(90deg, #8b5cf6, #ec4899);
}
.card-content {
  padding: 2.2rem;
  text-align: center;
}
.card-content h3 {
  font-size: 1.4rem;
  font-weight: 800;
  color: #1e293b;
  margin: 0 0 0.8rem;
}
.card-content p {
  color: #64748b;
  margin-bottom: 1.8rem;
  line-height: 1.5;
}

/* Botão de Ação */
.action-btn {
  width: 100%;
  padding: 1.1rem;
  border: none;
  border-radius: 16px;
  font-weight: 700;
  font-size: 1.05rem;
  color: white;
  background: linear-gradient(135deg, #10b981, #059669);
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.8rem;
}
.action-btn:hover:not(:disabled) {
  transform: translateY(-4px);
  box-shadow: 0 12px 30px rgba(16, 185, 129, 0.5);
}
.action-btn.processing {
  background: #94a3b8;
  cursor: not-allowed;
}
.btn-loader {
  width: 20px;
  height: 20px;
  border: 3px solid transparent;
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

/* Modais */
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;
  backdrop-filter: blur(8px);
}
.modal {
  background: white;
  border-radius: 28px;
  padding: 2.5rem;
  max-width: 500px;
  width: 90%;
  text-align: center;
  box-shadow: 0 30px 80px rgba(0, 0, 0, 0.3);
  animation: modalIn 0.4s ease;
}
.modal.info {
  max-height: 80vh;
  overflow-y: auto;
}
.modal h2 {
  font-size: 1.8rem;
  font-weight: 800;
  margin-bottom: 1rem;
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
.modal p {
  color: #475569;
  margin: 1rem 0 2rem;
  line-height: 1.6;
}
.info-content {
  text-align: left;
  background: #f8faff;
  padding: 1.5rem;
  border-radius: 16px;
  margin: 1.5rem 0;
  line-height: 1.7;
}
.modal-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin-top: 1.5rem;
}
.btn {
  padding: 1rem 2rem;
  border: none;
  border-radius: 16px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s;
}
.btn.confirm {
  background: linear-gradient(135deg, #10b981, #059669);
  color: white;
}
.btn.cancel {
  background: #e2e8f0;
  color: #475569;
}
.btn:hover {
  transform: translateY(-4px);
}

/* Toast */
.toast {
  position: fixed;
  bottom: 30px;
  left: 50%;
  transform: translateX(-50%);
  padding: 1.2rem 2.5rem;
  border-radius: 18px;
  color: white;
  font-weight: 700;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.4);
  z-index: 10001;
  animation: slideUp 0.6s ease;
}
.toast.success {
  background: linear-gradient(135deg, #10b981, #059669);
}
.toast.error {
  background: linear-gradient(135deg, #ef4444, #dc2626);
}
@keyframes slideUp {
  from {
    transform: translate(-50%, 100px);
    opacity: 0;
  }
  to {
    transform: translateX(-50%);
    opacity: 1;
  }
}
@keyframes modalIn {
  from {
    transform: scale(0.8);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}

/* Responsivo */
@media (max-width: 768px) {
  .settings-grid {
    grid-template-columns: 1fr;
  }
  .page-header h1 {
    font-size: 2.6rem;
  }
}
</style>
