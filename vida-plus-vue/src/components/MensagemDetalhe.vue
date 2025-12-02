<template>
  <div class="mensagem-detalhe-page">
    <header class="page-header">
      <button @click="$router.back()" class="btn-back">← Voltar</button>
      <h1>Detalhes da Mensagem</h1>
      <p class="subtitle">Leia com atenção as informações do seu médico</p>
    </header>

    <!-- Loader Premium -->
    <div v-if="loading" class="loader-container">
      <div class="loader"></div>
    </div>

    <!-- Conteúdo -->
    <div v-else class="content-containeragens-grid">
      <div v-if="message" class="message-detail-card">
        <div class="card-header-bar"></div>

        <div class="message-header">
          <div class="icon-wrapper">
            <i class="fas fa-envelope-open-text"></i>
          </div>
          <div class="message-meta">
            <h2>{{ message.title }}</h2>
            <span class="date">{{ formatDate(message.date) }}</span>
          </div>
        </div>

        <div class="message-body">
          <p>{{ message.content }}</p>
        </div>

        <!-- Exame (se houver) -->
        <div v-if="examImage" class="exam-section">
          <h3>Exame Anexado</h3>
          <div class="exam-image-wrapper">
            <img
              :src="exame.jpg"
              alt="Exame anexado à mensagem"
              class="exam-image"
            />
          </div>
          <p class="exam-note">Toque na imagem para ampliar</p>
        </div>

        <!-- Botão de ação (opcional futuro) -->
        <div class="message-actions">
          <button class="btn-outline">Baixar Exame</button>
          <button class="btn-primary">Responder Médico</button>
        </div>
      </div>

      <!-- Mensagem não encontrada -->
      <div v-else class="empty-state">
        <div class="empty-icon">Envelope</div>
        <h3>Mensagem não encontrada</h3>
        <p>Pode ter sido excluída ou o link está incorreto.</p>
      </div>
    </div>

    <!-- Toast (opcional) -->
    <transition name="toast">
      <div v-if="toast.show" class="toast success">
        Mensagem lida com sucesso
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const loading = ref(true)
const message = ref(null)
const examImage = ref(null)
const toast = ref({ show: false })

// Simulação de dados
const fakeMessages = [
  {
    id: 1,
    title: 'Resultado do Hemograma Liberado',
    date: '2025-08-18T14:30:00',
    content: `Olá! Seu exame de sangue (hemograma completo) foi liberado hoje.\n\nTodos os valores estão dentro da normalidade, exceto o colesterol total que está levemente elevado (212 mg/dL).\n\nRecomendo manter a dieta com redução de gorduras e realizar novo exame em 3 meses.\n\nQualquer dúvida, estou à disposição!`
  },
  {
    id: 2,
    title: 'Consulta Confirmada com Dr. João Silva',
    date: '2025-08-17T10:20:00',
    content:
      'Sua consulta presencial foi confirmada!\n\nData: 22 de agosto de 2025\nHorário: 10h00\nLocal: Clínica VidaPlus - Unidade Centro\n\nChegue com 10 minutos de antecedência e traga seus exames recentes.\n\nAté lá!'
  }
]

onMounted(async () => {
  await new Promise((r) => setTimeout(r, 1300))

  const id = parseInt(route.params.id)
  message.value = fakeMessages.find((m) => m.id === id) || null

  // Simula anexo de exame apenas na mensagem de resultado
  if (
    message.value &&
    message.value.title.toLowerCase().includes('resultado')
  ) {
    examImage.value =
      'https://images.unsplash.com/photo-1581595220364-9f5f13d0f5c1?w=800&q=80'
  }

  // Marca como lida (efeito visual)
  if (message.value) {
    toast.value.show = true
    setTimeout(() => (toast.value.show = false), 3000)
  }

  loading.value = false
})

function formatDate(iso) {
  const date = new Date(iso)
  return date.toLocaleString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}
</script>

<style scoped>
.mensagem-detalhe-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #f0f9ff 0%, #e0e7ff 100%);
  padding: 2rem;
  font-family: 'Inter', sans-serif;
}

.page-header {
  text-align: center;
  margin-bottom: 3rem;
  position: relative;
}

