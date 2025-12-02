<template>
  <div class="agendar-page">
    <!-- Cabeçalho -->
    <header class="page-header">
      <h1>Agendar Consulta</h1>
      <p class="subtitle">Escolha o médico e o horário ideal para você</p>
    </header>

    <!-- Pesquisa -->
    <div class="search-container">
      <div class="search-box">
        <i class="fas fa-search"></i>
        <input
          v-model="searchTerm"
          type="text"
          placeholder="Buscar por nome ou especialidade..."
        />
      </div>
      <p class="results-text">
        {{ filteredDoctors.length }} médico{{
          filteredDoctors.length !== 1 ? 's' : ''
        }}
        disponível{{ filteredDoctors.length !== 1 ? 's' : '' }}
      </p>
    </div>

    <!-- Loader -->
    <div v-if="loading" class="loader-wrapper">
      <div class="loader"></div>
    </div>

    <!-- Lista de médicos -->
    <div v-else class="doctors-grid">
      <article
        v-for="doctor in filteredDoctors"
        :key="doctor.id"
        class="doctor-card"
      >
        <!-- Barra colorida -->
        <div class="header-bar"></div>

        <!-- Foto (agora 100% segura) -->
        <div class="avatar">
          <img :src="doctor.image" :alt="`Foto de ${doctor.name}`" />
        </div>

        <!-- Informações -->
        <h3 class="doctor-name">{{ doctor.name }}</h3>
        <p class="specialty">{{ doctor.specialty }}</p>

        <!-- Horários -->
        <div class="hours">
          <button
            v-for="hour in doctor.availableHours"
            :key="hour"
            class="hour-btn"
            :class="{
              selected: selectedHour === hour && selectedDoctor === doctor.id
            }"
            @click="selectTime(doctor.id, hour)"
          >
            {{ hour }}
          </button>
        </div>

        <!-- Botão Confirmar -->
        <button
          class="confirm-btn"
          :class="{ active: selectedDoctor === doctor.id && selectedHour }"
          :disabled="!(selectedDoctor === doctor.id && selectedHour)"
          @click="scheduleAppointment(doctor)"
        >
          <i class="fas fa-calendar-check"></i>
          {{
            selectedDoctor === doctor.id && selectedHour
              ? 'Confirmar Horário'
              : 'Selecione um horário'
          }}
        </button>
      </article>

      <!-- Nenhum resultado -->
      <div v-if="filteredDoctors.length === 0" class="empty-state">
        <div class="empty-icon">Stethoscope</div>
        <h3>Nenhum médico encontrado</h3>
        <p>Tente outra especialidade ou nome.</p>
      </div>
    </div>

    <!-- Toast -->
    <transition name="fade">
      <div v-if="toast.show" class="toast success">
        <i class="fas fa-check-circle"></i>
        {{ toast.message }}
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

const searchTerm = ref('')
const selectedDoctor = ref(null)
const selectedHour = ref(null)
const loading = ref(true)
const toast = ref({ show: false, message: '' })

const doctors = ref([])

const filteredDoctors = computed(() => {
  if (!searchTerm.value.trim()) return doctors.value
  const term = searchTerm.value.toLowerCase()
  return doctors.value.filter(
    (doc) =>
      doc.name.toLowerCase().includes(term) ||
      doc.specialty.toLowerCase().includes(term)
  )
})

onMounted(async () => {
  await new Promise((r) => setTimeout(r, 1200))

  doctors.value = [
    {
      id: 1,
      name: 'Dr. João Silva',
      specialty: 'Cardiologista',
      image: 'https://randomuser.me/api/portraits/men/32.jpg',
      availableHours: ['08:00', '09:30', '11:00', '14:00']
    },
    {
      id: 2,
      name: 'Dra. Maria Souza',
      specialty: 'Dermatologista',
      image: 'https://randomuser.me/api/portraits/women/44.jpg',
      availableHours: ['10:00', '14:30', '16:00', '17:30']
    },
    {
      id: 3,
      name: 'Dr. Carlos Eduardo',
      specialty: 'Neurologista',
      image: 'https://randomuser.me/api/portraits/men/67.jpg',
      availableHours: ['09:00', '10:30', '15:00']
    },
    {
      id: 4,
      name: 'Dra. Ana Paula Lima',
      specialty: 'Pediatra',
      image: 'https://randomuser.me/api/portraits/women/68.jpg',
      availableHours: ['08:30', '10:00', '13:30', '15:30']
    },
    {
      id: 5,
      name: 'Dr. Ricardo Alves',
      specialty: 'Ortopedista',
      image: 'https://randomuser.me/api/portraits/men/55.jpg',
      availableHours: ['11:30', '14:00', '16:30']
    },
    {
      id: 6,
      name: 'Dra. Juliana Ribeiro',
      specialty: 'Ginecologista',
      image: 'https://randomuser.me/api/portraits/women/27.jpg',
      availableHours: ['09:00', '11:30', '14:00', '17:00']
    }
  ]

  loading.value = false
})

function selectTime(doctorId, hour) {
  selectedDoctor.value = doctorId
  selectedHour.value = hour
}

function scheduleAppointment(doctor) {
  if (!selectedHour.value) return

  toast.value = {
    show: true,
    message: `Consulta agendada!\n${doctor.name} — ${selectedHour.value}`
  }

  // Limpa seleção
  selectedDoctor.value = null
  selectedHour.value = null

  setTimeout(() => (toast.value.show = false), 4000)
}
</script>

