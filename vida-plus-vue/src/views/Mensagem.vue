<template>
  <div class="messages-container">
    <h1 class="page-title">📩 Minhas Mensagens</h1>

    <div v-if="loading" class="loader"></div>

    <div v-else>
      <div
        v-for="msg in messages"
        :key="msg.id"
        class="message-card"
        role="button"
        tabindex="0"
        :aria-label="`Abrir mensagem: ${msg.title}`"
        @click="openMessage(msg)"
        @keyup.enter="openMessage(msg)"
        :aria-disabled="loading"
      >
        <div class="message-header">
          <h2 class="message-title">{{ msg.title }}</h2>
          <span class="message-date">{{ msg.date }}</span>
        </div>
        <p class="message-preview">{{ msg.preview }}</p>
      </div>

      <p v-if="messages.length === 0" class="empty">
        Nenhuma mensagem encontrada.
      </p>
    </div>

    <p v-if="errorMessage" class="error">{{ errorMessage }}</p>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const loading = ref(false)
const messages = ref([])
const errorMessage = ref('')
const router = useRouter()

async function fetchMessages() {
  loading.value = true
  errorMessage.value = ''
  try {
    await new Promise((r) => setTimeout(r, 1200)) // simula delay
    messages.value = [
      {
        id: 1,
        title: 'Resultado de exame disponível',
        date: '10/08/2025',
        preview: 'Seu exame de sangue está disponível para visualização.'
      },
      {
        id: 2,
        title: 'Consulta confirmada',
        date: '09/08/2025',
        preview: 'Sua consulta com Dr. João está marcada para 15/08.'
      }
    ]
  } catch {
    errorMessage.value = 'Erro ao carregar mensagens.'
  } finally {
    loading.value = false
  }
}

function openMessage(msg) {
  if (!msg?.id) {
    errorMessage.value = 'Mensagem inválida.'
    return
  }
  router.push(`/mensagens/${msg.id}`)
}

onMounted(() => {
  fetchMessages()
})
</script>

<style scoped>
.messages-container {
  max-width: 700px;
  margin: 2rem auto;
  padding: 1rem;
}

.page-title {
  text-align: center;
  margin-bottom: 2rem;
  font-size: 1.8rem;
  font-weight: bold;
  color: #1f2937;
}

.loader {
  border: 5px solid #e5e7eb;
  border-top: 5px solid #4f46e5;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  animation: spin 1s linear infinite;
  margin: 3rem auto;
}

@keyframes spin {
  100% {
    transform: rotate(360deg);
  }
}

.message-card {
  background: #ffffff;
  padding: 1.25rem;
  margin-bottom: 1.2rem;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  cursor: pointer;
  transition: all 0.25s ease-in-out;
  outline-offset: 3px;
}

.message-card:hover:not([aria-disabled='true']) {
  transform: translateY(-3px);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.08);
  background: #f9fafb;
}

.message-card:focus-visible {
  outline: 2px solid #4f46e5;
}

.message-header {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 0.6rem;
}

.message-title {
  font-size: 1rem;
  font-weight: 600;
  color: #111827;
  margin: 0;
}

.message-date {
  font-size: 0.85rem;
  color: #6b7280;
}

.message-preview {
  color: #374151;
  font-size: 0.95rem;
  line-height: 1.4;
}

.empty {
  text-align: center;
  color: #6b7280;
  margin-top: 2rem;
  font-size: 1rem;
}

.error {
  color: #dc2626;
  text-align: center;
  margin-top: 1.5rem;
  font-weight: 500;
}
</style>
