<template>
  <div>
    <!-- Sidebar -->
    <Sidebar
      :isOpen="sidebarOpen"
      @toggle="sidebarOpen = !sidebarOpen"
      v-if="showSidebar"
    />

    <!-- Botão toggle sidebar no mobile -->
    <button
      v-if="showSidebar && isMobile"
      class="toggle-sidebar-btn"
      @click="sidebarOpen = !sidebarOpen"
      aria-label="Toggle sidebar"
      :aria-expanded="sidebarOpen.toString()"
    >
      <i class="fa" :class="sidebarOpen ? 'fa-times' : 'fa-bars'"></i>
    </button>

    <!-- Header -->
    <div v-if="showHeader">
      <!-- Navbar dinâmica -->
      <component
        :is="activeNavbar"
        :key="userType"
        :sidebar-open="sidebarOpen"
        :is-mobile="isMobile"
        :user-name="userName"
        :user-avatar="userAvatar"
        :notifications="notifications"
        @toggle-sidebar="sidebarOpen = !sidebarOpen"
        @logout="handleLogout"
      />
    </div>

    <!-- Overlay para mobile -->
    <div
      v-if="sidebarOpen && isMobile"
      class="overlay"
      @click="sidebarOpen = false"
      tabindex="-1"
      aria-hidden="true"
    ></div>

    <!-- Main content -->
    <main
      class="main-content"
      :class="{
        'no-header': !showHeader,
        'sidebar-closed': !sidebarOpen && !isMobile
      }"
    >
      <RouterView />
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Sidebar from './components/Sidebar.vue'
import MedicoNavbar from './components/MedicoNavbar.vue'
import ClienteNavbar from './components/ClienteNavbar.vue'

const route = useRoute()
const router = useRouter()

// Sidebar e header
const showSidebar = ref(true)
const showHeader = ref(true)
const sidebarOpen = ref(true)

// Estado do usuário (inicializa a partir do localStorage)
const userType = ref(localStorage.getItem('userType') || 'paciente')
const userName = ref(localStorage.getItem('userName') || 'Usuário')
const userAvatar = ref(
  localStorage.getItem('userAvatar') ||
    'https://randomuser.me/api/portraits/men/32.jpg'
)

// Navbar dinâmica
const activeNavbar = computed(() => {
  return userType.value === 'medico' ? MedicoNavbar : ClienteNavbar
})

// Notificações (exemplo)
const notifications = ref([
  'Consulta marcada para amanhã às 14h',
  'Seu exame foi liberado',
  'Atualização do sistema disponível'
])

// Responsividade
const windowWidth = ref(window.innerWidth)
const isMobile = computed(() => windowWidth.value <= 900)
function updateWindowWidth() {
  windowWidth.value = window.innerWidth
}

// Observadores
watch(isMobile, (mobile) => {
  sidebarOpen.value = !mobile
})

watch(
  () => route.path,
  (newPath) => {
    const hideOnRoutes = ['/login']
    const isHidden = hideOnRoutes.includes(newPath.toLowerCase())
    showSidebar.value = !isHidden
    showHeader.value = !isHidden
    sidebarOpen.value = !isMobile.value
  },
  { immediate: true }
)

// --- Sincronizar dados do usuário quando localStorage muda ---
function syncUserData() {
  userType.value = localStorage.getItem('userType') || 'paciente'
  userName.value = localStorage.getItem('userName') || 'Usuário'
  userAvatar.value =
    localStorage.getItem('userAvatar') ||
    'https://randomuser.me/api/portraits/men/32.jpg'
}

// Função logout centralizada (emitida pelos navbars via @logout)
function handleLogout() {
  // limpa localStorage
  localStorage.removeItem('userType')
  localStorage.removeItem('userName')
  localStorage.removeItem('userAvatar')

  // reseta estado local
  userType.value = 'paciente'
  userName.value = 'Usuário'
  userAvatar.value = 'https://randomuser.me/api/portraits/men/32.jpg'

  // informa o app que mudou (garante que todos que escutam atualizem)
  window.dispatchEvent(new Event('userTypeChanged'))

  router.push('/login')
}

// Montagem / desmontagem
onMounted(() => {
  // responsividade
  window.addEventListener('resize', updateWindowWidth)
  // escuta mudanças de userType (disparadas no login/logout)
  window.addEventListener('userTypeChanged', syncUserData)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', updateWindowWidth)
  window.removeEventListener('userTypeChanged', syncUserData)
})
</script>

<style scoped>
/* Overlay quando menu aberto no mobile */
.overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 50;
}

/* Botão toggle sidebar no mobile */
.toggle-sidebar-btn {
  position: fixed;
  top: 15px;
  left: 15px;
  z-index: 60;
  background: transparent;
  border: none;
  color: #1976d2;
  font-size: 1.8rem;
  cursor: pointer;
  user-select: none;
}

/* Main content */
.main-content {
  margin-top: 60px;
  margin-left: 220px;
  padding: 24px;
  min-height: calc(100vh - 60px);
  background: #f7f8fa;
  transition: margin-left 0.3s ease;
}

.main-content.no-header {
  margin-top: 0;
}

.main-content.sidebar-closed {
  margin-left: 60px;
}

/* Mobile */
@media (max-width: 900px) {
  .main-content,
  .main-content.sidebar-closed {
    margin-left: 0 !important;
    padding: 16px !important;
  }
}
</style>
