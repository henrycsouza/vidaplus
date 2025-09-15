<!-- MensagensMedico.vue -->
<template>
  <div class="messages-container">
    <!-- Título -->
    <h1 class="page-title">📨 Mensagens</h1>

    <div class="messages-layout">
      <!-- Lista de mensagens -->
      <div class="message-list">
        <div
          v-for="msg in mensagens"
          :key="msg.id"
          class="message-card"
          :class="{ unread: !msg.lida }"
          @click="abrirMensagem(msg)"
        >
          <div class="message-header">
            <div class="avatar">{{ msg.paciente[0] }}</div>
            <div>
              <h3>{{ msg.assunto }}</h3>
              <small class="from">De: {{ msg.paciente }}</small>
            </div>
            <span class="badge" :class="msg.lida ? 'read' : 'unread'">
              {{ msg.lida ? '✔ Lida' : 'Nova' }}
            </span>
          </div>
          <p class="message-preview">{{ msg.preview }}</p>
          <small class="message-date">{{ msg.data }}</small>
        </div>
      </div>

      <!-- Detalhe da mensagem -->
      <transition name="fade">
        <div class="message-detail" v-if="mensagemSelecionada">
          <h2>{{ mensagemSelecionada.assunto }}</h2>
          <p class="from">De: {{ mensagemSelecionada.paciente }}</p>
          <p class="message-date">{{ mensagemSelecionada.data }}</p>

          <div class="message-content">{{ mensagemSelecionada.conteudo }}</div>

          <div v-if="mensagemSelecionada.exame" class="exam-section">
            <h3>📎 Exame Anexado</h3>
            <p>{{ mensagemSelecionada.exame }}</p>
          </div>

          <button class="btn-close" @click="mensagemSelecionada = null">
            Fechar
          </button>
        </div>
      </transition>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const mensagens = ref([
  {
    id: 1,
    paciente: 'João Silva',
    assunto: 'Resultado de exame',
    preview: 'Segue em anexo o exame solicitado...',
    conteudo:
      'Olá doutor, segue em anexo o exame solicitado na última consulta.',
    data: '15/08/2025',
    lida: false,
    exame: 'Exame de sangue - PDF'
  },
  {
    id: 2,
    paciente: 'Maria Souza',
    assunto: 'Consulta de retorno',
    preview: 'Gostaria de agendar um retorno para...',
    conteudo: 'Olá, gostaria de agendar um retorno para revisão do tratamento.',
    data: '14/08/2025',
    lida: true
  }
])

const mensagemSelecionada = ref(null)

function abrirMensagem(msg) {
  msg.lida = true
  mensagemSelecionada.value = msg
}
</script>

<style scoped>
.messages-container {
  padding: 20px;
  background: #f7f9fc;
  min-height: 100vh;
}

.page-title {
  font-size: 1.8rem;
  font-weight: 700;
  margin-bottom: 20px;
  color: #2d3748;
}

.messages-layout {
  display: flex;
  gap: 20px;
}

.message-list {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.message-card {
  background: white;
  padding: 15px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  cursor: pointer;
  transition: all 0.2s ease;
}
.message-card:hover {
  transform: translateY(-2px);
}
.message-card.unread {
  border-left: 5px solid #3182ce;
  background: #edf2f7;
}

.message-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #3182ce;
  color: white;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
}

.from {
  font-size: 0.8rem;
  color: #555;
}

.badge {
  font-size: 0.75rem;
  padding: 4px 8px;
  border-radius: 5px;
  white-space: nowrap;
}
.badge.read {
  background: #d4edda;
  color: #155724;
}
.badge.unread {
  background: #bee3f8;
  color: #2b6cb0;
}

.message-preview {
  font-size: 0.9rem;
  color: #444;
  margin: 8px 0;
}

.message-date {
  font-size: 0.8rem;
  color: #888;
}

.message-detail {
  flex: 2;
  background: white;
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.12);
  animation: fadeIn 0.3s ease-in-out;
}

.message-content {
  margin: 16px 0;
  font-size: 1rem;
  line-height: 1.6;
  color: #2d3748;
}

.exam-section {
  margin-top: 20px;
  padding: 12px;
  background: #f1f5f9;
  border-radius: 8px;
  border-left: 4px solid #3182ce;
}

.btn-close {
  margin-top: 20px;
  background: #718096;
  color: white;
  border: none;
  padding: 10px 14px;
  border-radius: 8px;
  cursor: pointer;
}
.btn-close:hover {
  background: #4a5568;
}

/* Transição suave */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Responsividade */
@media (max-width: 768px) {
  .messages-layout {
    flex-direction: column;
  }
}
</style>
