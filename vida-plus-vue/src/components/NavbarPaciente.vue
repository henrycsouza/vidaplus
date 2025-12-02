<template>
  <header class="navbar">
    <div class="navbar-right">
      <!-- Notificações -->
      <div class="notifications" @click.stop="toggleNotifications" tabindex="0">
        <i class="fa fa-bell"></i>
        <span v-if="unreadCount > 0" class="badge">{{ unreadCount }}</span>
        <ul v-if="notificationsOpen" class="dropdown">
          <li v-for="(n, index) in notifications" :key="index">
            {{ n.message }}
            <span class="notification-date">{{ n.date }}</span>
          </li>
          <li v-if="notifications.length === 0" class="empty">
            Sem notificações
          </li>
        </ul>
      </div>

      <!-- Perfil -->
      <div class="profile" @click.stop="toggleProfile" tabindex="0">
        <img
          src="https://randomuser.me/api/portraits/men/32.jpg"
          alt="Paciente"
          class="avatar"
        />
        <i class="fa fa-caret-down"></i>
        <ul v-if="profileOpen" class="dropdown">
          <li @click="goTo('perfil')">Perfil</li>
          <li @click="goTo('configuracao')">Configuração</li>
          <li @click="goTo('minhasconsultas')">Minhas Consultas</li>
          <li @click="logout">Sair</li>
        </ul>
      </div>
    </div>

    <!-- Fecha dropdown ao clicar fora -->
    <div
      v-if="profileOpen || notificationsOpen"
      class="overlay"
      @click="closeAll"
    ></div>
  </header>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const profileOpen = ref(false)
const notificationsOpen = ref(false)
const notifications = ref([])
const unreadCount = ref(0)

function toggleProfile() {
  profileOpen.value = !profileOpen.value
  notificationsOpen.value = false
}

function toggleNotifications() {
  notificationsOpen.value = !notificationsOpen.value
  profileOpen.value = false
  if (notificationsOpen.value) unreadCount.value = 0
}

function closeAll() {
  profileOpen.value = false
  notificationsOpen.value = false
}

function goTo(route) {
  closeAll() // ← AQUI ELE FECHA AUTOMATICAMENTE!
  router.push('/' + route)
}

function logout() {
  closeAll()
  router.push('/login')
}

function addNotification(message) {
  const now = new Date()
  const formatted =
    now.toLocaleDateString('pt-BR') +
    ' ' +
    now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  notifications.value.unshift({ message, date: formatted })
  unreadCount.value++
}

// Fecha ao pressionar ESC
function handleEsc(e) {
  if (e.key === 'Escape') closeAll()
}

onMounted(() => {
  addNotification('Consulta marcada amanhã às 14h')
  addNotification('Exame liberado')
  document.addEventListener('keydown', handleEsc)
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleEsc)
})
</script>

<style scoped>
.navbar {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  height: 60px;
  padding: 0 24px;
  background: #f4f3ff;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
}

.navbar-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.profile,
.notifications {
  position: relative;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
}

.avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
}

.dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  background: white;
  color: #333;
  list-style: none;
  padding: 8px 0;
  margin: 8px 0 0;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
  width: 220px;
  z-index: 2000;
  animation: fadeIn 0.2s ease;
}

.dropdown li {
  padding: 12px 20px;
  cursor: pointer;
  font-size: 14.5px;
  transition: all 0.2s;
}

.dropdown li:hover {
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  color: white;
}

.badge {
  position: absolute;
  top: -8px;
  right: -8px;
  background: #ef4444;
  color: white;
  font-size: 10px;
  font-weight: bold;
  padding: 3px 7px;
  border-radius: 50%;
  min-width: 18px;
  text-align: center;
}

.notification-date {
  display: block;
  font-size: 11px;
  color: #94a3b8;
  margin-top: 4px;
}

.empty {
  text-align: center;
  padding: 16px;
  color: #94a3b8;
  font-style: italic;
}

/* Overlay invisível pra fechar ao clicar fora */
.overlay {
  position: fixed;
  inset: 0;
  z-index: 999;
  cursor: default;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
