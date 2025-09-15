<template>
  <div class="profile-dropdown" ref="dropdownRef" @click="toggleOpen">
    <div
      class="profile-info"
      tabindex="0"
      role="button"
      aria-haspopup="true"
      :aria-expanded="open.toString()"
    >
      <img
        src="https://randomuser.me/api/portraits/men/32.jpg"
        alt="Usuário"
        class="avatar"
      />
      <span class="username" v-show="!isMobile">Usuário</span>
      <i class="fa fa-caret-down dropdown-icon" aria-hidden="true"></i>
    </div>

    <ul v-if="open" class="dropdown-menu" role="menu">
      <li role="menuitem" tabindex="0" @click.stop="action('profile')">
        Perfil
      </li>
      <li role="menuitem" tabindex="0" @click.stop="action('settings')">
        Configurações
      </li>
      <li role="menuitem" tabindex="0" @click.stop="action('logout')">Sair</li>
    </ul>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, computed } from 'vue'

const open = ref(false)
const dropdownRef = ref(null)

const isMobile = computed(() => window.innerWidth <= 900)

function toggleOpen() {
  open.value = !open.value
}

function closeDropdown(event) {
  if (dropdownRef.value && !dropdownRef.value.contains(event.target)) {
    open.value = false
  }
}

function action(type) {
  open.value = false
  switch (type) {
    case 'profile':
      alert('Ir para Perfil')
    case 'settings':
      alert('Ir para Configurações')
      break
    case 'logout':
      alert('Fazer logout')
      break
  }
}

onMounted(() => {
  document.addEventListener('click', closeDropdown)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', closeDropdown)
})
</script>

<style scoped>
.profile-dropdown {
  position: relative;
  cursor: pointer;
  user-select: none;
}

.profile-info {
  display: flex;
  align-items: center;
  gap: 8px;
  outline: none;
}

.profile-info:focus {
  outline: 3px solid #4f46e5;
  outline-offset: 2px;
}

.avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
}

.username {
  font-size: 16px;
  white-space: nowrap;
}

.dropdown-icon {
  font-size: 0.8rem;
  margin-left: 4px;
}

.dropdown-menu {
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  background: white;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
  border-radius: 6px;
  list-style: none;
  padding: 8px 0;
  margin: 0;
  width: 160px;
  z-index: 200;
}

.dropdown-menu li {
  padding: 10px 20px;
  font-size: 1rem;
  color: #333;
  cursor: pointer;
  user-select: none;
}

.dropdown-menu li:hover,
.dropdown-menu li:focus {
  background-color: #1976d2;
  color: white;
  outline: none;
}
</style>
