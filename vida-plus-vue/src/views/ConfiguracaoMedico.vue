<template>
  <main class="config-container">
    <h1 class="page-title">⚙️ Configurações</h1>

    <div class="config-grid">
      <!-- Conta -->
      <div class="config-card">
        <h2>Conta</h2>
        <div class="config-item">
          <label>Nome</label>
          <input type="text" v-model="doctor.name" />
        </div>
        <div class="config-item">
          <label>Email</label>
          <input type="email" v-model="doctor.email" />
        </div>
      </div>

      <!-- Segurança -->
      <div class="config-card">
        <h2>Segurança</h2>
        <div class="config-item toggle">
          <label>Autenticação 2FA</label>
          <input type="checkbox" v-model="doctor.twoFA" />
        </div>
        <div class="config-item actions">
          <button class="btn danger" @click="logoutAllSessions">
            Encerrar todas as sessões
          </button>
          <button class="btn danger" @click="deleteAccount">
            Excluir Conta
          </button>
        </div>
      </div>

      <!-- Preferências -->
      <div class="config-card">
        <h2>Preferências</h2>
        <div class="config-item toggle">
          <label>Notificações por Email</label>
          <input type="checkbox" v-model="doctor.emailNotifications" />
        </div>
        <div class="config-item toggle">
          <label>Notificações Push</label>
          <input type="checkbox" v-model="doctor.pushNotifications" />
        </div>
      </div>

      <!-- Sobre -->
      <div class="config-card">
        <h2>Sobre o Sistema</h2>
        <p><strong>Versão:</strong> 1.0.0</p>
        <p><strong>Equipe:</strong> VidaPlus</p>
        <button class="btn primary" @click="showTerms">
          Ver Termos de Uso
        </button>
      </div>
    </div>

    <!-- Modal -->
    <transition name="fade">
      <div v-if="modalOpen" class="modal-overlay" @click.self="closeModal">
        <div class="modal">
          <div class="modal-header">
            <h2>{{ modalTitle }}</h2>
            <button class="close-btn" @click="closeModal">&times;</button>
          </div>
          <div class="modal-body">
            <p>{{ modalMessage }}</p>
          </div>
          <div class="modal-footer">
            <button class="btn" @click="closeModal">Cancelar</button>
            <button class="btn danger" @click="confirmAction">Confirmar</button>
          </div>
        </div>
      </div>
    </transition>
  </main>
</template>

<script setup>
import { ref } from 'vue'

const doctor = ref({
  name: 'Dr. João Silva',
  email: 'joao.silva@hospital.com',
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
    'Encerrar Sessões',
    'Deseja encerrar todas as sessões ativas?',
    () => {
      alert('Todas as sessões encerradas!')
    }
  )
}

function deleteAccount() {
  openModal(
    'Excluir Conta',
    'Tem certeza que deseja excluir sua conta? Esta ação é irreversível!',
    () => {
      alert('Conta excluída com sucesso!')
    }
  )
}

function showTerms() {
  alert('Exibindo termos de uso...')
}
</script>

<style scoped>
.config-container {
  padding: 1rem;
  font-family: 'Segoe UI', sans-serif;
  background: #f5f6fa;
  min-height: 100vh;
}

.page-title {
  font-size: 1.8rem;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 1.5rem;
  text-align: center;
}

.config-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
}

.config-card {
  background: #fff;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.config-card h2 {
  font-size: 1.25rem;
  color: #4f46e5;
  margin-bottom: 0.5rem;
}

.config-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.config-item.toggle {
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
}

.config-item input[type='text'],
.config-item input[type='email'] {
  padding: 0.6rem 0.8rem;
  border-radius: 8px;
  border: 1px solid #ccc;
  width: 90%;
  transition: border-color 0.2s;
  font-size: 1rem;
}

.config-item input[type='text']:focus,
.config-item input[type='email']:focus {
  outline: none;
  border-color: #4f46e5;
}

.config-item input[type='checkbox'] {
  transform: scale(1.2);
  cursor: pointer;
}

.config-item.actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.btn {
  padding: 0.6rem 1.2rem;
  border-radius: 8px;
  border: none;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.2s;
  width: auto;
}

.btn.primary {
  background: #4f46e5;
  color: #fff;
}

.btn.primary:hover {
  background: #4338ca;
}

.btn.danger {
  background: #ef4444;
  color: #fff;
}

.btn.danger:hover {
  background: #dc2626;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  padding: 1rem;
}

.modal {
  background: #fff;
  border-radius: 12px;
  width: 100%;
  max-width: 420px;
  padding: 20px;
  box-shadow: 0 4px 30px rgba(0, 0, 0, 0.2);
  animation: scaleIn 0.2s ease;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
}

.modal-body {
  margin-bottom: 15px;
  color: #2c3e50;
}

.modal-footer {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@keyframes scaleIn {
  from {
    transform: scale(0.9);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}

@media (max-width: 768px) {
  .config-grid {
    grid-template-columns: 1fr;
    gap: 1rem;
  }

  .page-title {
    font-size: 1.5rem;
    margin-bottom: 1rem;
  }

  .config-card {
    padding: 1rem;
  }

  .config-card h2 {
    font-size: 1.1rem;
  }

  .config-item.toggle {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }

  .config-item input[type='text'],
  .config-item input[type='email'] {
    font-size: 0.95rem;
  }

  .config-item input[type='checkbox'] {
    transform: scale(1.4);
  }

  .btn {
    width: 100%;
    font-size: 0.95rem;
    padding: 0.6rem;
  }

  .modal-footer {
    flex-direction: column;
  }
}

@media (max-width: 480px) {
  .page-title {
    font-size: 1.3rem;
  }

  .config-card {
    padding: 0.8rem;
    gap: 0.5rem;
  }

  .config-item input[type='text'],
  .config-item input[type='email'] {
    font-size: 0.9rem;
    padding: 0.45rem 0.6rem;
  }

  .btn {
    font-size: 0.85rem;
    padding: 0.5rem;
  }

  .modal {
    max-width: 95%;
    padding: 0.8rem;
  }

  .modal-header h2 {
    font-size: 1rem;
  }

  .modal-body {
    font-size: 0.9rem;
  }
}
</style>
