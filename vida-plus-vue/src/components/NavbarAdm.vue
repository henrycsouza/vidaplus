<template>
  <nav class="navbar">
    <!-- Botão mobile -->
    <button @click="$emit('toggle-sidebar')" class="menu-toggle">
      <i class="fas fa-bars"></i>
    </button>

    <!-- Logo -->
    <router-link to="/admwindow" class="logo">
      <img src="/logo.svg" alt="Vida+" class="logo-img" />
      <span class="logo-text">Vida<span class="plus">+</span> Admin</span>
    </router-link>

    <div class="nav-spacer"></div>

    <!-- User Menu -->
    <div class="user-menu" ref="userMenu">
      <div class="user-trigger" @click="toggleDropdown">
        <img :src="userAvatar" alt="Admin" class="avatar" />
        <div class="user-info">
          <span class="user-name">{{ userName }}</span>
          <span class="user-role">Administrador</span>
        </div>
        <i class="fas fa-chevron-down" :class="{ open: dropdownOpen }"></i>
      </div>

      <!-- Dropdown -->
      <transition name="fade">
        <div v-if="dropdownOpen" class="dropdown" @click.stop>
          <router-link
            to="/perfil"
            class="dropdown-item"
            @click="closeDropdown"
          >
            <i class="fas fa-user"></i> Meu Perfil
          </router-link>
          <router-link
            to="/configuracoes"
            class="dropdown-item"
            @click="closeDropdown"
          >
            <i class="fas fa-cog"></i> Configurações
          </router-link>
          <div class="dropdown-divider"></div>
          <div class="dropdown-item logout" @click="handleLogout">
            <i class="fas fa-sign-out-alt"></i> Sair
          </div>
        </div>
      </transition>
    </div>
  </nav>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useRouter } from 'vue-router'

const props = defineProps(['userName', 'userAvatar'])
const emit = defineEmits(['logout', 'toggle-sidebar'])
const router = useRouter()

const dropdownOpen = ref(false)
const userMenu = ref(null)

// Funções do dropdown
const toggleDropdown = () => {
  dropdownOpen.value = !dropdownOpen.value
}

const closeDropdown = () => {
  dropdownOpen.value = false
}

const handleLogout = () => {
  closeDropdown()
  emit('logout')
}

// Fecha ao clicar fora (o segredo está aqui!)
const handleClickOutside = (event) => {
  if (userMenu.value && !userMenu.value.contains(event.target)) {
    closeDropdown()
  }
}

// Lifecycle
onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 70px;
  background: #ffffff;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  align-items: center;
  padding: 0 24px;
  z-index: 999;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
}

.menu-toggle {
  display: none;
  background: none;
  border: none;
  font-size: 24px;
  color: #475569;
  cursor: pointer;
  padding: 8px;
  border-radius: 8px;
}

.menu-toggle:hover {
  background: #f1f5f9;
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
  font-weight: 800;
  font-size: 20px;
  color: #1e293b;
}

.logo-img {
  height: 40px;
  width: auto;
}
.logo-text {
  white-space: nowrap;
}
.plus {
  color: #8b5cf6;
  font-size: 24px;
}

.nav-spacer {
  flex: 1;
}

.user-menu {
  position: relative;
  ref: userMenu; /* importante! */
}

.user-trigger {
  display: flex;
  align-items: center;
  gap: 12px;
  background: #f8fafc;
  padding: 10px 16px;
  border-radius: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 1px solid #e2e8f0;
}

.user-trigger:hover {
  background: #e0e7ff;
  border-color: #8b5cf6;
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(139, 92, 246, 0.15);
}

.avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid #8b5cf6;
}

.user-info {
  text-align: left;
  line-height: 1.3;
}

.user-name {
  font-weight: 600;
  color: #1e293b;
  font-size: 15px;
}

.user-role {
  font-size: 12px;
  color: #64748b;
  font-weight: 500;
}

.fa-chevron-down {
  font-size: 14px;
  color: #94a3b8;
  transition: transform 0.3s ease;
}

.fa-chevron-down.open {
  transform: rotate(180deg);
}

.dropdown {
  position: absolute;
  top: 78px;
  right: 0;
  background: white;
  min-width: 220px;
  border-radius: 16px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.15);
  overflow: hidden;
  border: 1px solid #e2e8f0;
  animation: slideDown 0.3s ease;
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 20px;
  color: #475569;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.2s;
  text-decoration: none;
  cursor: pointer;
}

.dropdown-item:hover {
  background: #f8f9fa;
  color: #1e293b;
}

.dropdown-item.logout {
  color: #ef4444;
  border-top: 1px solid #e2e8f0;
}

.dropdown-item.logout:hover {
  background: #fee2e2;
}

.dropdown-divider {
  height: 1px;
  background: #e2e8f0;
  margin: 4px 0;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Mobile */
@media (max-width: 768px) {
  .menu-toggle {
    display: block;
  }
  .logo-text {
    display: none;
  }
  .user-info {
    display: none;
  }
  .user-trigger {
    padding: 8px;
    background: transparent;
    border: none;
  }
  .user-trigger:hover {
    background: #f1f5f9;
    transform: none;
    box-shadow: none;
  }
  .avatar {
    width: 38px;
    height: 38px;
  }
}
</style>
