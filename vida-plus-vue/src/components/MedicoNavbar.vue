<template>
  <header class="medico-navbar">
    <div class="navbar-container">
      <!-- NOTIFICAÇÕES -->
      <div class="nav-item" @click.stop="toggleNotif">
        <button class="icon-btn" aria-label="Notificações">
          <i class="fas fa-bell"></i>
          <span v-if="unreadCount" class="badge">
            {{ unreadCount > 99 ? '99+' : unreadCount }}
          </span>
        </button>

        <!-- Dropdown de Notificações -->
        <div
          v-if="notifOpen"
          class="notif-dropdown"
          v-click-outside="closeNotif"
        >
          <div class="dropdown-header">
            <h3>Notificações</h3>
            <span v-if="unreadCount" class="counter"
              >{{ unreadCount }} novas</span
            >
          </div>
          <ul class="notif-list">
            <li
              v-for="(n, i) in notifications"
              :key="i"
              class="notif-item"
              :class="{ unread: !n.read }"
              @click="markAsRead(i)"
            >
              <div class="notif-content">
                <p class="message">{{ n.message }}</p>
                <span class="time">{{ n.time }}</span>
              </div>
              <div v-if="!n.read" class="dot"></div>
            </li>
            <li v-if="!notifications.length" class="empty">
              Nenhuma notificação
            </li>
          </ul>
          <div class="dropdown-footer" v-if="notifications.length">
            <button @click="markAllAsRead" class="mark-all">
              Marcar todas como lidas
            </button>
          </div>
        </div>
      </div>

      <!-- PERFIL -->
      <div class="nav-item profile" @click.stop="toggleProfile">
        <div class="profile-trigger">
          <img :src="userAvatar" alt="Médico" class="avatar" />
          <div class="user-info">
            <span class="name">{{ userName }}</span>
            <span class="role">Médico Clínico</span>
          </div>
          <i class="fas fa-chevron-down"></i>
        </div>

        <!-- Dropdown do Perfil -->
        <div
          v-if="profileOpen"
          class="profile-dropdown"
          v-click-outside="closeProfile"
        >
          <ul>
            <li @click="goTo('perfilmedico')">
              <i class="fas fa-user-circle"></i> Meu Perfil
            </li>
            <li @click="goTo('configuracaomedico')">
              <i class="fas fa-cog"></i> Configurações
            </li>
            <li @click="goTo('atendimento')">
              <i class="fas fa-notes-medical"></i> Atendimentos
            </li>
            <li class="divider"></li>
            <li @click="logout" class="danger">
              <i class="fas fa-sign-out-alt"></i> Sair
            </li>
          </ul>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup>
import { ref, computed, nextTick } from 'vue'
import { useRouter } from 'vue-router'

// Diretiva click outside
const vClickOutside = {
  mounted(el, binding) {
    el.clickOutside = (e) => {
      if (!el.contains(e.target)) binding.value()
    }
    document.addEventListener('click', el.clickOutside)
  },
  unmounted(el) {
    document.removeEventListener('click', el.clickOutside)
  }
}

const router = useRouter()

const userName = ref('Dr. João da Silva')
const userAvatar = ref('https://randomuser.me/api/portraits/men/45.jpg')

const notifications = ref([
  { message: 'Paciente solicitou reagendamento', time: 'agora', read: false },
  {
    message: 'Paciente Ana Souza confirmou consulta',
    time: '2 min atrás',
    read: false
  },
  { message: 'Resultado de exame liberado', time: '15 min atrás', read: false },
  { message: 'Reunião clínica às 17h', time: '1h atrás', read: true }
])

const notifOpen = ref(false)
const profileOpen = ref(false)

const unreadCount = computed(
  () => notifications.value.filter((n) => !n.read).length
)

function toggleNotif() {
  notifOpen.value = !notifOpen.value
  profileOpen.value = false
}

function toggleProfile() {
  profileOpen.value = !profileOpen.value
  notifOpen.value = false
}

function closeNotif() {
  notifOpen.value = false
}
function closeProfile() {
  profileOpen.value = false
}

function markAsRead(i) {
  notifications.value[i].read = true
}

function markAllAsRead() {
  notifications.value.forEach((n) => (n.read = true))
}

function goTo(route) {
  profileOpen.value = false
  router.push(`/${route}`)
}

function logout() {
  profileOpen.value = false
  router.push('/login')
}

// Nova notificação a cada 15s (só pra demo)
setInterval(() => {
  if (Math.random() > 0.7) {
    notifications.value.unshift({
      message: 'Novo paciente adicionado à fila',
      time: 'agora',
      read: false
    })
  }
}, 15000)
</script>

