<template>
  <!-- BOTÃO MOBILE -->
  <button
    v-if="isMobile && !sidebarOpen"
    @click="sidebarOpen = true"
    class="mobile-toggle"
    aria-label="Abrir menu"
  >
    <i class="fas fa-bars"></i>
  </button>

  <!-- SIDEBAR -->
  <aside
    class="admin-sidebar"
    :class="{ open: isOpen, mobile: isMobile }"
    v-if="shouldShow"
  >
    <button
      v-if="isMobile"
      @click="sidebarOpen = false"
      class="close-btn"
      aria-label="Fechar"
    >
      <i class="fas fa-times"></i>
    </button>

    <div class="logo">
      <div class="logo-icon">
        <i class="fa fa-user-shield"></i>
      </div>
      <span>Admin</span>
    </div>

    <nav>
      <router-link
        v-for="(item, i) in navItems"
        :key="item.to"
        :to="item.to"
        class="nav-item"
        :style="{ '--delay': i * 0.05 + 's' }"
        @click="handleNavClick"
      >
        <div class="icon-wrapper">
          <i :class="item.icon"></i>
        </div>
        <span class="label">{{ item.label }}</span>
        <div class="active-bar"></div>
      </router-link>
    </nav>
  </aside>

  <!-- OVERLAY -->
  <div
    v-if="sidebarOpen && isMobile"
    class="overlay"
    @click="sidebarOpen = false"
  ></div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'

const sidebarOpen = ref(false)
const windowWidth = ref(window.innerWidth)
const isMobile = computed(() => windowWidth.value <= 900)

const isOpen = computed(() => !isMobile.value || sidebarOpen.value)
const shouldShow = computed(() => isOpen.value)

const navItems = [
  { to: '/admdashboard', icon: 'fa fa-home', label: 'Dashboard' },
  { to: '/adm-medicos', icon: 'fa fa-user-md', label: 'Médicos' },
    { to: '/adm-pacientes', icon: 'fa fa-users', label: 'Pacientes' },
  { to: '/adm-horarios', icon: 'fa fa-clock', label: 'Horários' },
  {
    to: '/adm-agendamentos',
    icon: 'fa fa-calendar-check',
    label: 'Agendamentos'
  },
  { to: '/adm-config', icon: 'fa fa-cog', label: 'Configurações' }
]

const handleNavClick = () => {
  if (isMobile.value) {
    setTimeout(() => (sidebarOpen.value = false), 150)
  }
}

const handleResize = () => {
  windowWidth.value = window.innerWidth
  if (!isMobile.value) sidebarOpen.value = true
}

onMounted(() => {
  window.addEventListener('resize', handleResize)
  handleResize()
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
/* SIDEBAR */
.admin-sidebar {
  position: fixed;
  top: 0;
  left: 0;
  width: 260px;
  height: 100vh;
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
  color: #e2e8f0;
  z-index: 1000;
  box-shadow: 4px 0 20px rgba(0, 0, 0, 0.15);
  transition: transform 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
  transform: translateX(-100%);
}

.admin-sidebar.open {
  transform: translateX(0);
}

/* PC: SEMPRE ABERTA */
@media (min-width: 901px) {
  .admin-sidebar {
    transform: translateX(0) !important;
  }
}

/* BOTÃO TOGGLE */
.mobile-toggle {
  position: fixed;
  top: 16px;
  left: 16px;
  width: 48px;
  height: 48px;
  background: #087c55;
  color: white;
  border: none;
  border-radius: 14px;
  font-size: 1.4rem;
  cursor: pointer;
  z-index: 1100;
  box-shadow: 0 4px 15px rgba(8, 124, 85, 0.3);
  transition: all 0.3s ease;
}

.mobile-toggle:hover {
  transform: scale(1.1);
}

/* FECHAR */
.close-btn {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 36px;
  height: 36px;
  background: rgba(255, 255, 255, 0.1);
  color: #e2e8f0;
  border: none;
  border-radius: 10px;
  font-size: 1.2rem;
  cursor: pointer;
  backdrop-filter: blur(8px);
}

.close-btn:hover {
  background: #ef4444;
}

/* LOGO */
.logo {
  padding: 24px;
  display: flex;
  align-items: center;
  gap: 12px;
  font-weight: 700;
  font-size: 1.3rem;
}

.logo-icon {
  width: 44px;
  height: 44px;
  background: #087c55;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.6rem;
  color: white;
}

/* NAV */
nav {
  padding: 16px 12px;
  flex: 1;
}
.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  margin: 4px 8px;
  border-radius: 12px;
  color: #94a3b8;
  text-decoration: none;
  font-weight: 500;
  position: relative;
  overflow: hidden;
  opacity: 0;
  transform: translateX(-16px);
  animation: fadeInLeft 0.5s ease forwards;
  animation-delay: var(--delay);
}

@keyframes fadeInLeft {
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.nav-item:hover {
  color: white;
  background: rgba(255, 255, 255, 0.1);
}
.nav-item.active {
  background: linear-gradient(135deg, #087c55, #0d9d61);
  color: white;
  font-weight: 600;
}

.icon-wrapper {
  width: 36px;
  height: 36px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.active-bar {
  position: absolute;
  left: 0;
  top: 50%;
  width: 4px;
  height: 0;
  background: white;
  border-radius: 2px;
  transform: translateY(-50%);
  transition: height 0.3s ease;
}

.nav-item.active .active-bar {
  height: 28px;
}

/* OVERLAY */
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(6px);
  z-index: 900;
  cursor: pointer;
}
</style>