<style scoped>
/* ===== Layout geral ===== */
.agendar-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #f0f9ff 0%, #e0e7ff 100%);
  padding: 2rem;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
}

/* Cabeçalho */
.page-header {
  text-align: center;
  margin-bottom: 3rem;
}
.page-header h1 {
  font-size: 3rem;
  font-weight: 900;
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
.subtitle {
  font-size: 1.25rem;
  color: #64748b;
  margin-top: 0.5rem;
}

/* Pesquisa */
.search-container {
  max-width: 680px;
  margin: 0 auto 3rem;
}
.search-box {
  display: flex;
  align-items: center;
  background: white;
  border-radius: 20px;
  padding: 1rem 1.5rem;
  box-shadow: 0 15px 40px rgba(139, 92, 246, 0.15);
}
.search-box i {
  color: #8b5cf6;
  margin-right: 1rem;
  font-size: 1.3rem;
}
.search-box input {
  border: none;
  outline: none;
  flex: 1;
  font-size: 1.1rem;
  color: #1e293b;
}
.search-box input::placeholder {
  color: #94a3b8;
}

.results-text {
  text-align: center;
  margin-top: 1rem;
  color: #64748b;
  font-weight: 600;
}

/* Loader */
.loader-wrapper {
  display: flex;
  justify-content: center;
  padding: 6rem 0;
}
.loader {
  width: 70px;
  height: 70px;
  border: 6px solid #e2e8f0;
  border-top-color: #8b5cf6;
  border-radius: 50%;
  animation: spin 1s ease-in-out infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* Grid de médicos */
.doctors-grid {
  max-width: 1240px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
  gap: 2.5rem;
}

/* Card */
.doctor-card {
  background: white;
  border-radius: 28px;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.12);
  text-align: center;
  transition: transform 0.4s ease;
}
.doctor-card:hover {
  transform: translateY(-16px);
}

/* Barra superior */
.header-bar {
  height: 8px;
  background: linear-gradient(90deg, #8b5cf6, #ec4899);
}

/* Foto – AQUI ESTÁ O SEGREDO (100% dentro do círculo) */
.avatar {
  width: 140px;
  height: 140px;
  border-radius: 50%;
  overflow: hidden;
  margin: 2px auto 1.5rem;
  border: 8px solid white;
  box-shadow: 0 15px 40px rgba(139, 92, 246, 0.35);
  background: white;
}
.avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

/* Textos */
.doctor-name {
  font-size: 1.5rem;
  font-weight: 800;
  color: #1e293b;
  margin: 0 0 0.4rem;
}
.specialty {
  font-size: 1.15rem;
  font-weight: 700;
  color: #8b5cf6;
  margin-bottom: 1.8rem;
}

/* Horários */
.hours {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.9rem;
  padding: 0 1.8rem 1.8rem;
}
.hour-btn {
  padding: 1rem;
  border: 2px solid #e0e7ff;
  border-radius: 16px;
  background: #f8faff;
  color: #64748b;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
}
.hour-btn:hover {
  border-color: #8b5cf6;
  background: #eef2ff;
  color: #6d28d9;
}
.hour-btn.selected {
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  color: white;
  border-color: transparent;
  transform: scale(1.08);
  box-shadow: 0 10px 30px rgba(139, 92, 246, 0.4);
}

/* Botão Confirmar */
.confirm-btn {
  width: calc(100% - 3.6rem);
  margin: 0 1.8rem 1.8rem;
  padding: 1.3rem;
  border: none;
  border-radius: 18px;
  font-size: 1.1rem;
  font-weight: 800;
  color: white;
  background: #cbd5e1;
  cursor: not-allowed;
  transition: all 0.4s ease;
}
.confirm-btn.active {
  background: linear-gradient(135deg, #10b981, #059669);
  cursor: pointer;
}
.confirm-btn.active:hover {
  transform: translateY(-6px);
  box-shadow: 0 20px 50px rgba(16, 185, 129, 0.5);
}

/* Empty state */
.empty-state {
  grid-column: 1 / -1;
  text-align: center;
  padding: 6rem 2rem;
  color: #94a3b8;
}
.empty-icon {
  font-size: 5.5rem;
  margin-bottom: 1rem;
  opacity: 0.7;
}

/* Toast */
.toast {
  position: fixed;
  bottom: 30px;
  left: 50%;
  transform: translateX(-50%);
  background: linear-gradient(135deg, #10b981, #059669);
  color: white;
  padding: 1.2rem 2.5rem;
  border-radius: 18px;
  font-weight: 700;
  box-shadow: 0 20px 50px rgba(16, 185, 129, 0.5);
  z-index: 10000;
  display: flex;
  align-items: center;
  gap: 1rem;
  animation: slideUp 0.6s ease;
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
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.4s;
}
.fade-leave-to {
  opacity: 0;
}

/* Responsivo */
@media (max-width: 640px) {
  .doctors-grid {
    grid-template-columns: 1fr;
  }
  .page-header h1 {
    font-size: 2.5rem;
  }
  .hours {
    grid-template-columns: 1fr 1fr;
  }

  .search-box input {
    font-size: 1.02rem; 
    padding: 0.1rem 0; 
  }

  .search-box i {
    font-size: 1.25rem;
    margin-right: 0.7rem;
  }
}
</style>
