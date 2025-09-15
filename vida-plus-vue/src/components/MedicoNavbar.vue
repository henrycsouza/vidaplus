<template>
  <header class="navbar">
    <div class="navbar-right">
      <!-- Notificações -->
      <div class="icon" ref="notifRef" @click="toggleNotif" tabindex="0">
        <i class="fa fa-bell"></i>
        <span v-if="notifications.length" class="badge">{{
          notifications.length
        }}</span>

        <!-- Dropdown notificações -->
        <ul
          v-if="notifOpen"
          ref="notifDropdown"
          class="dropdown notification-dropdown"
        >
          <li v-for="(notif, i) in notifications" :key="i" @click="markRead(i)">
            {{ notif }}
          </li>
          <li v-if="notifications.length === 0" class="empty">
            Sem notificações
          </li>
        </ul>
      </div>

      <!-- Perfil -->
      <div class="profile" ref="profileRef" @click="toggleProfile" tabindex="0">
        <img :src="userAvatar" alt="Perfil" class="avatar" />
        <span class="username">{{ userName }}</span>
        <i class="fa fa-caret-down"></i>

        <!-- Dropdown perfil -->
        <ul v-if="profileOpen" ref="profileDropdown" class="dropdown">
          <li @click="goTo('perfilmedico')">Perfil</li>
          <li @click="goTo('configuracaomedico')">Configurações</li>
          <li @click="goTo('atendimento')">Meus Atendimentos</li>
          <li @click="logout">Sair</li>
        </ul>
      </div>
    </div>
  </header>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const userName = ref('Dr. João da Silva')
const userAvatar = ref('https://randomuser.me/api/portraits/men/45.jpg')

const notifications = ref([
  'Mensagem do Paciente',
  'Paciente agendou para amanhã às 14h'
])
const notifOpen = ref(false)
const profileOpen = ref(false)

// refs dos elementos
const notifRef = ref(null)
const profileRef = ref(null)
const notifDropdown = ref(null)
const profileDropdown = ref(null)

function toggleNotif() {
  notifOpen.value = !notifOpen.value
  profileOpen.value = false
  if (notifOpen.value) adjustDropdownPosition(notifDropdown, notifRef)
}

function toggleProfile() {
  profileOpen.value = !profileOpen.value
  notifOpen.value = false
  if (profileOpen.value) adjustDropdownPosition(profileDropdown, profileRef)
}

function goTo(route) {
  profileOpen.value = false
  router.push('/' + route)
}

function logout() {
  router.push('/login')
}

function markRead(index) {
  notifications.value.splice(index, 1)
}

// Fechar dropdown ao clicar fora
function handleClickOutside(event) {
  if (
    notifOpen.value &&
    notifRef.value &&
    !notifRef.value.contains(event.target)
  ) {
    notifOpen.value = false
  }
  if (
    profileOpen.value &&
    profileRef.value &&
    !profileRef.value.contains(event.target)
  ) {
    profileOpen.value = false
  }
}

// Ajustar posição do dropdown para não sair da tela
function adjustDropdownPosition(dropdownRef, triggerRef) {
  nextTick(() => {
    if (!dropdownRef.value || !triggerRef.value) return

    const dropdownRect = dropdownRef.value.getBoundingClientRect()
    const overflowRight = dropdownRect.right - window.innerWidth

    if (overflowRight > 0) {
      dropdownRef.value.style.left = `-${overflowRight + 8}px` // 8px de margem
    } else {
      dropdownRef.value.style.left = '0px'
    }
  })
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)

  setTimeout(() => {
    notifications.value.push('Novo paciente enviou documentos')
  }, 5000)

  setTimeout(() => {
    notifications.value.push('Lembrete: reunião médica às 17h')
  }, 10000)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.navbar {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  height: 60px;
  padding: 0 24px;
  background: #abd3fc;
  color: white;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
}

.navbar-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.icon {
  position: relative;
  cursor: pointer;
}

.badge {
  position: absolute;
  top: -6px;
  right: -6px;
  background: #ef4444;
  color: white;
  border-radius: 50%;
  font-size: 0.7rem;
  width: 18px;
  height: 18px;
  display: flex;
  justify-content: center;
  align-items: center;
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

.username {
  font-weight: 500;
  color: white;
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
  width: 200px;
  z-index: 200;
}

.dropdown li {
  padding: 10px 16px;
  cursor: pointer;
}

.dropdown li:hover {
  background: #1976d2;
  color: white;
}

.notification-dropdown {
  width: 260px;
  max-height: 200px;
  overflow-y: auto;
}

.empty {
  padding: 10px 16px;
  text-align: center;
  color: #666;
}
</style>
