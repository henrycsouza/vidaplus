<template>
  <header class="navbar">
    <!-- Lado direito -->
    <div class="navbar-right">
      <!-- Notificações -->
      <div class="notifications" @click="toggleNotifications" tabindex="0">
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
      <div class="profile" @click="toggleProfile" tabindex="0">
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
  </header>
</template>

<script setup>
import { ref, onMounted } from 'vue'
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
  unreadCount.value = 0
}

function goTo(route) {
  profileOpen.value = false
  router.push('/' + route)
}

function logout() {
  router.push('/login')
}

function addNotification(message) {
  const now = new Date()
  const formatted =
    now.toLocaleDateString('pt-BR') +
    ' ' +
    now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  notifications.value.unshift({
    message,
    date: formatted
  })
  unreadCount.value++
}

onMounted(() => {
  addNotification('Consulta marcada amanhã às 14h')
  addNotification('Exame liberado')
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
  color: #333;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
}

.navbar-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.profile {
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
}

.dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  background: white;
  color: #333;
  list-style: none;
  padding: 8px 0;
  margin: 4px 0 0 0;
  border-radius: 8px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
  width: 220px;
  z-index: 200;
}

.dropdown li {
  padding: 10px 16px;
  cursor: pointer;
  font-size: 14px;
}

.dropdown li:hover {
  background: #81818162;
  color: white;
}

.notifications {
  position: relative;
  cursor: pointer;
  font-size: 20px;
}

.badge {
  position: absolute;
  top: -6px;
  right: -6px;
  background: red;
  color: white;
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 50%;
}

.notification-date {
  display: block;
  font-size: 11px;
  color: #666;
  margin-top: 4px;
}

.empty {
  text-align: center;
  padding: 10px;
  font-size: 13px;
  color: #777;
}
</style>
