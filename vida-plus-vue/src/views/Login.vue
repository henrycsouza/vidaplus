<template>
  <div class="login-wrapper">
    <div class="login-card" role="main" aria-labelledby="login-title">
      <!-- Logo hospital -->
      <div class="logo">
        <i class="fa-solid fa-hospital-user"></i>
      </div>

      <h1 id="login-title" class="login-title">VidaPlus</h1>
      <p class="login-subtitle">Entre na sua conta para continuar</p>

      <form @submit.prevent="handleLogin" novalidate>
        <!-- CPF -->
        <div class="form-group">
          <label for="cpf">CPF</label>
          <input
            id="cpf"
            type="text"
            v-model="cpf"
            @input="formatCPF"
            placeholder="000.000.000-00"
            maxlength="14"
            :class="{ invalid: cpfError }"
            autocomplete="off"
            autofocus
            aria-describedby="cpf-error"
            :aria-invalid="cpfError ? 'true' : 'false'"
          />
          <p v-if="cpfError" id="cpf-error" class="input-error">CPF inválido</p>
        </div>

        <!-- Senha -->
        <div class="form-group password-group">
          <label for="password">Senha</label>
          <div class="password-wrapper">
            <input
              :type="showPassword ? 'text' : 'password'"
              id="password"
              v-model="password"
              placeholder="Sua senha"
              :class="{ invalid: passwordError }"
              autocomplete="current-password"
              aria-describedby="password-error"
              :aria-invalid="passwordError ? 'true' : 'false'"
            />
            <button
              type="button"
              class="password-toggle"
              @click="showPassword = !showPassword"
              :aria-label="showPassword ? 'Ocultar senha' : 'Mostrar senha'"
            >
              <i v-if="showPassword" class="fa-solid fa-eye-slash"></i>
              <i v-else class="fa-solid fa-eye"></i>
            </button>
          </div>
          <p v-if="passwordError" id="password-error" class="input-error">
            Senha inválida
          </p>
        </div>

        <!-- Lembrar -->
        <div class="remember-container">
          <input type="checkbox" id="remember" v-model="remember" />
          <label for="remember">Lembrar-me</label>
        </div>

        <!-- Botão -->
        <button
          type="submit"
          class="login-btn"
          :disabled="loading"
          aria-busy="loading"
          aria-live="polite"
        >
          <span v-if="!loading">Entrar</span>
          <span
            v-else
            class="loader"
            role="status"
            aria-label="Carregando"
          ></span>
        </button>

        <!-- Mensagens -->
        <p v-if="errorMessage" class="error-message" role="alert">
          {{ errorMessage }}
        </p>
        <p v-if="successMessage" class="success-message" role="alert">
          {{ successMessage }}
        </p>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const cpf = ref('')
const password = ref('')
const remember = ref(false)
const loading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')
const cpfError = ref(false)
const passwordError = ref(false)
const showPassword = ref(false)

const router = useRouter()

// Usuários exemplo
const users = [
  { cpf: '000.000.000-00', password: '123456', role: 'paciente' },
  { cpf: '111.111.111-11', password: '123456', role: 'medico' }
]

function formatCPF() {
  let v = cpf.value.replace(/\D/g, '')
  if (v.length > 11) v = v.slice(0, 11)
  v = v.replace(/(\d{3})(\d)/, '$1.$2')
  v = v.replace(/(\d{3})(\d)/, '$1.$2')
  v = v.replace(/(\d{3})(\d{1,2})$/, '$1-$2')
  cpf.value = v
}

