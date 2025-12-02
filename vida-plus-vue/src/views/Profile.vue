<template>
  <div class="profile-page">
    <header class="page-header">
      <h1>Meu Perfil</h1>
      <p class="subtitle">Atualize suas informações e foto pessoal</p>
    </header>

    <div class="profile-card">
      <div class="card-header-bar"></div>

      <!-- Upload + Avatar -->
      <div class="avatar-wrapper">
        <div class="avatar-container">
          <img
            :src="previewPhoto || user.photo"
            alt="Sua foto"
            class="avatar"
          />

          <!-- Área de Upload (clicável + drag & drop) -->
          <label for="photo-upload" class="upload-overlay">
            <span class="upload-text">Alterar Foto</span>
          </label>
          <input
            id="photo-upload"
            type="file"
            accept="image/*"
            @change="onFileChange"
            class="file-input"
          />
        </div>

        <!-- Instrução pequena -->
        <p class="upload-hint">Clique ou arraste uma imagem</p>
      </div>

      <!-- Formulário -->
      <form @submit.prevent="saveProfile" class="profile-form">
        <div class="form-group">
          <label for="name">Nome Completo</label>
          <input
            id="name"
            v-model="user.name"
            type="text"
            required
            placeholder="Seu nome completo"
          />
        </div>

        <div class="form-group">
          <label for="email">E-mail</label>
          <input
            id="email"
            v-model="user.email"
            type="email"
            required
            placeholder="seu@email.com"
          />
        </div>

        <div class="actions">
          <button
            type="submit"
            class="btn save"
            :disabled="saving || uploading"
          >
            <span v-if="uploading">Enviando foto...</span>
            <span v-else-if="saving">Salvando...</span>
            <span v-else>Salvar Alterações</span>
          </button>
          <button type="button" class="btn back" @click="goBack">Voltar</button>
        </div>
      </form>
    </div>

    <!-- Toast Premium -->
    <transition name="toast">
      <div v-if="toast.show" class="toast" :class="toast.type">
        {{ toast.message }}
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// Dados do usuário
const user = ref({
  photo: 'https://randomuser.me/api/portraits/men/32.jpg',
  name: 'João Silva',
  email: 'joao.silva@exemplo.com'
})

// Preview da nova foto (antes de salvar)
const previewPhoto = ref('')
const uploading = ref(false)
const saving = ref(false)
const toast = ref({ show: false, message: '', type: 'success' })

// Quando seleciona ou arrasta uma foto
function onFileChange(e) {
  const file = e.target.files[0] || e.dataTransfer?.files[0]
  if (!file) return

  // Validação básica
  if (!file.type.startsWith('image/')) {
    showToast('Por favor, selecione uma imagem válida.', 'error')
    return
  }
  if (file.size > 5 * 1024 * 1024) {
    // 5MB
    showToast('A imagem deve ter no máximo 5MB.', 'error')
    return
  }

  uploading.value = true

  const reader = new FileReader()
  reader.onload = (event) => {
    previewPhoto.value = event.target.result
    uploading.value = false
    showToast('Foto carregada! Clique em "Salvar" para confirmar.', 'success')
  }
  reader.onerror = () => {
    uploading.value = false
    showToast('Erro ao carregar a imagem.', 'error')
  }
  reader.readAsDataURL(file)
}

// Permitir drag & drop na área toda do avatar
function handleDrop(e) {
  e.preventDefault()
  onFileChange(e)
}
function handleDragOver(e) {
  e.preventDefault()
  e.currentTarget.classList.add('dragover')
}
function handleDragLeave(e) {
  e.currentTarget.classList.remove('dragover')
}

async function saveProfile() {
  if (saving.value || uploading.value) return
  saving.value = true

  // Simula upload + salvamento no servidor
  await new Promise((r) => setTimeout(r, 1600))

  // Salva a nova foto (em produção você enviaria para o backend aqui)
  if (previewPhoto.value) {
    user.value.photo = previewPhoto.value
    previewPhoto.value = '' // limpa preview
  }

  saving.value = false
  showToast('Perfil e foto atualizados com sucesso!')
}

function goBack() {
  router.back()
}

function showToast(message, type = 'success') {
  toast.value = { show: true, message, type }
  setTimeout(() => (toast.value.show = false), type === 'error' ? 5000 : 4000)
}
</script>

