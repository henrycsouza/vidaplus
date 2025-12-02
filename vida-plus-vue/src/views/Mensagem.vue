<template>
  <div class="mensagens-page">
    <header class="page-header">
      <h1>Minhas Mensagens</h1>
      <p class="subtitle">Fique por dentro das novidades do seu tratamento</p>
    </header>

    <!-- Loader Premium -->
    <div v-if="loading" class="loader-container">
      <div class="loader"></div>
    </div>

    <!-- Lista de Mensagens -->
    <div v-else class="messages-grid">
      <div
        v-for="msg in messages"
        :key="msg.id"
        class="message-card"
        :class="{ unread: !msg.read }"
        @click="openMessage(msg)"
      >
        <div class="card-header-bar"></div>

        <div class="message-content">
          <div class="message-icon">
            <i class="fas fa-envelope"></i>
          </div>

          <div class="message-info">
            <h3>{{ msg.title }}</h3>
            <p class="preview">{{ msg.preview }}</p>
            <span class="date">{{ formatDate(msg.date) }}</span>
          </div>

          <div class="message-arrow">
            <i class="fas fa-chevron-right"></i>
          </div>
        </div>

        <!-- Badge de não lida -->
        <div v-if="!msg.read" class="unread-badge"></div>
      </div>

      <!-- Estado vazio -->
      <div v-if="messages.length === 0" class="empty-state">
        <div class="empty-icon">Envelope</div>
        <p>Nenhuma mensagem no momento.</p>
        <small>Tudo em dia!</small>
      </div>
    </div>

    <!-- Toast (opcional, se quiser feedback) -->
    <transition name="toast">
      <div v-if="toast.show" class="toast success">
        Mensagem aberta com sucesso
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const loading = ref(true)
const messages = ref([])
const toast = ref({ show: false })

async function fetchMessages() {
  await new Promise((r) => setTimeout(r, 1200))

  messages.value = [
    {
      id: 1,
      title: 'Resultado de exame disponível',
      preview: 'Seu hemograma completo já está liberado para visualização.',
      date: '2025-08-18T14:30:00',
      read: false
    },
    {
      id: 2,
      title: 'Consulta confirmada com Dr. João Silva',
      preview: 'Dia 22/08 às 10h — Presencial na Clínica VidaPlus.',
      date: '2025-08-17T09:15:00',
      read: true
    },
    {
      id: 3,
      title: 'Lembrete: Tomar Losartana 50mg',
      preview: 'Não esqueça sua medicação diária às 08h da manhã.',
      date: '2025-08-19T08:00:00',
      read: false
    }
  ]

  loading.value = false
}

function openMessage(msg) {
  msg.read = true
  toast.value.show = true
  setTimeout(() => (toast.value.show = false), 2500)
  router.push(`/mensagens/${msg.id}`)
}

function formatDate(iso) {
  const date = new Date(iso)
  const now = new Date()
  const diff = now - date
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))

  if (days === 0) return 'Hoje'
  if (days === 1) return 'Ontem'
  if (days < 7) return `Há ${days} dias`
  return date.toLocaleDateString('pt-BR')
}

onMounted(fetchMessages)
</script>

<style scoped>
.mensagens-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #f0f9ff 0%, #e0e7ff 100%);
  padding: 2rem;
  font-family: 'Inter', sans-serif;
}

.page-header {
  text-align: center;
  margin-bottom: 3rem;
}

.page-header h1 {
  font-size: 2.8rem;
  font-weight: 900;
  margin: 0 0 0.5rem;
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.subtitle {
  color: #64748b;
  font-size: 1.2rem;
  font-weight: 500;
}

/* Loader */
.loader-container {
  display: flex;
  justify-content: center;
  padding: 5rem 0;
}
.loader {
  width: 70px;
  height: 70px;
  border: 6px solid #e2e8f0;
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
.messages-grid {
  max-width: 1000px;
  margin: 0 auto;
  display: grid;
  gap: 2rem;
}

/* Card de Mensagem */
.message-card {
  background: white;
  border-radius: 24px;
  overflow: hidden;
  box-shadow: 0 15px 50px rgba(0, 0, 0, 0.1);
  transition: all 0.4s ease;
  position: relative;
  cursor: pointer;
}

.message-card:hover {
  transform: translateY(-12px);
  box-shadow: 0 25px 70px rgba(0, 0, 0, 0.18);
}

.card-header-bar {
  height: 6px;
  background: linear-gradient(90deg, #8b5cf6, #ec4899);
  transition: all 0.4s;
}

.message-card.unread .card-header-bar {
  background: linear-gradient(90deg, #f59e0b, #f97316);
}

.message-content {
  padding: 2rem;
  display: flex;
  align-items: center;
  gap: 1.5rem;
  position: relative;
}

.message-icon {
  width: 64px;
  height: 64px;
  border-radius: 18px;
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.8rem;
  flex-shrink: 0;
  transition: all 0.4s;
}

.message-card:hover .message-icon {
  transform: scale(1.1) rotate(5deg);
  background: linear-gradient(135deg, #ec4899, #8b5cf6);
}

.message-info h3 {
  margin: 0 0 0.6rem;
  font-size: 1.35rem;
  font-weight: 800;
  color: #1e293b;
}

.preview {
  color: #64748b;
  font-size: 1rem;
  line-height: 1.5;
  margin: 0 0 0.5rem;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.date {
  color: #94a3b8;
  font-size: 0.9rem;
  font-weight: 500;
}

.message-arrow {
  margin-left: auto;
  font-size: 1.4rem;
  color: #cbd5e1;
  transition: all 0.3s;
}

.message-card:hover .message-arrow {
  color: #8b5cf6;
  transform: translateX(8px);
}

/* Badge de não lida */
.unread-badge {
  position: absolute;
  top: 20px;
  right: 20px;
  width: 12px;
  height: 12px;
  background: #f97316;
  border-radius: 50%;
  box-shadow: 0 0 0 4px rgba(249, 115, 22, 0.2);
}

/* Estado vazio */
.empty-state {
  text-align: center;
  padding: 6rem 2rem;
  color: #94a3b8;
}

.empty-icon {
  font-size: 5rem;
  margin-bottom: 1.5rem;
  opacity: 0.6;
}

.empty-state small {
  display: block;
  margin-top: 0.5rem;
  font-size: 1.1rem;
  color: #64748b;
}

/* Toast */
.toast {
  position: fixed;
  bottom: 30px;
  left: 50%;
  transform: translateX(-50%);
  background: linear-gradient(135deg, #10b981, #059669);
  color: white;
  padding: 1rem 2rem;
  border-radius: 16px;
  font-weight: 600;
  box-shadow: 0 15px 40px rgba(16, 185, 129, 0.4);
  z-index: 10000;
  animation: slideUp 0.6s ease;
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

/* Responsivo */
@media (max-width: 768px) {
  .message-content {
    flex-direction: column;
    text-align: center;
    gap: 1.5rem;
  }
  .message-arrow {
    display: none;
  }
  .message-icon {
    width: 80px;
    height: 80px;
    font-size: 2.2rem;
  }
}
</style>
