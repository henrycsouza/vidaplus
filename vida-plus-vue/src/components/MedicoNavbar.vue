<template>
  <header class="medico-navbar">
    <div class="navbar-container">
      <!-- Notificações -->
      <div class="nav-item" @click.stop="toggleNotif" ref="notifTrigger">
        <button
          class="icon-btn"
          aria-label="Notificações"
          :aria-expanded="notifOpen"
        >
          <i class="fas fa-bell"></i>
          <span v-if="unreadCount" class="badge">{{
            unreadCount > 99 ? '99+' : unreadCount
          }}</span>
        </button>

        <div
          v-if="notifOpen"
          v-click-outside="closeNotif"
          class="dropdown"
          ref="notifDropdown"
        >
          <div class="dropdown-header">
            <h3>Notificações</h3>
            <span v-if="unreadCount" class="counter"
              >{{ unreadCount }} não lidas</span
            >
          </div>
          <ul class="notif-list">
            <li
              v-for="(n, i) in notifications"
              :key="i"
              @click="markAsRead(i)"
              class="notif-item"
              :class="{ unread: !n.read }"
            >
              <div class="notif-text">
                <p class="message">{{ n.message }}</p>
                <span class="time">{{ n.time }}</span>
              </div>
              <div v-if="!n.read" class="unread-indicator"></div>
            </li>
            <li v-if="!notifications.length" class="empty">
              Nenhuma notificação
            </li>
          </ul>
        </div>
      </div>

      <!-- Perfil -->
      <div
        class="nav-item profile"
        @click.stop="toggleProfile"
        ref="profileTrigger"
      >
        <div class="profile-trigger">
          <img :src="userAvatar" alt="Dr. João" class="avatar" />
          <div class="user-info">
            <span class="name">{{ userName }}</span>
            <span class="role">Médico Clínico</span>
          </div>
          <i class="fas fa-chevron-down"></i>
        </div>

        <div
          v-if="profileOpen"
          v-click-outside="closeProfile"
          class="dropdown right"
          ref="profileDropdown"
        >
          <ul>
            <li @click="goTo('perfilmedico')">
              <i class="fas fa-user-circle"></i> Meu Perfil
            </li>
            <li @click="goTo('configuracaomedico')">
              <i class="fas fa-cog"></i> Configurações
            </li>
            <li @click="goTo('atendimento')">
              <i class="fas fa-notes-medical"></i> Meus Atendimentos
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
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useRouter } from 'vue-router'

// Diretiva simples para fechar ao clicar fora
const vClickOutside = {
  mounted(el, binding) {
    el.clickOutsideEvent = (event) => {
      if (!(el === event.target || el.contains(event.target))) {
        binding.value()
      }
    }
    document.addEventListener('click', el.clickOutsideEvent)
  },
  unmounted(el) {
    document.removeEventListener('click', el.clickOutsideEvent)
  }
}

const router = useRouter()

const userName = ref('Dr. João da Silva')
const userAvatar = ref('https://randomuser.me/api/portraits/men/45.jpg')

