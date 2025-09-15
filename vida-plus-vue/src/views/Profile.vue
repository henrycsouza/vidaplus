<template>
  <div class="profile-page">
    <h1>Perfil do Usuário</h1>

    <div class="profile-info">
      <img :src="user.photo" alt="Foto do usuário" class="avatar-large" />
      <form @submit.prevent="saveProfile" class="profile-form">
        <label>
          Nome:
          <input type="text" v-model="user.name" required />
        </label>

        <label>
          Email:
          <input type="email" v-model="user.email" required />
        </label>

        <div class="buttons">
          <button type="submit">Salvar</button>
          <button type="button" @click="goBack">Voltar</button>
        </div>
      </form>
    </div>

    <div v-if="message" class="message">{{ message }}</div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// Dados iniciais mockados, substitua pela sua API/estado global
const user = ref({
  photo: 'https://randomuser.me/api/portraits/men/32.jpg',
  name: 'Usuario',
  email: 'usuario@example.com'
})

const message = ref('')

function saveProfile() {
  // Aqui normalmente você faria uma requisição pra salvar
  // No demo, só exibe mensagem por 2s
  message.value = 'Perfil salvo com sucesso!'
  setTimeout(() => (message.value = ''), 2000)
}

function goBack() {
  router.back()
}
</script>

<style scoped>
.profile-page {
  max-width: 480px;
  margin: 30px auto;
  padding: 24px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.05);
  font-family: Arial, sans-serif;
  color: #222;
}

h1 {
  text-align: center;
  margin-bottom: 24px;
}

.profile-info {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.avatar-large {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  margin-bottom: 24px;
  object-fit: cover;
  border: 3px solid #1976d2;
}

.profile-form {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

label {
  display: flex;
  flex-direction: column;
  font-weight: 600;
  font-size: 1rem;
  color: #444;
}

input[type='text'],
input[type='email'] {
  padding: 8px 12px;
  font-size: 1rem;
  border: 1px solid #ccc;
  border-radius: 4px;
  margin-top: 6px;
  transition: border-color 0.3s ease;
}

input[type='text']:focus,
input[type='email']:focus {
  border-color: #1976d2;
  outline: none;
}

.buttons {
  display: flex;
  justify-content: space-between;
  gap: 10px;
}

button {
  flex: 1;
  padding: 10px 0;
  font-size: 1rem;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  color: white;
  background-color: #1976d2;
  transition: background-color 0.3s ease;
}

button[type='button'] {
  background-color: #555;
}

button:hover {
  background-color: #0d47a1;
}

button[type='button']:hover {
  background-color: #333;
}

.message {
  margin-top: 20px;
  text-align: center;
  color: green;
  font-weight: 600;
}
</style>
