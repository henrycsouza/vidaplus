<template>
  <div class="doctors-container" role="main" aria-label="Agendar Consulta">
    <h1 class="page-title">Agendar Consulta</h1>

    <!-- Barra de pesquisa -->
    <div class="search-bar">
      <input
        type="text"
        v-model="searchTerm"
        placeholder="Pesquisar por nome ou especialidade..."
        aria-label="Pesquisar médicos"
      />
      <span class="results-count" aria-live="polite">
        {{ filteredDoctors.length }} resultado(s)
      </span>
    </div>

    <div
      v-if="loading"
      class="loader"
      aria-live="assertive"
      aria-label="Carregando médicos"
    ></div>

    <section v-else>
      <ul
        v-if="filteredDoctors.length"
        class="doctors-list"
        role="list"
        aria-live="polite"
        aria-relevant="additions removals"
      >
        <li
          v-for="doctor in filteredDoctors"
          :key="doctor.id"
          class="doctor-card"
          role="listitem"
          tabindex="0"
          :data-id="doctor.id"
          @keydown.enter.prevent="focusFirstHourBtn(doctor.id)"
          :aria-label="`Dr(a). ${doctor.name}, especialidade: ${doctor.specialty}`"
        >
          <img
            :src="doctor.image"
            :alt="`Foto do Dr(a). ${doctor.name}`"
            class="doctor-img"
            width="100"
            height="100"
          />
          <h2 class="doctor-name">{{ doctor.name }}</h2>
          <p class="specialty">{{ doctor.specialty }}</p>

          <div
            class="hours"
            role="group"
            :aria-label="`Horários disponíveis para Dr(a). ${doctor.name}`"
          >
            <button
              v-for="hour in doctor.availableHours"
              :key="hour"
              class="hour-btn"
              :class="{
                selected: selectedDoctor === doctor.id && selectedHour === hour
              }"
              @click="selectHour(doctor.id, hour)"
              :aria-pressed="
                selectedDoctor === doctor.id && selectedHour === hour
              "
              tabindex="0"
            >
              {{ hour }}
            </button>
          </div>

          <button
            class="confirm-btn"
            :disabled="!canConfirm(doctor.id)"
            @click="confirmAppointment(doctor)"
            :aria-disabled="!canConfirm(doctor.id)"
            aria-label="Confirmar consulta"
          >
            Confirmar
          </button>
        </li>
      </ul>

      <!-- Mensagem de nenhum resultado -->
      <div v-else class="message error" role="alert">
        Nenhum médico encontrado para "<strong>{{ searchTerm }}</strong
        >".
      </div>
    </section>

    <!-- Mensagens -->
    <div
      v-if="successMessage"
      class="message success"
      role="alert"
      tabindex="0"
      @keydown.enter="clearMessages"
    >
      {{ successMessage }}
      <button
        class="close-btn"
        @click="clearMessages"
        aria-label="Fechar mensagem"
      >
        &times;
      </button>
    </div>

    <div
      v-if="errorMessage"
      class="message error"
      role="alert"
      tabindex="0"
      @keydown.enter="clearMessages"
    >
      {{ errorMessage }}
      <button
        class="close-btn"
        @click="clearMessages"
        aria-label="Fechar mensagem"
      >
        &times;
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'

const doctors = ref([])
const searchTerm = ref('')
const selectedDoctor = ref(null)
const selectedHour = ref(null)
const loading = ref(true)
const successMessage = ref('')
const errorMessage = ref('')
let messageTimeout = null

// Filtra médicos em tempo real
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
  try {
    await new Promise((resolve) => setTimeout(resolve, 1200))
    doctors.value = [
      {
        id: 1,
        name: 'João Silva',
        specialty: 'Cardiologista',
        image: 'https://randomuser.me/api/portraits/men/45.jpg',
        availableHours: ['08:00', '09:00', '10:00']
      },
      {
        id: 2,
        name: 'Maria Souza',
        specialty: 'Dermatologista',
        image: 'https://randomuser.me/api/portraits/women/52.jpg',
        availableHours: ['14:00', '15:00', '16:00']
      },
      {
        id: 3,
        name: 'Carlos Eduardo',
        specialty: 'Neurologista',
        image: 'https://randomuser.me/api/portraits/men/60.jpg',
        availableHours: ['09:30', '10:30', '11:30']
      },
      {
        id: 4,
        name: 'Ana Paula',
        specialty: 'Pediatra',
        image: 'https://randomuser.me/api/portraits/women/65.jpg',
        availableHours: ['13:00', '14:00', '15:00']
      },
      {
        id: 5,
        name: 'Ricardo Alves',
        specialty: 'Ortopedista',
        image: 'https://randomuser.me/api/portraits/men/33.jpg',
        availableHours: ['08:30', '09:30', '10:30']
      },
      {
        id: 6,
        name: 'Juliana Ribeiro',
        specialty: 'Ginecologista',
        image: 'https://randomuser.me/api/portraits/women/48.jpg',
        availableHours: ['11:00', '12:00', '13:00']
      }
    ]
  } catch {
    errorMessage.value = 'Erro ao carregar médicos.'
  } finally {
    loading.value = false
  }
})

function selectHour(doctorId, hour) {
  selectedDoctor.value = doctorId
  selectedHour.value = hour
  clearMessages()
}

function canConfirm(doctorId) {
  return selectedDoctor.value === doctorId && !!selectedHour.value
}

