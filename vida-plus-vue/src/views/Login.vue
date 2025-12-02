<template>
  <div class="login-container">
    <div class="login-card">
      <!-- Form -->
      <div class="login-left">
        <div class="form-wrapper">
          <h1>Bem-vindo ao <span>VidaPlus</span></h1>
          <p class="subtitle">Entre para continuar</p>

          <form @submit.prevent="handleLogin">
            <div class="input-group">
              <label for="cpf">CPF</label>
              <input
                id="cpf"
                v-model="cpf"
                @input="formatCPF"
                placeholder="000.000.000-00"
                maxlength="14"
                :class="{ invalid: cpfError }"
              />
              <p v-if="cpfError" class="input-error">CPF inválido</p>
            </div>

            <div class="input-group">
              <label for="senha">Senha</label>
              <div class="password-wrapper">
                <input
                  :type="showPassword ? 'text' : 'password'"
                  id="senha"
                  v-model="password"
                  placeholder="Sua senha"
                  :class="{ invalid: passwordError }"
                />
                <button
                  type="button"
                  class="eye"
                  @click="showPassword = !showPassword"
                >
                  <i :class="showPassword ? 'fa-eye-slash' : 'fa-eye'"></i>
                </button>
              </div>
              <p v-if="passwordError" class="input-error">
                Mínimo 6 caracteres
              </p>
            </div>

            <div class="row-between">
              <label class="remember"
                ><input type="checkbox" v-model="remember" /> Lembrar-me</label
              >
              <button type="button" class="link" @click="forgotPassword">
                Esqueci senha
              </button>
            </div>

            <button type="submit" class="btn-primary" :disabled="loading">
              <span v-if="!loading">Entrar</span>
              <span v-else class="loader"></span>
            </button>

            <p v-if="errorMessage" class="error-message">{{ errorMessage }}</p>
            <p v-if="successMessage" class="success-message">
              {{ successMessage }}
            </p>
          </form>
        </div>
      </div>

      <!-- Visual -->
      <div class="login-right">
        <div class="info">
          <i class="fa fa-hospital-o icon"></i>
          <h2>VIDAPLUS</h2>
          <p>Cuidando de quem cria o futuro da saúde</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const cpf = ref('')
const password = ref('')
const remember = ref(false)
const loading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')
const cpfError = ref(false)
const passwordError = ref(false)
const showPassword = ref(false)

const users = [
  { cpf: '000.000.000-00', password: '123456', role: 'paciente' },
  { cpf: '111.111.111-11', password: '123456', role: 'medico' },
  { cpf: '222.222.222-22', password: '123456', role: 'admin' }
]

function formatCPF() {
  let v = cpf.value.replace(/\D/g, '').slice(0, 11)
  v = v.replace(/(\d{3})(\d)/, '$1.$2')
  v = v.replace(/(\d{3})(\d)/, '$1.$2')
  v = v.replace(/(\d{3})(\d{1,2})$/, '$1-$2')
  cpf.value = v
}

async function handleLogin() {
  errorMessage.value = successMessage.value = ''
  cpfError.value = passwordError.value = false

  if (cpf.value.length !== 14) cpfError.value = true
  if (password.value.length < 6) passwordError.value = true
  if (cpfError.value || passwordError.value) return

  loading.value = true

  try {
    await new Promise((r) => setTimeout(r, 800))

    const user = users.find(
      (u) => u.cpf === cpf.value && u.password === password.value
    )
    if (!user) throw new Error('Credenciais incorretas')

    localStorage.setItem('userType', user.role)
    localStorage.setItem(
      'userName',
      user.role === 'admin'
        ? 'Administrador'
        : user.role === 'medico'
        ? 'Dr. João'
        : 'Paciente'
    )
    localStorage.setItem(
      'userAvatar',
      'https://randomuser.me/api/portraits/men/35.jpg'
    )

    window.dispatchEvent(new Event('userTypeChanged'))
    successMessage.value = 'Login realizado!'

    const routes = {
      admin: '/admdashboard',
      medico: '/dashboardmedico',
      paciente: '/dashboard'
    }
    setTimeout(() => router.replace(routes[user.role]), 600)
  } catch (e) {
    errorMessage.value = e.message
  } finally {
    loading.value = false
  }
}

