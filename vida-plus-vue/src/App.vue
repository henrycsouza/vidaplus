<template>
  <div>
    <!-- SIDEBAR -->
    <component
      :is="activeSidebar"
      v-if="showSidebar"
      :key="userType"
      :isOpen="sidebarOpen"
      @toggle="sidebarOpen = !sidebarOpen"
    />

    <!-- BOTÃO MOBILE -->
    <button
      v-if="showSidebar && isMobile"
      class="toggle-sidebar-btn"
      @click="sidebarOpen = !sidebarOpen"
    >
      <i class="fa" :class="sidebarOpen ? 'fa-times' : 'fa-bars'"></i>
    </button>

    <!-- NAVBAR -->
    <component
      v-if="showHeader"
      :is="activeNavbar"
      :key="userType + '-nav'"
      :sidebar-open="sidebarOpen"
      :is-mobile="isMobile"
      :user-name="userName"
      :user-avatar="userAvatar"
      :notifications="notifications"
      @toggle-sidebar="sidebarOpen = !sidebarOpen"
      @logout="handleLogout"
    />

    <!-- OVERLAY MOBILE -->
    <div
      v-if="sidebarOpen && isMobile && showSidebar"
      class="overlay"
      @click="sidebarOpen = false"
    ></div>

    <!-- MAIN -->
    <main
      class="main-content"
      :class="{
        'no-header': !showHeader,
        'sidebar-closed': !sidebarOpen && !isMobile && showSidebar,
        'login-screen': route.path === '/login'
      }"
    >
      <RouterView />
    </main>
  </div>
</template>

<script setup>
import {
  ref,
  computed,
  watch,
  onMounted,
  onBeforeUnmount,
  defineAsyncComponent
} from 'vue'
import { useRoute, useRouter } from 'vue-router'

// COMPONENTES
const SidebarPaciente = defineAsyncComponent(() =>
  import('./components/SidebarPaciente.vue')
)
const SidebarAdm = defineAsyncComponent(() =>
  import('./components/SidebarAdm.vue')
)
const NavbarPaciente = defineAsyncComponent(() =>
  import('./components/NavbarPaciente.vue')
)
const NavbarMedico = defineAsyncComponent(() =>
  import('./components/MedicoNavbar.vue')
)
const NavbarAdm = defineAsyncComponent(() =>
  import('./components/NavbarAdm.vue')
)

const route = useRoute()
const router = useRouter()

// ESTADO DO LAYOUT
const showSidebar = ref(true)
const showHeader = ref(true)
const sidebarOpen = ref(true)
const isMobile = ref(window.innerWidth <= 900)

// USUÁRIO REATIVO
const userType = ref('paciente')
const userName = ref('Usuário')
const userAvatar = ref('https://randomuser.me/api/portraits/men/32.jpg')
const notifications = ref(['Consulta marcada para amanhã', 'Exame liberado'])

// COMPONENTES DINÂMICOS
const activeSidebar = computed(() =>
  userType.value === 'admin' ? SidebarAdm : SidebarPaciente
)

const activeNavbar = computed(() => {
  if (userType.value === 'medico') return NavbarMedico
  if (userType.value === 'admin') return NavbarAdm
  return NavbarPaciente
})

// FUNÇÃO QUE ATUALIZA TUDO EM TEMPO REAL
const updateUser = () => {
  userType.value = localStorage.getItem('userType') || 'paciente'
  userName.value = localStorage.getItem('userName') || 'Usuário'
  userAvatar.value =
    localStorage.getItem('userAvatar') ||
    'https://randomuser.me/api/portraits/men/32.jpg'
}

// WATCHERS
watch(
  () => route.path,
  (path) => {
    const isLogin = path === '/login'
    showSidebar.value = !isLogin
    showHeader.value = !isLogin
    if (!isMobile.value) sidebarOpen.value = !isLogin
  },
  { immediate: true }
)

watch(isMobile, (mobile) => {
  sidebarOpen.value = !mobile
})

// EVENTOS GLOBAIS — ESSAS LINHAS FAZEM FUNCIONAR SEM F5
onMounted(() => {
  updateUser()
  window.addEventListener(
    'resize',
    () => (isMobile.value = window.innerWidth <= 900)
  )
  window.addEventListener('storage', updateUser)
  window.addEventListener('userTypeChanged', updateUser)
})

onBeforeUnmount(() => {
  window.removeEventListener('storage', updateUser)
  window.removeEventListener('userTypeChanged', updateUser)
})

// LOGOUT
const handleLogout = () => {
  localStorage.clear()
  updateUser()
  window.dispatchEvent(new Event('userTypeChanged'))
  router.replace('/login')
}
</script>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 50;
}
.toggle-sidebar-btn {
  position: fixed;
  top: 15px;
  left: 15px;
  z-index: 60;
  background: white;
  border: none;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  font-size: 1.8rem;
  color: #087c55;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.2);
  cursor: pointer;
}
.main-content {
  margin-top: 60px;
  margin-left: 260px;
  padding: 24px;
  min-height: calc(100vh - 60px);
  background: #f7f8fa;
  transition: margin-left 0.3s;
}
.main-content.no-header {
  margin-top: 0;
}
.main-content.sidebar-closed {
  margin-left: 70px;
}
.main-content.login-screen {
  margin: 0 !important;
  padding: 20px;
  background: transparent;
}
@media (max-width: 900px) {
  .main-content {
    margin-left: 0 !important;
    padding: 16px;
  }
}
</style>