<style scoped>
.medico-navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 70px;
  background: white;
  border-bottom: 1px solid #e2e8f0;
  z-index: 1000;
  padding: 0 1.5rem;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.navbar-container {
  display: flex;
  align-items: center;
  gap: 1rem;
}

/* BOTÃO NOTIFICAÇÃO */
.icon-btn {
  position: relative;
  background: #f8fafc;
  border: none;
  width: 46px;
  height: 46px;
  border-radius: 50%;
  font-size: 1.4rem;
  color: #475569;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.icon-btn:hover {
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(139, 92, 246, 0.3);
}

.badge {
  position: absolute;
  top: 4px;
  right: 4px;
  background: #ef4444;
  color: white;
  font-size: 0.65rem;
  font-weight: 800;
  min-width: 18px;
  height: 18px;
  border-radius: 9px;
  border: 2px solid white;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* DROPDOWN DE NOTIFICAÇÕES - AGORA RESPONSIVO E LINDO */
.notif-dropdown {
  position: fixed;
  top: 78px;
  right: 16px;
  left: 16px;
  max-height: calc(100vh - 100px);
  background: white;
  border-radius: 20px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.18);
  overflow: hidden;
  animation: slideDown 0.3s ease;
  z-index: 9999;
}

@media (min-width: 640px) {
  .notif-dropdown {
    width: 380px;
    left: auto;
    right: 20px;
  }
}

.dropdown-header {
  padding: 16px 20px;
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  color: white;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.dropdown-header h3 {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 700;
}

.counter {
  background: rgba(255, 255, 255, 0.25);
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
}

.notif-list {
  max-height: 420px;
  overflow-y: auto;
}

.notif-item {
  padding: 16px 20px;
  border-bottom: 1px solid #f1f5f9;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  transition: background 0.2s;
  cursor: pointer;
}

.notif-item:hover {
  background: #f8fafc;
}

.notif-item.unread {
  background: #f0f9ff;
  font-weight: 600;
}

.message {
  margin: 0;
  font-size: 0.95rem;
  color: #1e293b;
  line-height: 1.4;
}

.time {
  font-size: 0.8rem;
  color: #94a3b8;
  margin-top: 4px;
}

.dot {
  width: 10px;
  height: 10px;
  background: #8b5cf6;
  border-radius: 50%;
  flex-shrink: 0;
  margin-top: 6px;
}

.empty {
  padding: 30px;
  text-align: center;
  color: #94a3b8;
  font-style: italic;
}

.dropdown-footer {
  padding: 12px 20px;
  background: #f8fafc;
  text-align: center;
  border-top: 1px solid #e2e8f0;
}

.mark-all {
  background: none;
  border: none;
  color: #8b5cf6;
  font-weight: 600;
  cursor: pointer;
}

/* PERFIL */
.profile-trigger {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border-radius: 16px;
  background: #f8fafc;
  transition: all 0.3s;
  cursor: pointer;
}

.profile-trigger:hover {
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  color: white;
}

.avatar {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid #e0e7ff;
}

.user-info {
  text-align: left;
  line-height: 1.3;
}

.name {
  font-weight: 700;
  color: #1e293b;
  font-size: 0.95rem;
}

.role {
  font-size: 0.8rem;
  color: #64748b;
}

.profile-dropdown {
  position: fixed;
  top: 78px;
  right: 16px;
  width: 280px;
  background: white;
  border-radius: 20px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.18);
  overflow: hidden;
  animation: slideDown 0.3s ease;
  z-index: 9999;
}

.profile-dropdown ul {
  list-style: none;
  padding: 8px 0;
  margin: 0;
}

.profile-dropdown li {
  padding: 14px 20px;
  display: flex;
  align-items: center;
  gap: 14px;
  color: #475569;
  cursor: pointer;
  transition: all 0.2s;
}

.profile-dropdown li:hover {
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  color: white;
}

.divider {
  height: 1px;
  background: #e2e8f0;
  margin: 8px 20px;
}

.danger:hover {
  background: #fee2e2 !important;
  color: #dc2626 !important;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* RESPONSIVO */
@media (max-width: 768px) {
  .medico-navbar {
    padding: 0 1rem;
    height: 66px;
  }
  .user-info {
    display: none;
  }
  .profile-trigger {
    padding: 6px;
    background: none;
  }
  .profile-trigger:hover {
    background: #f1f5f9;
  }
}
</style>