function forgotPassword() {
  successMessage.value = 'Entre em contato com suporte@vidaplus.com'
}
</script>
<style scoped>
/* container geral */
.login-container {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: #f3f7fb;
  padding: 20px;
}

/* cartão central */
.login-card {
  display: flex;
  width: 920px;
  max-width: 100%;
  height: 520px;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 12px 40px rgba(12, 20, 30, 0.12);
  background: #ffffff;
}

/* lado do formulário */
.login-left {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 36px;
  background: #fff;
}

.form-wrapper {
  width: 100%;
  max-width: 420px;
}

h1 {
  font-size: 26px;
  margin: 0 0 6px;
  color: #0b2f66;
  font-weight: 800;
}
h1 span {
  color: #0a66c2;
}
.subtitle {
  color: #6b7280;
  margin-bottom: 20px;
  font-weight: 500;
}

/* inputs */
.input-group {
  margin-bottom: 16px;
}
.input-group label {
  display: block;
  font-weight: 600;
  color: #283046;
  margin-bottom: 6px;
  font-size: 13px;
}
.input-group input {
  width: 100%;
  padding: 11px 14px;
  border-radius: 10px;
  border: 1.6px solid #d7dee9;
  font-size: 14px;
  outline: none;
  transition: border-color 0.18s, box-shadow 0.18s;
  background: #fbfdff;
}
.input-group input:focus {
  border-color: #34b36a;
  box-shadow: 0 4px 10px rgba(34, 179, 106, 0.08);
}
.input-group input.invalid {
  border-color: #f43f5e;
  box-shadow: 0 4px 8px rgba(244, 63, 94, 0.06);
}
.input-error {
  color: #ef4444;
  font-weight: 600;
  margin-top: 6px;
  font-size: 13px;
}

/* senha com ícone */
.password-wrapper {
  position: relative;
}
.eye {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  border: none;
  background: transparent;
  cursor: pointer;
  padding: 6px;
  color: #6b7280;
  font-size: 16px;
}

/* linha entre lembrete e esqueci */
.row-between {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
  font-size: 14px;
}
.remember input {
  margin-right: 8px;
}

/* botões */
.btn-primary {
  width: 100%;
  padding: 12px;
  border-radius: 10px;
  border: none;
  background: linear-gradient(90deg, #0a66c2, #22c55e);
  color: #fff;
  font-weight: 700;
  font-size: 15px;
  cursor: pointer;
  margin-bottom: 12px;
}
.btn-primary:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.btn-google {
  width: 100%;
  padding: 10px;
  border-radius: 10px;
  border: 1px solid #e6eef7;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  font-weight: 600;
  color: #233044;
  cursor: pointer;
}
.btn-google img {
  width: 20px;
  height: 20px;
}

/* mensagens */
.error-message {
  margin-top: 12px;
  color: #ef4444;
  font-weight: 700;
}
.success-message {
  margin-top: 12px;
  color: #16a34a;
  font-weight: 700;
}

/* lado visual */
.login-right {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #2563eb 0%, #10b981 100%);
  color: #fff;
  padding: 32px;
}
.info {
  text-align: center;
  max-width: 320px;
}
.icon {
  font-size: 56px;
  margin-bottom: 18px;
  opacity: 0.95;
}
.info h2 {
  margin: 0 0 8px;
  font-size: 28px;
  font-weight: 900;
  letter-spacing: 1px;
}
.info p {
  margin: 0;
  opacity: 0.95;
  font-weight: 600;
}

/* loader pequeno */
.loader {
  border: 3px solid rgba(255, 255, 255, 0.9);
  border-top: 3px solid transparent;
  border-radius: 50%;
  width: 18px;
  height: 18px;
  animation: spin 1s linear infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* responsivo */
@media (max-width: 880px) {
  .login-card {
    flex-direction: column;
    height: auto;
  }
  .login-right {
    order: -1;
    width: 100%;
    padding: 28px 20px;
  }
  .login-left {
    padding: 22px;
  }
  .form-wrapper {
    max-width: 100%;
  }
}
</style>
