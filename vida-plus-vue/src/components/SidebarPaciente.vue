<template>
  <div v-if="!isLoginPage">
    <!-- Botão Mobile -->
    <button
      v-if="isMobile"
      class="mobile-toggle"
      @click="toggleSidebar"
      aria-label="Menu"
      :aria-expanded="isOpen"
    >
      <i class="fas" :class="isOpen ? 'fa-times' : 'fa-bars'"></i>
    </button>

    <!-- Sidebar -->
    <aside
      id="sidebar"
      class="sidebar"
      :class="{ open: isOpen || !isMobile }"
      role="navigation"
      aria-label="Navegação principal"
    >
      <!-- Logo -->
      <div class="logo">
        <i class="fas fa-stethoscope"></i>
        <span>{{ logoText }}</span>
      </div>

      <!-- Navegação -->
      <nav class="nav">
        <router-link
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="nav-link"
          active-class="active"
          exact-active-class="active"
          @click="handleNavClick"
        >
          <i :class="item.icon"></i>
          <span>{{ item.label }}</span>
          <span class="active-bar"></span>
        </router-link>
      </nav>
    </aside>

    <!-- Overlay mobile -->
    <div
      v-if="isMobile && isOpen"
      class="sidebar-overlay"
      @click="isOpen = false"
    ></div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const isMobile = ref(false)
const isOpen = ref(false)

// REATIVO: atualiza automaticamente quando muda no localStorage
const userType = computed(() => localStorage.getItem('userType') || 'paciente')

// Logo muda conforme o tipo de usuário
const logoText = computed(() =>
  userType.value === 'medico' ? 'VidaPlus Médico' : 'VidaPlus Paciente'
)

// Itens do menu — agora 100% dinâmicos
const navItems = computed(() => {
  if (userType.value === 'medico') {
    return [
      {
        to: '/dashboardmedico',
        icon: 'fas fa-tachometer-alt',
        label: 'Dashboard'
      },
      { to: '/pacientes', icon: 'fas fa-users', label: 'Pacientes' },
      { to: '/agenda', icon: 'fas fa-calendar-check', label: 'Agenda' },
      {
        to: '/atendimentos',
        icon: 'fas fa-clipboard-list',
        label: 'Atendimentos'
      },
      { to: '/mensagemmedico', icon: 'fas fa-envelope', label: 'Mensagens' },
      { to: '/configuracaomedico', icon: 'fas fa-cog', label: 'Configurações' }
    ]
  }

  // Menu do PACIENTE
  return [
    { to: '/dashboard', icon: 'fas fa-home', label: 'Início' },
    { to: '/doctors', icon: 'fas fa-user-md', label: 'Meus Médicos' },
    { to: '/mensagens', icon: 'fas fa-envelope', label: 'Mensagens' },
    {
      to: '/tomarremedio',
      icon: 'fas fa-prescription-bottle-alt',
      label: 'Remédios'
    },
    { to: '/configuracao', icon: 'fas fa-cog', label: 'Configurações' }
  ]
})

const isLoginPage = computed(
  () => route.path === '/login' || route.path === '/'
)

function updateViewport() {
  const mobile = window.innerWidth <= 992
  isMobile.value = mobile
  if (!mobile) isOpen.value = true
}

function toggleSidebar() {
  isOpen.value = !isOpen.value
}

function handleNavClick() {
  if (isMobile.value) isOpen.value = false
}

// REATIVO: observa mudanças no localStorage (troca de conta)
watch(
  () => localStorage.getItem('userType'),
  (newVal) => {
    if (newVal !== userType.value) {
      // Força reatividade e redireciona para dashboard correto
      if (newVal === 'medico') {
        if (
          route.path.startsWith('/dashboard') &&
          !route.path.includes('medico')
        ) {
          router.replace('/dashboardmedico')
        }
      } else {
        if (
          route.path.includes('medico') ||
          route.path.includes('pacientes') ||
          route.path.includes('agenda')
        ) {
          router.replace('/dashboard')
        }
      }
    }
  }
)

onMounted(() => {
  updateViewport()
  window.addEventListener('resize', updateViewport)

  // Garante que ao logar como paciente não fique com menu de médico
  if (userType.value === 'paciente' && route.path.includes('medico')) {
    router.replace('/dashboard')
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', updateViewport)
})
</script>

<style scoped>
/* === MESMO ESTILO PROFISSIONAL DE ANTES (só melhorei um detalhe) === */
.sidebar {
  position: fixed;
  top: 0;
  left: 0;
  width: 260px;
  height: 100vh;
  background: white;
  border-right: 1px solid #e2e8f0;
  z-index: 9999 !important;
  box-shadow: 0 0 30px rgba(0, 0, 0, 0.08);
  transition: transform 0.32s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  flex-direction: column;
}

@media (max-width: 992px) {
  .sidebar {
    transform: translateX(-100%);
  }
  .sidebar.open {
    transform: translateX(0);
  }
}

@media (min-width: 993px) {
  .sidebar {
    transform: translateX(0) !important;
  }
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 24px 20px;
  font-size: 1.35rem;
  font-weight: 700;
  color: #1e293b;
  border-bottom: 1px solid #f1f5f9;
  background: #f8fafc;
}

.logo i {
  font-size: 1.8rem;
  color: #2563eb;
}

.nav {
  flex: 1;
  padding: 16px 0;
}

.nav-link {
  position: relative;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 20px;
  color: #475569;
  text-decoration: none;
  font-weight: 500;
  transition: all 0.2s ease;
}

.nav-link:hover {
  background: #f8fafc;
  color: #2563eb;
}

.nav-link.active {
  color: #2563eb;
  background: #ebf4ff;
  font-weight: 600;
}

.nav-link i {
  font-size: 1.25rem;
  width: 24px;
  text-align: center;
}

.active-bar {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 4px;
  background: #2563eb;
  border-radius: 0 4px 4px 0;
  opacity: 0;
  transition: opacity 0.2s;
}

.nav-link.active .active-bar {
  opacity: 1;
}

.mobile-toggle {
  position: fixed;
  top: 18px;
  left: 18px;
  z-index: 10000 !important;
  background: white;
  color: #2563eb;
  border: 1px solid #e2e8f0;
  width: 48px;
  height: 48px;
  border-radius: 12px;
  font-size: 1.4rem;
  cursor: pointer;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
  transition: all 0.2s;
}

.mobile-toggle:hover {
  background: #2563eb;
  color: white;
  transform: translateY(-2px);
}

.sidebar-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 9998;
}
</style>
