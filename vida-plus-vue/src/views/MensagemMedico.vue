<template>
  <div class="mensagens-page">
    <header class="page-header">
      <h1>Mensagens</h1>
      <div class="stats">
        <span class="stat">
          <strong>{{ mensagensNaoLidas }}</strong> não lidas
        </span>
      </div>
    </header>

    <div class="mensagens-layout">
      <!-- Lista de Conversas -->
      <div class="conversas-list">
        <div
          v-for="msg in mensagens"
          :key="msg.id"
          class="conversa-card"
          :class="{
            unread: !msg.lida,
            selected: mensagemSelecionada?.id === msg.id
          }"
          @click="abrirMensagem(msg)"
        >
          <div class="card-top">
            <div
              class="avatar"
              :style="{ backgroundImage: `url(${msg.avatar})` }"
            >
              <span v-if="!msg.avatar">{{ msg.paciente[0] }}</span>
            </div>
            <div class="info">
              <h3>{{ msg.paciente }}</h3>
              <p class="assunto">{{ msg.assunto }}</p>
            </div>
            <div class="meta">
              <span class="data">{{ formatDate(msg.data) }}</span>
              <span v-if="!msg.lida" class="unread-dot"></span>
            </div>
          </div>

          <p class="preview">{{ msg.preview }}</p>

          <div v-if="msg.exame" class="attachment">
            <i class="fas fa-paperclip"></i> {{ msg.exame }}
          </div>
        </div>

        <div v-if="mensagens.length === 0" class="empty-state">
          Nenhuma mensagem no momento
        </div>
      </div>

      <!-- Detalhe da Mensagem -->
      <transition name="slide">
        <div v-if="mensagemSelecionada" class="mensagem-detalhe">
          <div class="header-gradient">
            <div
              class="avatar-large"
              :style="{ backgroundImage: `url(${mensagemSelecionada.avatar})` }"
            >
              <span v-if="!mensagemSelecionada.avatar">{{
                mensagemSelecionada.paciente[0]
              }}</span>
            </div>
            <div class="info">
              <h2>{{ mensagemSelecionada.assunto }}</h2>
              <p>
                De: {{ mensagemSelecionada.paciente }} •
                {{ formatDate(mensagemSelecionada.data) }}
              </p>
            </div>
            <button @click="mensagemSelecionada = null" class="close-btn">
              ×
            </button>
          </div>

          <div class="content">
            <p>{{ mensagemSelecionada.conteudo }}</p>

            <div v-if="mensagemSelecionada.exame" class="attachment-box">
              <i class="fas fa-file-medical"></i>
              <div>
                <strong>Exame anexado</strong>
                <p>{{ mensagemSelecionada.exame }}</p>
              </div>
              <button class="btn-download">Baixar</button>
            </div>
          </div>

          <div class="actions">
            <button class="btn-outline" @click="mensagemSelecionada = null">
              Fechar
            </button>
            <button class="btn-primary-gradient">Responder</button>
          </div>
        </div>
      </transition>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const mensagens = ref([
  {
    id: 1,
    paciente: 'João Silva',
    assunto: 'Resultado de exame de sangue',
    preview: 'Segue em anexo o resultado solicitado na última consulta...',
    conteudo:
      'Olá doutor, conforme solicitado na consulta do dia 10/08, envio em anexo o exame de sangue completo. Fico no aguardo do seu retorno sobre os resultados. Obrigado!',
    data: '2025-08-15',
    lida: false,
    exame: 'Hemograma completo - 15-08-2025.pdf',
    avatar: 'https://randomuser.me/api/portraits/men/32.jpg'
  },
  {
    id: 2,
    paciente: 'Maria Souza',
    assunto: 'Dúvida sobre medicação',
    preview: 'Estou sentindo um pouco de tontura após tomar o Losartana...',
    conteudo:
      'Boa tarde doutor. Comecei a tomar o Losartana 50mg que o senhor passou e estou sentindo um pouco de tontura pela manhã. É normal? Devo continuar tomando normalmente?',
    data: '2025-08-14',
    lida: false,
    avatar: 'https://randomuser.me/api/portraits/women/44.jpg'
  },
  {
    id: 3,
    paciente: 'Carlos Oliveira',
    assunto: 'Retorno marcado com sucesso',
    preview: 'Obrigado pela consulta de hoje, doutor...',
    conteudo:
      'Obrigado pela consulta de hoje, doutor. Já marquei o retorno para dia 29/08 conforme orientado. Qualquer coisa entro em contato.',
    data: '2025-08-13',
    lida: true,
    avatar: 'https://randomuser.me/api/portraits/men/68.jpg'
  }
])

const mensagemSelecionada = ref(null)

const mensagensNaoLidas = computed(
  () => mensagens.value.filter((m) => !m.lida).length
)

function abrirMensagem(msg) {
  msg.lida = true
  mensagemSelecionada.value = msg
}

function formatDate(date) {
  const d = new Date(date)
  const hoje = new Date()
  const ontem = new Date(hoje)
  ontem.setDate(hoje.getDate() - 1)

  if (d.toDateString() === hoje.toDateString()) return 'Hoje'
  if (d.toDateString() === ontem.toDateString()) return 'Ontem'
  return d.toLocaleDateString('pt-BR')
}
</script>

