<template>
  <div class="settings-container">
    <h1 class="page-title">⚙️ Configurações do Sistema</h1>

    <!-- Loader -->
    <div
      v-if="loading"
      class="loader"
      role="status"
      aria-live="polite"
      aria-label="Carregando configurações"
    ></div>

    <!-- Grid de Configurações -->
    <div v-else class="settings-grid">
      <div
        v-for="item in settings"
        :key="item.id"
        class="setting-card"
        tabindex="0"
        role="button"
        :aria-label="`Abrir ação: ${item.title}`"
        @keyup.enter="handleClick(item)"
      >
        <div class="card-header">
          <h2>{{ item.title }}</h2>
          <p>{{ item.description }}</p>
        </div>
        <button
          :disabled="processing"
          @click="handleClick(item)"
          class="action-btn"
        >
          <template v-if="!processing || currentAction !== item.id">
            {{ item.buttonText }}
          </template>
          <template v-else>
            <span class="btn-loader" aria-hidden="true"></span>
            Processando...
          </template>
        </button>
      </div>
    </div>

    <!-- Mensagens -->
    <transition name="fade">
      <p
        v-if="successMessage"
        class="success"
        role="alert"
        aria-live="polite"
        tabindex="0"
      >
        ✅ {{ successMessage }}
      </p>
    </transition>
    <transition name="fade">
      <p
        v-if="errorMessage"
        class="error"
        role="alert"
        aria-live="polite"
        tabindex="0"
      >
        ⚠️ {{ errorMessage }}
      </p>
    </transition>

    <!-- Modal de Confirmação -->
    <div
      v-if="showConfirm"
      class="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirmTitle"
    >
      <div class="modal">
        <h2 id="confirmTitle">Confirmar Ação</h2>
        <p>
          Tem certeza que deseja executar
          <strong>{{ confirmItem.title }}</strong
          >?
        </p>
        <div class="modal-actions">
          <button @click="executeAction(confirmItem)" class="modal-btn confirm">
            Sim
          </button>
          <button @click="cancelAction" class="modal-btn cancel">
            Cancelar
          </button>
        </div>
      </div>
    </div>

    <!-- Modal de Informações -->
    <div
      v-if="showInfoModal"
      class="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="infoTitle"
    >
      <div class="modal info-modal">
        <h2 id="infoTitle">{{ infoModalTitle }}</h2>
        <div class="info-content" v-html="infoModalContent"></div>
        <button @click="closeInfoModal" class="modal-btn confirm">
          Fechar
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const loading = ref(true)
const settings = ref([])
const successMessage = ref('')
const errorMessage = ref('')
const processing = ref(false)
const currentAction = ref(null)

const showConfirm = ref(false)
const confirmItem = ref(null)

const showInfoModal = ref(false)
const infoModalTitle = ref('')
const infoModalContent = ref('')

onMounted(async () => {
  await new Promise((r) => setTimeout(r, 1000))
  settings.value = [
    {
      id: 1,
      title: 'Ativar autenticação de dois fatores',
      description: 'Adicione uma camada extra de segurança à sua conta.',
      buttonText: 'Ativar',
      confirm: false
    },
    {
      id: 2,
      title: 'Encerrar sessões ativas',
      description: 'Encerre todas as sessões abertas em outros dispositivos.',
      buttonText: 'Encerrar',
      confirm: true
    },
    {
      id: 3,
      title: 'Gerenciar permissões',
      description: 'Controle quais usuários têm acesso a determinadas funções.',
      buttonText: 'Gerenciar',
      confirm: false
    },
    {
      id: 4,
      title: 'Sobre o sistema',
      description: 'Informações sobre esta aplicação e sua versão.',
      buttonText: 'Ver',
      confirm: false
    },
    {
      id: 5,
      title: 'Termos de uso',
      description: 'Leia as regras e termos de uso do sistema.',
      buttonText: 'Ler',
      confirm: false
    },
    {
      id: 6,
      title: 'Excluir conta',
      description: 'Esta ação é irreversível e apagará todos os seus dados.',
      buttonText: 'Excluir',
      confirm: true
    }
  ]
  loading.value = false
})