<style scoped>
.profile-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #f0f9ff 0%, #e0e7ff 100%);
  padding: 2rem;
  font-family: 'Inter', sans-serif;
}

.page-header {
  text-align: center;
  margin-bottom: 3.5rem;
}
.page-header h1 {
  font-size: 3.2rem;
  font-weight: 900;
  margin: 0 0 0.8rem;
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
.subtitle {
  font-size: 1.3rem;
  color: #64748b;
  font-weight: 500;
}

.profile-card {
  max-width: 560px;
  margin: 0 auto;
  background: white;
  border-radius: 32px;
  overflow: hidden;
  box-shadow: 0 25px 70px rgba(0, 0, 0, 0.15);
}
.card-header-bar {
  height: 10px;
  background: linear-gradient(90deg, #8b5cf6, #ec4899);
}

.avatar-wrapper {
  padding: 2.5rem 0 1rem;
  text-align: center;
}
.avatar-container {
  position: relative;
  display: inline-block;
  cursor: pointer;
}
.avatar {
  width: 170px;
  height: 170px;
  border-radius: 50%;
  object-fit: cover;
  border: 8px solid white;
  box-shadow: 0 15px 40px rgba(139, 92, 246, 0.4);
  transition: all 0.3s ease;
}
.avatar-container:hover .avatar {
  transform: scale(1.05);
}

/* Overlay de upload */
.upload-overlay {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: rgba(139, 92, 246, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s;
  cursor: pointer;
  backdrop-filter: blur(4px);
}
.avatar-container:hover .upload-overlay,
.avatar-container.dragover .upload-overlay {
  opacity: 1;
}
.upload-text {
  color: white;
  font-weight: 700;
  font-size: 1rem;
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.4);
}

.file-input {
  position: absolute;
  inset: 0;
  opacity: 0;
  cursor: pointer;
}

.upload-hint {
  margin-top: 1rem;
  color: #94a3b8;
  font-size: 0.95rem;
}

/* Formulário */
.profile-form {
  padding: 0 2.8rem 3rem;
}
.form-group {
  margin-bottom: 1.8rem;
}
.form-group label {
  display: block;
  font-weight: 700;
  color: #374151;
  margin-bottom: 0.6rem;
}
.form-group input {
  width: 100%;
  padding: 1rem 1.2rem;
  border: 2px solid #e2e8f0;
  border-radius: 16px;
  font-size: 1.05rem;
  background: #f8faff;
  transition: all 0.3s;
}
.form-group input:focus {
  outline: none;
  border-color: #8b5cf6;
  background: white;
  box-shadow: 0 0 0 4px rgba(139, 92, 246, 0.2);
}

.actions {
  display: flex;
  gap: 1.2rem;
  margin-top: 1rem;
}
.btn {
  flex: 1;
  padding: 1.1rem;
  border: none;
  border-radius: 18px;
  font-weight: 700;
  font-size: 1.05rem;
  cursor: pointer;
  transition: all 0.3s;
}
.btn.save {
  background: linear-gradient(135deg, #10b981, #059669);
  color: white;
}
.btn.save:hover:not(:disabled) {
  transform: translateY(-4px);
  box-shadow: 0 15px 35px rgba(16, 185, 129, 0.5);
}
.btn.save:disabled {
  background: #94a3b8;
  cursor: not-allowed;
}
.btn.back {
  background: #e2e8f0;
  color: #475569;
}
.btn.back:hover {
  background: #cbd5e1;
}

/* Toast */
.toast {
  position: fixed;
  bottom: 30px;
  left: 50%;
  transform: translateX(-50%);
  padding: 1.2rem 2.5rem;
  border-radius: 18px;
  color: white;
  font-weight: 700;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.4);
  z-index: 10000;
  animation: slideUp 0.6s ease;
}
.toast.success {
  background: linear-gradient(135deg, #10b981, #059669);
}
.toast.error {
  background: linear-gradient(135deg, #ef4444, #dc2626);
}
@keyframes slideUp {
  from {
    transform: translate(-50%, 100px);
    opacity: 0;
  }
  to {
    transform: translateX(-50%);
    opacity: 1;
  }
}

/* Responsivo */
@media (max-width: 640px) {
  .actions {
    flex-direction: column;
  }
  .avatar {
    width: 140px;
    height: 140px;
  }
  .page-header h1 {
    font-size: 2.6rem;
  }
}
</style>