<style scoped>
.mensagens-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #f0f9ff 0%, #e0e7ff 100%);
  padding: 2rem;
  font-family: 'Inter', sans-serif;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2.5rem;
  flex-wrap: wrap;
  gap: 1rem;
}

.page-header h1 {
  font-size: 2.6rem;
  font-weight: 900;
  color: #1e293b;
  margin: 0;
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.stats {
  background: white;
  padding: 0.8rem 1.4rem;
  border-radius: 16px;
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.08);
  font-weight: 600;
  color: #475569;
}

.stat strong {
  color: #8b5cf6;
  font-size: 1.3rem;
}

.mensagens-layout {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 2rem;
  height: calc(100vh - 200px);
}

.conversas-list {
  background: white;
  border-radius: 24px;
  padding: 1.5rem;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.08);
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.conversa-card {
  padding: 1.2rem;
  border-radius: 18px;
  background: #f8fafc;
  cursor: pointer;
  transition: all 0.4s ease;
  position: relative;
  overflow: hidden;
}

.conversa-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #94a3b8, #cbd5e1);
  transition: all 0.3s;
}

.conversa-card.unread::before {
  background: linear-gradient(90deg, #8b5cf6, #ec4899);
}

.conversa-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.12);
}

.conversa-card.selected {
  background: #f0f9ff;
  box-shadow: inset 0 0 0 3px #8b5cf6;
}

.card-top {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 0.8rem;
}

.avatar {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background-size: cover;
  background-position: center;
  background-color: #e2e8f0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 700;
  font-size: 1.2rem;
  flex-shrink: 0;
}

.info h3 {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 700;
  color: #1e293b;
}

.assunto {
  margin: 4px 0 0;
  font-size: 0.95rem;
  color: #475569;
  font-weight: 500;
}

.meta {
  margin-left: auto;
  text-align: right;
  font-size: 0.85rem;
  color: #94a3b8;
}

.unread-dot {
  display: block;
  width: 12px;
  height: 12px;
  background: #8b5cf6;
  border-radius: 50%;
  margin-top: 6px;
}

.preview {
  margin: 0.8rem 0 0;
  color: #64748b;
  font-size: 0.95rem;
  line-height: 1.5;
}

.attachment {
  margin-top: 0.8rem;
  font-size: 0.85rem;
  color: #8b5cf6;
  display: flex;
  align-items: center;
  gap: 6px;
}

/* Detalhe da Mensagem */
.mensagem-detalhe {
  background: white;
  border-radius: 24px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  animation: slideIn 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.header-gradient {
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  color: white;
  padding: 2rem;
  display: flex;
  align-items: center;
  gap: 1.5rem;
  position: relative;
}

.avatar-large {
  width: 90px;
  height: 90px;
  border-radius: 50%;
  background-size: cover;
  background-position: center;
  border: 5px solid white;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  font-weight: 700;
}

.header-gradient h2 {
  margin: 0;
  font-size: 1.6rem;
  font-weight: 700;
}

.header-gradient p {
  margin: 8px 0 0;
  opacity: 0.95;
  font-size: 1rem;
}

.close-btn {
  position: absolute;
  top: 1rem;
  right: 1rem;
  background: rgba(255, 255, 255, 0.2);
  border: none;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  font-size: 1.6rem;
  color: white;
  cursor: pointer;
}

.content {
  padding: 2rem;
  flex: 1;
  overflow-y: auto;
  font-size: 1.05rem;
  line-height: 1.8;
  color: #475569;
}

.attachment-box {
  background: #f8fafc;
  border: 2px dashed #8b5cf6;
  border-radius: 16px;
  padding: 1.5rem;
  margin: 1.5rem 0;
  display: flex;
  align-items: center;
  gap: 1rem;
}

.attachment-box i {
  font-size: 2rem;
  color: #8b5cf6;
}

.btn-download {
  margin-left: auto;
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  color: white;
  border: none;
  padding: 0.8rem 1.6rem;
  border-radius: 12px;
  font-weight: 700;
  cursor: pointer;
}

.actions {
  padding: 1.5rem 2rem;
  background: #f8fafc;
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  border-top: 1px solid #e2e8f0;
}

.btn-primary-gradient {
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  color: white;
  border: none;
  padding: 0.9rem 2rem;
  border-radius: 12px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 10px 30px rgba(139, 92, 246, 0.3);
  transition: all 0.3s;
}

.btn-primary-gradient:hover {
  transform: translateY(-3px);
  box-shadow: 0 15px 40px rgba(139, 92, 246, 0.4);
}

.empty-state {
  text-align: center;
  padding: 4rem 2rem;
  color: #94a3b8;
  font-size: 1.2rem;
}

/* Animações */
.slide-enter-active,
.slide-leave-active {
  transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}
.slide-enter-from {
  opacity: 0;
  transform: translateX(50px);
}
.slide-leave-to {
  opacity: 0;
  transform: translateX(50px);
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Responsivo */
@media (max-width: 992px) {
  .mensagens-layout {
    grid-template-columns: 1fr;
    height: auto;
  }
  .mensagem-detalhe {
    border-radius: 20px;
  }
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: stretch;
    text-align: center;
  }
  .conversas-list {
    padding: 1rem;
  }
}
</style>
