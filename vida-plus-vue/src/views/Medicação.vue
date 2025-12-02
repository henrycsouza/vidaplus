<template>
  <div class="medicacoes-page">
    <header class="page-header">
      <h1>Minhas Medicações</h1>
      <p class="subtitle">Gerencie e acompanhe suas doses diárias</p>
    </header>

    <!-- Loader -->
    <div v-if="loading" class="loader-wrapper">
      <div class="loader"></div>
    </div>

    <!-- Lista de Medicações -->
    <div v-else class="medications-grid">
      <div
        v-for="med in medications"
        :key="med.id"
        class="med-card"
        :class="{ taken: med.taken }"
      >
        <div class="card-header-bar"></div>

        <div class="med-content">
          <div class="med-info">
            <h3>{{ med.name }}</h3>
            <p class="dosage">{{ med.dosage }}</p>
            <p class="description">{{ med.description }}</p>
          </div>

          <div class="med-status">
            <div v-if="med.taken" class="taken-badge">Tomado hoje</div>
            <button v-else @click="markAsTaken(med)" class="btn-mark">
              Marcar como tomado
            </button>
          </div>
        </div>
      </div>

      <!-- Estado vazio -->
      <div v-if="medications.length === 0" class="empty-state">
        <div class="empty-icon">Pill</div>
        <p>Nenhuma medicação cadastrada no momento.</p>
      </div>
    </div>

    <!-- Histórico -->
    <section v-if="history.length" class="history-section">
      <h2>Histórico de Doses Tomadas</h2>
      <div class="history-list">
        <div v-for="(item, i) in history" :key="i" class="history-item">
          <div class="pill">Pill</div>
          <div class="info">
            <strong>{{ item.name }}</strong>
            <small>{{ item.date }}</small>
          </div>
        </div>
      </div>
    </section>

    <!-- Toast -->
    <transition name="toast">
      <div v-if="toast.show" class="toast" :class="toast.type">
        {{ toast.message }}
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const loading = ref(true)
const medications = ref([])
const history = ref([])
const toast = ref({ show: false, message: '', type: 'success' })

onMounted(async () => {
  await new Promise((r) => setTimeout(r, 1000))

  medications.value = [
    {
      id: 1,
      name: 'Paracetamol 750mg',
      description: 'Para dor de cabeça e febre',
      dosage: '1 comprimido a cada 8 horas',
      taken: false
    },
    {
      id: 2,
      name: 'Amoxicilina 500mg',
      description: 'Antibiótico — completar 7 dias',
      dosage: '1 cápsula a cada 12 horas',
      taken: true
    },
    {
      id: 3,
      name: 'Losartana 50mg',
      description: 'Controle da hipertensão',
      dosage: '1 comprimido por dia, pela manhã',
      taken: false
    }
  ]

  loading.value = false
})

function markAsTaken(med) {
  if (med.taken) return
  med.taken = true

  const now = new Date().toLocaleString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: 'short'
  })

  history.value.unshift({
    name: med.name,
    date: `Hoje às ${now.split(',')[1]}`
  })

  toast.value = {
    show: true,
    message: `${med.name} marcado como tomado!`,
    type: 'success'
  }

  setTimeout(() => (toast.value.show = false), 3000)
}
</script>

<style scoped>
/* === SEU DESIGN ORIGINAL 100% MANTIDO === */
.medicacoes-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #f0f9ff 0%, #e0e7ff 100%);
  padding: 2rem;
  font-family: 'Inter', sans-serif;
}

.page-header {
  text-align: center;
  margin-bottom: 3rem;
}

.page-header h1 {
  font-size: 2.8rem;
  font-weight: 900;
  margin: 0 0 0.5rem;
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.subtitle {
  color: #64748b;
  font-size: 1.2rem;
  font-weight: 500;
}

/* Loader (mantido) */
.loader-wrapper {
  display: flex;
  justify-content: center;
  padding: 4rem 0;
}
.loader {
  width: 60px;
  height: 60px;
  border: 5px solid #e2e8f0;
  border-top-color: #8b5cf6;
  border-radius: 50%;
  animation: spin 1s ease-in-out infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* Grid */
.medications-grid {
  max-width: 1100px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
  gap: 2rem;
}

/* Card */
.med-card {
  background: white;
  border-radius: 24px;
  overflow: hidden;
  box-shadow: 0 15px 50px rgba(0, 0, 0, 0.1);
  transition: all 0.4s ease;
}
.med-card:hover {
  transform: translateY(-10px);
  box-shadow: 0 25px 70px rgba(0, 0, 0, 0.16);
}

.card-header-bar {
  height: 6px;
  background: linear-gradient(90deg, #8b5cf6, #ec4899);
}
.med-card.taken .card-header-bar {
  background: linear-gradient(90deg, #10b981, #059669);
}

.med-content {
  padding: 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1.5rem;
}

/* ============================================= */
/* CORREÇÃO FINAL E DEFINITIVA – MOBILE 100% CENTRALIZADO */
/* ============================================= */
@media (max-width: 768px) {
  /* Força o card inteiro a ficar centralizado na tela */
  .medications-grid {
    padding: 0 1rem;
    justify-items: center;
  }

  .med-card {
    width: 100%;
    max-width: 380px; /* largura máxima confortável no celular */

    margin-right: 80px;
  }

  /* Dentro do card: vira coluna e centraliza tudo */
  .med-content {
    flex-direction: column !important;
    align-items: center !important;
    justify-content: center !important;
    text-align: center;
    padding: 1.8rem 1.5rem !important;
    gap: 1.5rem;
  }

  .med-info {
    width: 100%;
  }

  /* Botão e badge ficam centralizados e com largura controlada */
  .btn-mark,
  .taken-badge {
    width: 100% !important;
    max-width: 260px !important;
    margin: 0 auto !important;
    display: block !important;
  }
}

/* Botão roxo/rosa original (mantido) */
.btn-mark {
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  color: white;
  border: none;
  padding: 0.9rem 1.8rem;
  border-radius: 14px;
  font-weight: 700;
  font-size: 0.95rem;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-mark:hover {
  transform: translateY(-3px);
  box-shadow: 0 10px 30px rgba(139, 92, 246, 0.4);
}

/* Badge tomado hoje (mantido) */
.taken-badge {
  background: #ecfdf5;
  color: #059669;
  padding: 0.8rem 1.4rem;
  border-radius: 12px;
  font-weight: 700;
  font-size: 0.95rem;
  border: 2px solid #10b981;
}

/* Resto do seu estilo original (empty, history, toast) mantido 100% */
.empty-state,
.history-section {
  text-align: center;
  max-width: 800px;
  margin: 4rem auto;
  color: #94a3b8;
}

.history-section h2 {
  font-size: 1.8rem;
  font-weight: 800;
  margin-bottom: 1.5rem;
  background: linear-gradient(135deg, #10b981, #059669);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

/* Toast mantido */
.toast {
  position: fixed;
  bottom: 30px;
  left: 50%;
  transform: translateX(-50%);
  background: linear-gradient(135deg, #10b981, #059669);
  color: white;
  padding: 1rem 2rem;
  border-radius: 16px;
  font-weight: 600;
  box-shadow: 0 15px 40px rgba(16, 185, 129, 0.4);
  z-index: 10000;
}
</style>
