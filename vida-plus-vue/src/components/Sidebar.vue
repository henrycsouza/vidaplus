<template>
  <div v-if="!isLoginPage">
    <!-- Botão toggle para mobile -->
    <button
      class="toggle-btn"
      v-if="isMobile"
      @click="toggleSidebar"
      aria-label="Toggle Sidebar"
      :aria-expanded="isOpen.toString()"
      aria-controls="sidebar"
    >
      <i class="fa" :class="isOpen ? 'fa-times' : 'fa-bars'"></i>
    </button>

    <!-- Sidebar -->
    <aside
      id="sidebar"
      class="sidebar"
      :class="{ open: isOpen || !isMobile }"
      role="navigation"
      aria-label="Main Navigation"
    >
      <div class="logo" tabindex="0">
        <i class="fa fa-heartbeat" v-if="isMobile" aria-hidden="true"></i>
        <span v-else class="logo-text">VidaPlus</span>
      </div>

      <nav>
        <router-link
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="nav-item"
          active-class="active"
          exact-active-class="active"
          @click.native="handleNavClick"
          @mouseenter="hoveredItem = item.to"
          @mouseleave="hoveredItem = null"
          :aria-current="$route.path === item.to ? 'page' : false"
        >
          <i :class="item.icon" class="icon" aria-hidden="true"></i>
          <span class="label">{{ item.label }}</span>
        </router-link>
      </nav>
    </aside>
  </div>
</template>

<script>
export default {
  data() {
    return {
      hoveredItem: null,
      isMobile: false,
      isOpen: false,
      userType: 'paciente',

      // Itens de navegação do paciente
      navItemsPatient: [
        { to: '/dashboard', icon: 'fa fa-home', label: 'Dashboard' },
        { to: '/doctors', icon: 'fa fa-calendar', label: 'Doutores' },
        { to: '/mensagens', icon: 'fa fa-envelope', label: 'Mensagens' },
        {
          to: '/tomarremedio',
          icon: 'fa-solid fa-prescription-bottle-medical',
          label: 'Remédios'
        },
        { to: '/configuracao', icon: 'fa fa-cog', label: 'Configuração' }
      ],

      // Itens de navegação do doutor
      navItemsDoctor: [
        { to: '/dashboardmedico', icon: 'fa fa-home', label: 'Dashboard' },
        { to: '/pacientes', icon: 'fa fa-users', label: 'Pacientes' },
        { to: '/agenda', icon: 'fa fa-calendar', label: 'Agenda' },
        { to: '/mensagemmedico', icon: 'fa fa-envelope', label: 'Mensagens' },
        { to: '/configuracaomedico', icon: 'fa fa-cog', label: 'Configuração' }
      ]
    }
  },
  computed: {
    isLoginPage() {
      return this.$route.path === '/login'
    },
    navItems() {
      return this.userType === 'medico'
        ? this.navItemsDoctor
        : this.navItemsPatient
    }
  },
  mounted() {
    // Lê o tipo de usuário do login
    this.userType = localStorage.getItem('userType') || 'paciente'
    this.updateViewport()
    window.addEventListener('resize', this.updateViewport)
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.updateViewport)
  },
  methods: {
    updateViewport() {
      this.isMobile = window.innerWidth <= 900
      this.isOpen = !this.isMobile
    },
    toggleSidebar() {
      this.isOpen = !this.isOpen
    },
    handleNavClick() {
      if (this.isMobile) this.isOpen = false
    }
  }
}
</script>

<style scoped>
.sidebar {
  width: 220px;
  background-color: #1976d2;
  color: #fff;
  height: 100vh;
  display: flex;
  flex-direction: column;
  padding: 0;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.08);
  position: fixed;
  top: 0;
  left: 0;
  z-index: 1000;
  transform: translateX(0);
  transition: transform 0.3s ease;
  overflow-y: auto;
}
.sidebar:not(.open) {
  transform: translateX(-100%);
}
.logo {
  font-size: 2rem;
  font-weight: 700;
  letter-spacing: 0.15em;
  padding: 24px 0 32px 24px;
  display: flex;
  align-items: center;
  gap: 8px;
  outline: none;
}
.logo:focus {
  box-shadow: 0 0 0 3px #fff;
  border-radius: 4px;
}
.logo i {
  font-size: 2.2rem;
}
nav {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-left: 8px;
  padding-bottom: 24px;
}
.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 24px;
  border-radius: 8px;
  color: #fff;
  text-decoration: none;
  font-size: 1.1rem;
  font-weight: 500;
  transition: background-color 0.2s, color 0.2s;
  outline-offset: 2px;
}
.nav-item:hover,
.nav-item.active {
  background-color: #fff;
  color: #1976d2;
  font-weight: 700;
}
.icon {
  font-size: 1.3rem;
}
.label {
  display: inline;
}

/* Toggle Button */
.toggle-btn {
  position: fixed;
  top: 15px;
  left: 15px;
  background: transparent;
  border: none;
  color: #1976d2;
  font-size: 1.8rem;
  z-index: 1100;
  cursor: pointer;
  user-select: none;
}
.toggle-btn:focus,
.nav-item:focus {
  outline: 3px solid #4f46e5;
  outline-offset: 2px;
}

/* Responsive */
@media (max-width: 900px) {
  .sidebar {
    width: 220px;
  }
  .label {
    font-size: 0.85rem;
  }
  .nav-item {
    padding: 10px 20px;
    gap: 8px;
  }
}
@media (max-width: 600px) {
  .label {
    font-size: 0.85rem !important;
    white-space: nowrap;
  }
  .sidebar {
    width: 260px;
  }
  .nav-item {
    padding: 10px 20px;
    gap: 8px;
  }
}
</style>
