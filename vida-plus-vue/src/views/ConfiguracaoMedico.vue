<template>
  <div class="configuracoes-page">
    <header class="page-header">
      <h1>Configurações</h1>
    </header>

    <div class="config-grid">
      <!-- Conta -->
      <div class="config-card">
        <div class="card-header-bar"></div>
        <h2>Conta</h2>
        <div class="form-group">
          <label>Nome completo</label>
          <input
            type="text"
            v-model="doctor.name"
            placeholder="Dr. João Silva"
          />
        </div>
        <div class="form-group">
          <label>Email profissional</label>
          <input
            type="email"
            v-model="doctor.email"
            placeholder="joao@clinicavida.com"
          />
        </div>
        <div class="form-group">
          <label>CRM</label>
          <input type="text" v-model="doctor.crm" disabled />
        </div>
      </div>

      <!-- Segurança -->
      <div class="config-card">
        <div class="card-header-bar security"></div>
        <h2>Segurança</h2>
        <div class="toggle-item">
          <div class="toggle-text">
            <strong>Autenticação em duas etapas (2FA)</strong>
            <p>Adiciona uma camada extra de segurança à sua conta</p>
          </div>
          <label class="switch">
            <input type="checkbox" v-model="doctor.twoFA" />
            <span class="slider"></span>
          </label>
        </div>
        <div class="danger-actions">
          <button class="btn-danger-outline" @click="logoutAllSessions">
            Encerrar todas as sessões
          </button>
          <button class="btn-danger" @click="deleteAccount">
            Excluir conta permanentemente
          </button>
        </div>
      </div>

      <!-- Notificações -->
      <div class="config-card">
        <div class="card-header-bar notifications"></div>
        <h2>Notificações</h2>
        <div class="toggle-item">
          <div class="toggle-text">
            <strong>Notificações por e-mail</strong>
            <p>Receba alertas sobre novos pacientes e mensagens</p>
          </div>
          <label class="switch">
            <input type="checkbox" v-model="doctor.emailNotifications" />
            <span class="slider"></span>
          </label>
        </div>
        <div class="toggle-item">
          <div class="toggle-text">
            <strong>Notificações push</strong>
            <p>Alertas instantâneos no navegador</p>
          </div>
          <label class="switch">
            <input type="checkbox" v-model="doctor.pushNotifications" />
            <span class="slider"></span>
          </label>
        </div>
      </div>

      <!-- Sobre -->
      <div class="config-card">
        <div class="card-header-bar about"></div>
        <h2>Sobre o VidaPlus</h2>
        <div class="info-grid">
          <div><strong>Versão atual</strong></div>
          <div>v2.4.1</div>
          <div><strong>Desenvolvido por</strong></div>
          <div>Equipe VidaPlus HealthTech</div>
          <div><strong>Última atualização</strong></div>
          <div>15 de agosto de 2025</div>
        </div>
        <div class="about-actions">
          <button class="btn-outline" @click="showTerms">Termos de Uso</button>
          <button class="btn-outline" @click="showPrivacy">
            Política de Privacidade
          </button>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <teleport to="body">
      <div v-if="modalOpen" class="modal-overlay" @click.self="closeModal">
        <div class="modal-content">
          <div class="modal-header-gradient">
            <h2>{{ modalTitle }}</h2>
            <button @click="closeModal" class="modal-close">×</button>
          </div>
          <div class="modal-body">
            <p>{{ modalMessage }}</p>
          </div>
          <div class="modal-actions">
            <button class="btn-outline" @click="closeModal">Cancelar</button>
            <button class="btn-danger-gradient" @click="confirmAction">
              Confirmar
            </button>
          </div>
        </div>
      </div>
    </teleport>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const doctor = ref({
  name: 'Dr. João Silva',
  email: 'joao.silva@vidaplus.com.br',
  crm: 'CRM-SP 178.392',
  twoFA: true,
  emailNotifications: true,
  pushNotifications: false
})

const modalOpen = ref(false)
const modalTitle = ref('')
const modalMessage = ref('')
let actionToConfirm = null

function openModal(title, message, action) {
  modalTitle.value = title
  modalMessage.value = message
  actionToConfirm = action
  modalOpen.value = true
}

function closeModal() {
  modalOpen.value = false
  actionToConfirm = null
}

function confirmAction() {
  if (actionToConfirm) actionToConfirm()
  closeModal()
}

function logoutAllSessions() {
  openModal(
    'Encerrar todas as sessões?',
    'Isso desconectará todos os dispositivos, exceto este.',
    () => alert('Sessões encerradas com sucesso!')
  )
}

function deleteAccount() {
  openModal(
    'Excluir conta permanentemente?',
    'Esta ação é IRREVERSÍVEL. Todos os dados serão apagados.',
    () => alert('Conta excluída com sucesso.')
  )
}

function showTerms() {
  alert('Termos de Uso...')
}
function showPrivacy() {
  alert('Política de Privacidade...')
}
</script>

<style scoped>
.configuracoes-page {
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
  margin: 0;
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.config-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
  gap: 2rem;
  max-width: 1400px;
  margin: 0 auto;
}

/* Cards PERFEITAMENTE ALINHADOS */
.config-card {
  background: white;
  border-radius: 24px;
  padding: 2rem;
  box-shadow: 0 15px 50px rgba(0, 0, 0, 0.1);
  position: relative;
  overflow: hidden;
  transition: all 0.4s ease;
}

.config-card:hover {
  transform: translateY(-12px);
  box-shadow: 0 25px 70px rgba(0, 0, 0, 0.15);
}