const notifications = ref([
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

const notifTrigger = ref(null)
const profileTrigger = ref(null)
const notifDropdown = ref(null)
const profileDropdown = ref(null)

const unreadCount = computed(
  () => notifications.value.filter((n) => !n.read).length
)

function toggleNotif() {
  notifOpen.value = !notifOpen.value
  profileOpen.value = false
  if (notifOpen.value)
    nextTick(() => positionDropdown(notifDropdown, notifTrigger))
}

function toggleProfile() {
  profileOpen.value = !profileOpen.value
  notifOpen.value = false
  if (profileOpen.value)
    nextTick(() => positionDropdown(profileDropdown, profileTrigger, 'right'))
}

function closeNotif() {
  notifOpen.value = false
}
function closeProfile() {
  profileOpen.value = false
}

function goTo(route) {
  profileOpen.value = false
  router.push(`/${route}`)
}

function logout() {
  profileOpen.value = false
  router.push('/login')
}

function markAsRead(i) {
  notifications.value[i].read = true
}

// Posicionamento perfeito do dropdown (nunca sai da tela)
function positionDropdown(dropdownEl, triggerEl, align = 'left') {
  if (!dropdownEl.value || !triggerEl.value) return

  nextTick(() => {
    const dropdown = dropdownEl.value
    const trigger = triggerEl.value.getBoundingClientRect()
    const dropdownRect = dropdown.getBoundingClientRect()

    let left =
      align === 'right' ? trigger.right - dropdownRect.width : trigger.left

    const padding = 16
    if (left < padding) left = padding
    if (left + dropdownRect.width > window.innerWidth - padding) {
      left = window.innerWidth - dropdownRect.width - padding
    }

    dropdown.style.position = 'fixed'
    dropdown.style.top = `${trigger.bottom + 8}px`
    dropdown.style.left = `${left}px`
    dropdown.style.minWidth = '300px'
  })
}

onMounted(() => {
  // Simula nova notificação após 10s
  setTimeout(() => {
    notifications.value.unshift({
      message: 'Paciente solicitou reagendamento',
      time: 'agora',
      read: false
    })
  }, 10000)
})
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
  padding: 0 2rem;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.navbar-container {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.nav-item {
  position: relative;
}

.icon-btn {
  background: none;
  border: none;
  font-size: 1.4rem;
  color: #475569;
  cursor: pointer;
  padding: 8px;
  border-radius: 50%;
  transition: all 0.2s;
  position: relative;
}

.icon-btn:hover {
  background: #f1f5f9;
  color: #2563eb;
}

.badge {
  position: absolute;
  top: 6px;
  right: 6px;
  background: #ef4444;
  color: white;
  font-size: 0.65rem;
  font-weight: 700;
  min-width: 16px;
  height: 16px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid white;
}

.profile-trigger {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 6px 12px 6px 6px;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s;
  background: #f8fafc;
}

.profile-trigger:hover {
  background: #e2e8f0;
}

.avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #e2e8f0;
}

.user-info {
  text-align: left;
  line-height: 1.3;
}

.name {
  font-weight: 600;
  color: #1e293b;
  font-size: 0.95rem;
}

.role {
  font-size: 0.8rem;
  color: #64748b;
}

/* Dropdown */
.dropdown {
  position: fixed;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.12);
  overflow: hidden;
  animation: fadeIn 0.2s ease;
  z-index: 1001;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.dropdown-header {
  padding: 14px 20px;
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.dropdown-header h3 {
  margin: 0;
  font-size: 1rem;
  font-weight: 700;
  color: #1e293b;
}

.counter {
  font-size: 0.8rem;
  background: #2563eb;
  color: white;
  padding: 2px 8px;
  border-radius: 10px;
}

.notif-list {
  max-height: 400px;
  overflow-y: auto;
}

.notif-item {
  padding: 14px 20px;
  border-bottom: 1px solid #f1f5f9;
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
  transition: background 0.2s;
}

.notif-item:hover {
  background: #f8fafc;
}

.notif-item.unread {
  background: #f0f9ff;
}

.message {
  margin: 0 0 4px 0;
  font-size: 0.95rem;
  color: #1e293b;
  font-weight: 500;
}

.time {
  font-size: 0.8rem;
  color: #94a3b8;
}

.unread-indicator {
  width: 8px;
  height: 8px;
  background: #2563eb;
  border-radius: 50%;
}

.empty {
  padding: 20px;
  text-align: center;
  color: #94a3b8;
  font-style: italic;
}

.dropdown ul {
  list-style: none;
  padding: 8px 0;
  margin: 0;
}

.dropdown li {
  padding: 12px 20px;
  display: flex;
  align-items: center;
  gap: 12px;
  color: #475569;
  cursor: pointer;
  transition: all 0.2s;
}

.dropdown li:hover {
  background: #f1f5f9;
  color: #2563eb;
}

.divider {
  height: 1px;
  background: #e2e8f0;
  margin: 8px 0;
}

.danger:hover {
  background: #fee2e2 !important;
  color: #dc2626 !important;
}

/* Responsivo */
@media (max-width: 768px) {
  .medico-navbar {
    padding: 0 1rem;
    height: 64px;
  }
  .user-info {
    display: none;
  }
  .profile-trigger {
    padding: 4px;
    background: none;
  }
  .profile-trigger:hover {
    background: #f1f5f9;
  }
}
</style>
