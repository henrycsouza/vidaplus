<template>
  <div class="medication-container">
    <h1 class="page-title">💊 Minhas Medicações</h1>

    <!-- Loader -->
    <div v-if="loading" class="loader"></div>

    <!-- Lista de medicações -->
    <div v-else>
      <div v-for="med in medications" :key="med.id" class="med-card">
        <!-- Foto da medicação -->
        <img
          v-if="med.image"
          :src="med.image"
          :alt="`Foto do medicamento ${med.name}`"
          class="med-image"
        />

        <div class="med-info">
          <h2>{{ med.name }}</h2>
          <p class="med-desc">{{ med.description }}</p>
          <p class="med-dosage"><strong>Dosagem:</strong> {{ med.dosage }}</p>
        </div>

        <!-- Ação -->
        <button
          class="action-btn"
          @click="markAsTaken(med)"
          :disabled="med.taken"
        >
          {{ med.taken ? '✅ Tomado' : 'Marcar como tomado' }}
        </button>
      </div>

      <!-- Caso não tenha medicação -->
      <p v-if="medications.length === 0" class="empty">
        Nenhuma medicação cadastrada.
      </p>
    </div>

    <!-- Histórico -->
    <section v-if="history.length > 0" class="history">
      <h2>📜 Histórico de medicações tomadas</h2>
      <ul>
        <li v-for="(med, index) in history" :key="index">
          <span>{{ med.name }}</span> —
          <small>{{ med.date }}</small>
        </li>
      </ul>
    </section>

    <!-- Mensagens de feedback -->
    <transition name="fade">
      <p v-if="successMessage" class="success">{{ successMessage }}</p>
    </transition>
    <transition name="fade">
      <p v-if="errorMessage" class="error">{{ errorMessage }}</p>
    </transition>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const loading = ref(true)
const medications = ref([])
const successMessage = ref('')
const errorMessage = ref('')
const history = ref([])

// Simula carregamento das medicações
onMounted(async () => {
  try {
    await new Promise((resolve) => setTimeout(resolve, 1200)) // Simula API
    medications.value = [
      {
        id: 1,
        name: 'Paracetamol',
        description: 'Analgésico para dor de cabeça e febre.',
        dosage: '500mg - 1x a cada 8h',
        image: '/paracetamol.webp',
        taken: false
      },
      {
        id: 2,
        name: 'Amoxicilina',
        description: 'Antibiótico para infecções bacterianas.',
        dosage: '500mg - 1x a cada 12h',
        image: '/amoxicilina.webp',
        taken: false
      }
    ]
  } catch {
    errorMessage.value = 'Erro ao carregar medicações.'
  } finally {
    loading.value = false
  }
})

// Marca como tomada
function markAsTaken(med) {
  if (!med || med.taken) return
  med.taken = true
  const now = new Date().toLocaleString('pt-BR')
  history.value.unshift({ name: med.name, date: now })
  successMessage.value = `${med.name} marcado como tomado!`
  setTimeout(() => (successMessage.value = ''), 3000)
}
</script>

<style scoped>
/* ===== Container ===== */
.medication-container {
  padding: 2rem 1rem;
  max-width: 800px;
  margin: 0 auto;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.page-title {
  text-align: center;
  margin-bottom: 2rem;
  font-size: 1.8rem;
  font-weight: 700;
  color: #1e293b;
}

/* ===== Loader ===== */
.loader {
  border: 6px solid #e2e8f0;
  border-top: 6px solid #4f46e5;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  animation: spin 1s linear infinite;
  margin: 3rem auto;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* ===== Card ===== */
.med-card {
  display: flex;
  align-items: center;
  background: white;
  padding: 1.2rem;
  margin-bottom: 1rem;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  gap: 1rem;
  transition: transform 0.2s ease;
}

.med-card:hover {
  transform: translateY(-3px);
}

.med-image {
  border-radius: 10px;
  width: 90px;
  height: 90px;
  object-fit: cover;
}

.med-info {
  flex: 1;
}

.med-info h2 {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 600;
  color: #1e293b;
}

.med-desc {
  color: #475569;
  font-size: 0.9rem;
  margin: 0.3rem 0;
}

.med-dosage {
  font-size: 0.85rem;
  color: #64748b;
}

/* ===== Botão ===== */
.action-btn {
  background: #4f46e5;
  color: white;
  border: none;
  padding: 0.6rem 1rem;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 500;
  transition: all 0.3s;
}

.action-btn:hover:not(:disabled) {
  background: #4338ca;
  transform: scale(1.05);
}

.action-btn:disabled {
  background: #94a3b8;
  cursor: not-allowed;
}

/* ===== Histórico ===== */
.history {
  margin-top: 2rem;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  padding: 1rem;
  border-radius: 10px;
}

.history h2 {
  font-size: 1.2rem;
  margin-bottom: 0.8rem;
  color: #1e293b;
}

.history ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.history li {
  padding: 0.5rem 0;
  font-size: 0.9rem;
  color: #334155;
  border-bottom: 1px solid #e2e8f0;
}
.history li:last-child {
  border-bottom: none;
}

/* ===== Feedback ===== */
.success,
.error {
  text-align: center;
  margin-top: 1rem;
  font-weight: 500;
}

.success {
  color: #16a34a;
}

.error {
  color: #dc2626;
}

/* ===== Responsividade ===== */
@media (max-width: 600px) {
  .med-card {
    flex-direction: column;
    text-align: center;
  }

  .med-image {
    width: 100%;
    max-width: 200px;
    height: auto;
  }

  .action-btn {
    width: 100%;
    margin-top: 0.8rem;
  }
}

/* ===== Animations ===== */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.5s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