function handleClick(item) {
  if (processing.value) return
  clearMessages()

  if (item.id === 4) {
    infoModalTitle.value = 'Sobre o Sistema VidaPlus'
    infoModalContent.value = `
      <strong>Versão:</strong> 1.0.0<br/>
      <strong>Desenvolvedor:</strong> Equipe VidaPlus Labs<br/>
      <strong>Lançamento:</strong> 12/03/2025<br/><br/>
      O VidaPlus é uma plataforma revolucionária que integra agendamento médico, monitoramento e estatísticas em tempo real.<br/><br/>
      <em>Nota: Esta descrição é fictícia.</em>
    `
    showInfoModal.value = true
  } else if (item.id === 5) {
    infoModalTitle.value = 'Termos de Uso do VidaPlus'
    infoModalContent.value = `
      <strong>1. Aceitação dos Termos</strong><br/>
      Ao utilizar o VidaPlus, você concorda automaticamente com os termos.<br/><br/>
      <strong>2. Uso do Sistema</strong><br/>
      O usuário se compromete a não usar o sistema para fins ilegais.<br/><br/>
      <strong>3. Privacidade</strong><br/>
      Seus dados são protegidos com criptografia.<br/><br/>
      <em>Nota: Este conteúdo é fictício.</em>
    `
    showInfoModal.value = true
  } else if (item.confirm) {
    confirmItem.value = item
    showConfirm.value = true
  } else {
    executeAction(item)
  }
}

function cancelAction() {
  showConfirm.value = false
  confirmItem.value = null
}

async function executeAction(item) {
  showConfirm.value = false
  processing.value = true
  currentAction.value = item.id
  clearMessages()

  try {
    await new Promise((r) => setTimeout(r, 1500))
    successMessage.value = `"${item.title}" executado com sucesso!`
  } catch {
    errorMessage.value = `Erro ao executar "${item.title}".`
  } finally {
    processing.value = false
    currentAction.value = null
    setTimeout(clearMessages, 4000)
  }
}

function clearMessages() {
  successMessage.value = ''
  errorMessage.value = ''
}

function closeInfoModal() {
  showInfoModal.value = false
  infoModalTitle.value = ''
  infoModalContent.value = ''
}
</script>

<style scoped>
.settings-container {
  padding: 1rem;
  max-width: 1100px;
  margin: 0 auto;
}

.page-title {
  text-align: center;
  margin-bottom: 2rem;
  font-size: 1.8rem;
  font-weight: 600;
  color: #111827;
}

.loader {
  border: 5px solid #e5e7eb;
  border-top: 5px solid #4f46e5;
  border-radius: 50%;
  width: 45px;
  height: 45px;
  animation: spin 1s linear infinite;
  margin: 2rem auto;
}

@keyframes spin {
  100% {
    transform: rotate(360deg);
  }
}

.settings-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
  gap: 1.2rem;
}

.setting-card {
  background: white;
  padding: 1.5rem;
  border-radius: 14px;
  box-shadow: 0 3px 12px rgba(0, 0, 0, 0.06);
  transition: transform 0.2s, box-shadow 0.2s;
}
.setting-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.1);
}
.card-header h2 {
  margin-bottom: 0.4rem;
  font-size: 1.2rem;
  color: #111827;
}
.card-header p {
  font-size: 0.9rem;
  color: #6b7280;
}

.action-btn {
  margin-top: 1rem;
  background: #4f46e5;
  color: white;
  border: none;
  padding: 0.7rem 1.2rem;
  border-radius: 8px;
  cursor: pointer;
  width: 100%;
  font-weight: 500;
  transition: background 0.3s;
}
.action-btn:disabled {
  background: #9ca3af;
  cursor: not-allowed;
}
.action-btn:hover:not(:disabled) {
  background: #4338ca;
}

.btn-loader {
  border: 3px solid white;
  border-top: 3px solid transparent;
  border-radius: 50%;
  width: 18px;
  height: 18px;
  display: inline-block;
  animation: spin 0.8s linear infinite;
}

.success,
.error {
  text-align: center;
  margin-top: 1.5rem;
  font-weight: 500;
}
.success {
  color: #16a34a;
}
.error {
  color: #dc2626;
}

.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
}
.modal {
  background: white;
  padding: 1.8rem;
  border-radius: 12px;
  max-width: 450px;
  width: 92%;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.15);
  text-align: center;
}
.modal h2 {
  margin-bottom: 0.8rem;
  font-size: 1.3rem;
  font-weight: 600;
}
.modal p {
  font-size: 0.95rem;
  color: #374151;
}
.modal-actions {
  margin-top: 1.5rem;
  display: flex;
  gap: 1rem;
  justify-content: center;
}
.modal-btn {
  padding: 0.6rem 1.4rem;
  border-radius: 8px;
  border: none;
  cursor: pointer;
  font-weight: 600;
  transition: background 0.3s;
}
.modal-btn.confirm {
  background-color: #4f46e5;
  color: white;
}
.modal-btn.confirm:hover {
  background-color: #4338ca;
}
.modal-btn.cancel {
  background-color: #e5e7eb;
  color: #374151;
}
.modal-btn.cancel:hover {
  background-color: #d1d5db;
}

.info-modal {
  max-height: 70vh;
  overflow-y: auto;
  text-align: left;
}
.info-content {
  margin-top: 1rem;
  line-height: 1.6;
  color: #374151;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.4s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