function confirmAppointment(doctor) {
  if (!canConfirm(doctor.id)) {
    showError('Selecione um horário antes de confirmar.')
    return
  }
  showSuccess(`Consulta com ${doctor.name} marcada para ${selectedHour.value}.`)
  selectedDoctor.value = null
  selectedHour.value = null
}

function showSuccess(msg) {
  clearMessages()
  successMessage.value = msg
  autoClearMessage()
}

function showError(msg) {
  clearMessages()
  errorMessage.value = msg
  autoClearMessage()
}

function clearMessages() {
  successMessage.value = ''
  errorMessage.value = ''
  if (messageTimeout) {
    clearTimeout(messageTimeout)
    messageTimeout = null
  }
}

function autoClearMessage() {
  messageTimeout = setTimeout(() => {
    clearMessages()
  }, 6000)
}

async function focusFirstHourBtn(doctorId) {
  await nextTick()
  const doctorCard = document.querySelector(
    `.doctor-card[data-id="${doctorId}"]`
  )
  if (!doctorCard) return
  const firstBtn = doctorCard.querySelector('.hour-btn')
  if (firstBtn) firstBtn.focus()
}
</script>

<style scoped>
.search-bar {
  display: flex;
  align-items: center;
  gap: 1rem;
  max-width: 600px;
  margin: 0 auto 2rem;
}

.search-bar input {
  flex: 1;
  padding: 0.6rem 1rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 1rem;
}

.results-count {
  font-size: 0.9rem;
  color: #4b5563;
}

.doctors-container {
  padding: 2rem 1rem;
  max-width: 1100px;
  margin: 0 auto;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  color: #1f2937;
}

.page-title {
  text-align: center;
  margin-bottom: 2rem;
  font-weight: 700;
  font-size: 2rem;
  user-select: none;
}

.loader {
  border: 5px solid #ddd;
  border-top: 5px solid #4f46e5;
  border-radius: 50%;
  width: 48px;
  height: 48px;
  margin: 3rem auto;
  animation: spin 1s linear infinite;
}
@keyframes spin {
  100% {
    transform: rotate(360deg);
  }
}

.doctors-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 2rem;
  list-style: none;
  padding: 0;
  margin: 0;
}

.doctor-card {
  background: #fff;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 6px 14px rgba(0, 0, 0, 0.1);
  text-align: center;
  outline-offset: 4px;
  transition: box-shadow 0.3s ease, transform 0.3s ease;
  cursor: default;
}
.doctor-card:focus-visible {
  box-shadow: 0 8px 20px #4f46e5;
  outline: 2px solid #4f46e5;
  transform: translateY(-4px);
}

.doctor-img {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  object-fit: cover;
  margin-bottom: 0.5rem;
  border: 3px solid #4f46e5;
  transition: border-color 0.3s;
}

.doctor-img:hover,
.doctor-img:focus {
  border-color: #4338ca;
  outline: none;
}

.doctor-name {
  margin: 0.5rem 0 0.25rem;
  font-weight: 700;
  font-size: 1.2rem;
  user-select: text;
}
.specialty {
  color: #4b5563;
  margin-bottom: 1rem;
  font-size: 1rem;
  user-select: text;
}

.hours {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.6rem;
  margin-bottom: 1.5rem;
}

.hour-btn {
  padding: 0.5rem 1rem;
  border-radius: 8px;
  background: #e0e7ff;
  border: none;
  font-weight: 600;
  color: #4338ca;
  cursor: pointer;
  transition: background-color 0.25s ease, color 0.25s ease;
  user-select: none;
}

.hour-btn:hover,
.hour-btn:focus-visible {
  background: #4f46e5;
  color: white;
  outline: none;
  box-shadow: 0 0 6px #4f46e5;
}

.hour-btn.selected {
  background: #4f46e5;
  color: white;
}

.confirm-btn {
  background: #4f46e5;
  color: white;
  padding: 0.6rem 1.5rem;
  border-radius: 10px;
  border: none;
  font-weight: 700;
  font-size: 1rem;
  cursor: pointer;
  transition: background-color 0.3s ease;
  user-select: none;
}

.confirm-btn:disabled,
.confirm-btn[aria-disabled='true'] {
  background: #a5b4fc;
  cursor: not-allowed;
}

.confirm-btn:hover:not(:disabled),
.confirm-btn:focus-visible:not(:disabled) {
  background: #4338ca;
  outline: none;
  box-shadow: 0 0 8px #4338ca;
}

.message {
  max-width: 600px;
  margin: 2rem auto 0;
  padding: 1rem 1.5rem;
  border-radius: 12px;
  font-weight: 600;
  display: flex;
  justify-content: space-between;
  align-items: center;
  user-select: none;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.message.success {
  background-color: #d1fae5;
  color: #16a34a;
  border: 1px solid #16a34a;
}

.message.error {
  background-color: #fee2e2;
  color: #dc2626;
  border: 1px solid #dc2626;
}

.close-btn {
  background: transparent;
  border: none;
  font-size: 1.3rem;
  color: inherit;
  cursor: pointer;
  user-select: none;
  padding: 0;
  margin-left: 1rem;
  line-height: 1;
  transition: color 0.2s ease;
}

.close-btn:hover,
.close-btn:focus {
  color: #4f46e5;
  outline: none;
}

/* Responsividade */
@media (max-width: 600px) {
  .doctors-list {
    grid-template-columns: 1fr;
  }

  .doctor-card {
    padding: 1rem;
  }

  .hours {
    gap: 0.4rem;
  }

  .hour-btn {
    padding: 0.4rem 0.8rem;
  }

  .confirm-btn {
    width: 100%;
  }
}
</style>