async function handleLogin() {
  errorMessage.value = ''
  successMessage.value = ''
  cpfError.value = false
  passwordError.value = false

  if (cpf.value.length !== 14) cpfError.value = true
  if (password.value.length < 6) passwordError.value = true
  if (cpfError.value || passwordError.value) return

  loading.value = true
  try {
    await new Promise((resolve) => setTimeout(resolve, 1200))

    const user = users.find(
      (u) => u.cpf === cpf.value && u.password === password.value
    )

    if (!user) {
      errorMessage.value = 'Credenciais incorretas.'
      return
    }

    // salva role + dados básicos no localStorage
    localStorage.setItem('userType', user.role)

    if (user.role === 'medico') {
      localStorage.setItem('userName', 'Dr. João da Silva')
      localStorage.setItem(
        'userAvatar',
        'https://randomuser.me/api/portraits/men/45.jpg'
      )
      successMessage.value = 'Login médico realizado! Redirecionando...'
      // notifica App.vue para sincronizar imediatamente
      window.dispatchEvent(new Event('userTypeChanged'))
      setTimeout(() => router.push('/dashboardmedico'), 1200)
    } else {
      localStorage.setItem('userName', 'Paciente')
      localStorage.setItem(
        'userAvatar',
        'https://randomuser.me/api/portraits/women/32.jpg'
      )
      successMessage.value = 'Login paciente realizado! Redirecionando...'
      window.dispatchEvent(new Event('userTypeChanged'))
      setTimeout(() => router.push('/dashboard'), 1200)
    }
  } catch {
    errorMessage.value = 'Erro no login. Tente novamente.'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
* {
  box-sizing: border-box;
}
.login-wrapper {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #2563eb 0%, #1e3a8a 100%);
  padding: 1rem;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  color: #222;
  animation: fadeIn 0.8s ease-in-out;
}
.login-card {
  background: #fff;
  padding: 2.5rem 3rem;
  border-radius: 18px;
  max-width: 400px;
  width: 100%;
  box-shadow: 0 12px 35px rgba(0, 0, 0, 0.25);
  text-align: center;
}
.logo {
  font-size: 3rem;
  color: #2563eb;
  margin-bottom: 1rem;
}
.login-title {
  font-weight: 900;
  font-size: 2.3rem;
  margin-bottom: 0.3rem;
  color: #2563eb;
}
.login-subtitle {
  font-weight: 500;
  color: #6b7280;
  margin-bottom: 2rem;
}
.form-group {
  margin-bottom: 1.6rem;
  text-align: left;
}
input[type='text'],
input[type='password'] {
  width: 100%;
  padding: 0.85rem 1.2rem;
  font-size: 1.05rem;
  border: 2px solid #ddd;
  border-radius: 12px;
  outline: none;
  font-weight: 500;
  transition: all 0.25s;
}
input:focus {
  border-color: #2563eb;
  box-shadow: 0 0 8px rgba(37, 99, 235, 0.35);
}
input.invalid {
  border-color: #ef4444;
  box-shadow: 0 0 6px rgba(239, 68, 68, 0.4);
}
.input-error {
  color: #ef4444;
  font-weight: 600;
  font-size: 0.85rem;
  margin-top: 0.3rem;
}
.password-group {
  position: relative;
}
.password-wrapper {
  position: relative;
}
.password-toggle {
  position: absolute;
  right: 14px;
  top: 50%;
  transform: translateY(-50%);
  background: transparent;
  border: none;
  cursor: pointer;
  color: #6b7280;
  font-size: 1.3rem;
}
.password-toggle:hover {
  color: #2563eb;
}
.remember-container {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
  color: #4b5563;
  margin-bottom: 1.8rem;
}
.login-btn {
  width: 100%;
  padding: 0.9rem;
  background: linear-gradient(135deg, #2563eb, #1e40af);
  border-radius: 14px;
  border: none;
  font-weight: 800;
  font-size: 1.2rem;
  color: white;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  justify-content: center;
  align-items: center;
}
.login-btn:disabled {
  background: #93c5fd;
  cursor: not-allowed;
}
.login-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, #1d4ed8, #1e40af);
}
.loader {
  border: 3px solid white;
  border-top: 3px solid transparent;
  border-radius: 50%;
  width: 22px;
  height: 22px;
  animation: spin 1s linear infinite;
}
@keyframes spin {
  100% {
    transform: rotate(360deg);
  }
}
.error-message {
  margin-top: 1.2rem;
  font-weight: 700;
  color: #ef4444;
}
.success-message {
  margin-top: 1.2rem;
  font-weight: 700;
  color: #16a34a;
}
@media (max-width: 440px) {
  .login-card {
    padding: 2rem 1.5rem;
  }
  .login-title {
    font-size: 1.9rem;
  }
  .login-btn {
    font-size: 1rem;
  }
}
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
