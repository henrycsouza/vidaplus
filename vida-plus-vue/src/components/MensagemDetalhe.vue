<template>
  <div class="message-detail-container">
    <h1 class="page-title">Detalhes da Mensagem</h1>

    <!-- Botão voltar -->
    <button
      class="back-btn"
      @click="$router.back()"
      aria-label="Voltar para a lista"
    >
      ← Voltar
    </button>

    <!-- Loader -->
    <div v-if="loading" class="loader"></div>

    <!-- Conteúdo / Erro -->
    <transition name="fade">
      <template v-if="!loading">
        <div v-if="message" class="message-card">
          <h2 class="message-title">{{ message.title }}</h2>
          <p class="message-date">{{ message.date }}</p>
          <p class="message-content">{{ message.content }}</p>

          <!-- Exame aleatório -->
          <div v-if="examImage" class="exam-section">
            <h3 class="exam-title">Exame</h3>
            <img
              :src="examImage"
              :alt="`Imagem ilustrativa do exame relacionado à mensagem: ${message.title}`"
              class="exam-image"
            />
          </div>
        </div>

        <p v-else class="error">{{ errorMessage }}</p>
      </template>
    </transition>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const loading = ref(true)
const message = ref(null)
const errorMessage = ref('')
const examImage = ref(null)

// Imagens reais de exames (livres para uso)
const examImages = ['../../public/exame.jpg']

// Carrega detalhes da mensagem
onMounted(async () => {
  try {
    await new Promise((resolve) => setTimeout(resolve, 1200)) // Simula requisição
    const id = parseInt(route.params.id)

    // Simulação de dados
    const fakeMessages = [
      {
        id: 1,
        title: 'Resultado de exame disponível',
        date: '10/08/2025',
        content: 'O resultado do seu exame está pronto. Veja abaixo.'
      },
      {
        id: 2,
        title: 'Consulta confirmada',
        date: '09/08/2025',
        content: 'Sua consulta está confirmada para 15/08 com Dr. João.'
      }
    ]

    message.value = fakeMessages.find((m) => m.id === id) || null

    if (!message.value) {
      errorMessage.value = 'Mensagem não encontrada.'
      return
    }

    // Seleciona exame aleatório apenas para mensagens de exame
    if (message.value.title.toLowerCase().includes('exame')) {
      examImage.value =
        examImages[Math.floor(Math.random() * examImages.length)]
    }
  } catch {
    errorMessage.value = 'Erro ao carregar mensagem.'
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.message-detail-container {
  padding: 1rem;
  max-width: 800px;
  margin: auto;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  color: #1f2937;
}

.page-title {
  text-align: center;
  margin-bottom: 1rem;
  font-weight: 700;
  font-size: 1.8rem;
}

.back-btn {
  display: inline-block;
  margin-bottom: 1rem;
  padding: 0.4rem 0.8rem;
  background: transparent;
  border: 1px solid #4f46e5;
  color: #4f46e5;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.9rem;
  transition: all 0.2s ease;
}
.back-btn:hover {
  background: #4f46e5;
  color: white;
}

.loader {
  border: 5px solid #ddd;
  border-top: 5px solid #4f46e5;
  border-radius: 50%;
  width: 48px;
  height: 48px;
  animation: spin 1s linear infinite;
  margin: 3rem auto;
}
@keyframes spin {
  100% {
    transform: rotate(360deg);
  }
}

.message-card {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 6px 14px rgba(0, 0, 0, 0.1);
  animation: slideUp 0.3s ease;
}
@keyframes slideUp {
  from {
    transform: translateY(10px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.message-title {
  margin-bottom: 0.3rem;
  font-weight: 700;
  font-size: 1.3rem;
}

.message-date {
  color: #6b7280;
  font-size: 0.85rem;
}

.message-content {
  margin-top: 1rem;
  line-height: 1.5;
}

.exam-section {
  margin-top: 2rem;
}

.exam-title {
  margin-bottom: 0.5rem;
  font-weight: 600;
  color: #4f46e5;
}

.exam-image {
  max-width: 100%;
  border-radius: 8px;
  margin-top: 0.5rem;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.15);
  transition: transform 0.3s ease;
}
.exam-image:hover {
  transform: scale(1.02);
}

.error {
  color: #dc2626;
  text-align: center;
  margin-top: 1rem;
  font-weight: 600;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Responsivo */
@media (max-width: 600px) {
  .message-card {
    padding: 1rem;
  }
}
</style>