.btn-back {
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  background: white;
  border: 2px solid #e2e8f0;
  color: #64748b;
  padding: 0.8rem 1.6rem;
  border-radius: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
}

.btn-back:hover {
  background: #8b5cf6;
  color: white;
  border-color: #8b5cf6;
  transform: translateY(-50%) translateX(-4px);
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
  padding: 6rem 0;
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

/* Card Principal */
.message-detail-card {
  max-width: 900px;
  margin: 0 auto;
  background: white;
  border-radius: 24px;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.12);
  animation: cardRise 0.7s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

@keyframes cardRise {
  from {
    opacity: 0;
    transform: translateY(40px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.card-header-bar {
  height: 8px;
  background: linear-gradient(90deg, #8b5cf6, #ec4899);
}

.message-header {
  padding: 2.5rem 2rem 1.5rem;
  display: flex;
  align-items: center;
  gap: 1.5rem;
  background: linear-gradient(to bottom, #f8faff 0%, white 100%);
}

.icon-wrapper {
  width: 80px;
  height: 80px;
  border-radius: 20px;
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2.2rem;
  flex-shrink: 0;
}

.message-meta h2 {
  margin: 0 0 0.5rem;
  font-size: 1.8rem;
  font-weight: 800;
  color: #1e293b;
}

.message-meta .date {
  color: #94a3b8;
  font-size: 1rem;
  font-weight: 500;
}

.message-body {
  padding: 0 2rem 2rem;
  font-size: 1.1rem;
  line-height: 1.8;
  color: #475569;
  white-space: pre-line;
}

/* Seção de Exame */
.exam-section {
  margin: 2.5rem 2rem 1rem;
  padding: 2rem;
  background: #f8fafc;
  border-radius: 18px;
  border: 2px dashed #e2e8f0;
}

.exam-section h3 {
  margin: 0 0 1.5rem;
  font-size: 1.4rem;
  font-weight: 800;
  color: #1e293b;
  background: linear-gradient(135deg, #10b981, #059669);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.exam-image-wrapper {
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 15px 40px rgba(0, 0, 0, 0.15);
  transition: all 0.4s;
}

.exam-image-wrapper:hover {
  transform: translateY(-8px);
  box-shadow: 0 25px 60px rgba(0, 0, 0, 0.25);
}

.exam-image {
  width: 100%;
  height: auto;
  display: block;
}

.exam-note {
  text-align: center;
  margin-top: 1rem;
  color: #64748b;
  font-size: 0.95rem;
  font-style: italic;
}

/* Ações */
.message-actions {
  padding: 2rem;
  display: flex;
  gap: 1rem;
  justify-content: center;
  background: #f8fafc;
  border-top: 1px solid #e2e8f0;
}

.btn-outline,
.btn-primary {
  padding: 1rem 2rem;
  border-radius: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-outline {
  background: transparent;
  color: #64748b;
  border: 2px solid #e2e8f0;
}

.btn-outline:hover {
  background: #f1f5f9;
  border-color: #8b5cf6;
  color: #8b5cf6;
}

.btn-primary {
  background: linear-gradient(135deg, #10b981, #059669);
  color: white;
  border: none;
}

.btn-primary:hover {
  transform: translateY(-3px);
  box-shadow: 0 12px 30px rgba(16, 185, 129, 0.4);
}

/* Estado vazio */
.empty-state {
  text-align: center;
  padding: 6rem 2rem;
  color: #94a3b8;
  max-width: 600px;
  margin: 0 auto;
}

.empty-icon {
  font-size: 5rem;
  margin-bottom: 1.5rem;
  opacity: 0.6;
}

.empty-state h3 {
  font-size: 1.6rem;
  margin: 0 0 1rem;
  color: #475569;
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
  .page-header {
    text-align: left;
    padding-left: 5rem;
  }
  .btn-back {
    left: 1rem;
  }
  .message-header {
    flex-direction: column;
    text-align: center;
  }
  .icon-wrapper {
    width: 100px;
    height: 100px;
    font-size: 2.8rem;
  }
  .message-actions {
    flex-direction: column;
  }
}
</style>