.card-header-bar {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 6px;
  background: linear-gradient(90deg, #8b5cf6, #ec4899);
}

.card-header-bar.security {
  background: linear-gradient(90deg, #ef4444, #dc2626);
}
.card-header-bar.notifications {
  background: linear-gradient(90deg, #10b981, #059669);
}
.card-header-bar.about {
  background: linear-gradient(90deg, #6366f1, #8b5cf6);
}

.config-card h2 {
  font-size: 1.5rem;
  font-weight: 800;
  color: #1e293b;
  margin: 0 0 1.8rem 0;
}

/* INPUTS 100% DENTRO DO CARD */
.form-group {
  margin-bottom: 1.6rem;
}

.form-group label {
  display: block;
  font-weight: 600;
  color: #475569;
  margin-bottom: 0.6rem;
  font-size: 0.95rem;
}

.form-group input {
  width: 100%;
  padding: 1rem 1.2rem;
  border: 2px solid #e2e8f0;
  border-radius: 14px;
  font-size: 1rem;
  background: white;
  box-sizing: border-box; /* ← ESSENCIAL */
  transition: all 0.3s;
}

.form-group input:focus {
  outline: none;
  border-color: #8b5cf6;
  box-shadow: 0 0 0 4px rgba(139, 92, 246, 0.2);
}

.form-group input:disabled {
  background: #f8fafc;
  color: #64748b;
  cursor: not-allowed;
}

/* Toggle Switch */
.toggle-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 1.3rem 0;
  border-bottom: 1px solid #f1f5f9;
  gap: 1rem;
}

.toggle-item:last-child {
  border-bottom: none;
}

.toggle-text strong {
  display: block;
  color: #1e293b;
  font-size: 1.05rem;
  margin-bottom: 0.3rem;
}

.toggle-text p {
  margin: 0;
  font-size: 0.9rem;
  color: #64748b;
  line-height: 1.4;
}

/* Switch */
.switch {
  position: relative;
  display: inline-block;
  width: 62px;
  height: 34px;
  flex-shrink: 0;
}

.switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.slider {
  position: absolute;
  cursor: pointer;
  inset: 0;
  background: #cbd5e1;
  transition: 0.4s;
  border-radius: 34px;
}

.slider:before {
  position: absolute;
  content: '';
  height: 26px;
  width: 26px;
  left: 4px;
  bottom: 4px;
  background: white;
  transition: 0.4s;
  border-radius: 50%;
}

input:checked + .slider {
  background: linear-gradient(135deg, #10b981, #059669);
}

input:checked + .slider:before {
  transform: translateX(28px);
}

/* Botões de perigo */
.danger-actions {
  margin-top: 2rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.btn-danger-outline,
.btn-danger {
  padding: 1rem 1.6rem;
  border-radius: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s;
  text-align: center;
}

.btn-danger-outline {
  background: transparent;
  color: #dc2626;
  border: 2px solid #fee2e2;
}

.btn-danger-outline:hover {
  background: #fee2e2;
}

.btn-danger {
  background: linear-gradient(135deg, #ef4444, #dc2626);
  color: white;
  border: none;
}

.btn-danger:hover {
  transform: translateY(-3px);
  box-shadow: 0 12px 32px rgba(239, 68, 68, 0.4);
}

/* Sobre */
.info-grid {
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: 0.8rem 1.5rem;
  margin: 1rem 0 1.5rem;
  font-size: 0.95rem;
  color: #475569;
}

.info-grid strong {
  color: #1e293b;
  font-weight: 600;
}

.about-actions {
  display: flex;
  gap: 1rem;
}

.btn-outline {
  flex: 1;
  background: transparent;
  color: #64748b;
  border: 2px solid #e2e8f0;
  padding: 1rem;
  border-radius: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-outline:hover {
  background: #f1f5f9;
  border-color: #8b5cf6;
  color: #8b5cf6;
}

/* Modal (inalterado - já estava perfeito) */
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
  max-width: 520px;
  width: 100%;
  overflow: hidden;
  box-shadow: 0 30px 100px rgba(0, 0, 0, 0.3);
  animation: modalPop 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}
.modal-header-gradient {
  background: linear-gradient(135deg, #ef4444, #dc2626);
  color: white;
  padding: 2rem;
  position: relative;
}
.modal-header-gradient h2 {
  margin: 0;
  font-size: 1.6rem;
  font-weight: 800;
}
.modal-close {
  position: absolute;
  top: 1.5rem;
  right: 1.5rem;
  background: rgba(255, 255, 255, 0.2);
  border: none;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  font-size: 1.6rem;
  color: white;
  cursor: pointer;
}
.modal-body {
  padding: 2rem;
  color: #475569;
  line-height: 1.6;
  font-size: 1.05rem;
}
.modal-actions {
  padding: 1.5rem 2rem;
  background: #f8fafc;
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
}
.btn-danger-gradient {
  background: linear-gradient(135deg, #ef4444, #dc2626);
  color: white;
  border: none;
  padding: 1rem 2rem;
  border-radius: 14px;
  font-weight: 700;
  cursor: pointer;
}
.btn-danger-gradient:hover {
  transform: translateY(-3px);
  box-shadow: 0 15px 40px rgba(239, 68, 68, 0.4);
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

/* Responsivo */
@media (max-width: 768px) {
  .config-grid {
    grid-template-columns: 1fr;
  }
  .toggle-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  .danger-actions,
  .about-actions,
  .modal-actions {
    flex-direction: column;
  }
}
</style>
