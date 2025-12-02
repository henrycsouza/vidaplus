<template>
  <div class="consultas-page">
    <header class="page-header">
      <h1>Minhas Consultas</h1>
      <p class="subtitle">
        Acompanhe suas consultas agendadas e histórico completo
      </p>
    </header>

    <!-- Próximas Consultas -->
    <section v-if="consultasFuturas.length" class="section futuras">
      <h2>Próximas Consultas</h2>
      <div class="consultas-grid">
        <div
          v-for="c in consultasFuturas"
          :key="c.id"
          class="consulta-card"
          :class="{ pendente: c.status === 'Pendente' }"
        >
          <div class="card-header-bar futura"></div>

          <div class="card-content">
            <div class="medico-info">
              <div class="avatar">{{ c.medico[4] }}</div>
              <div>
                <h3>{{ c.medico }}</h3>
                <p class="especialidade">{{ c.especialidade }}</p>
              </div>
            </div>

            <div class="detalhes">
              <p><strong>Data:</strong> {{ formatDate(c.data) }}</p>
              <p><strong>Horário:</strong> {{ c.horario }}</p>
              <p><strong>Local:</strong> {{ c.local }}</p>
            </div>

            <div class="status-badge" :class="c.status.toLowerCase()">
              {{ c.status }}
            </div>

            <div class="actions" v-if="c.status !== 'Cancelada'">
              <button
                v-if="c.status === 'Pendente'"
                @click="confirmarConsulta(c)"
                class="btn confirmar"
              >
                Confirmar Consulta
              </button>
              <button @click="cancelarConsulta(c)" class="btn cancelar">
                Cancelar
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Histórico de Consultas -->
    <section v-if="consultasAntigas.length" class="section historico">
      <h2>Histórico de Consultas</h2>
      <div class="consultas-grid">
        <div
          v-for="c in consultasAntigas"
          :key="c.id"
          class="consulta-card historico"
        >
          <div class="card-header-bar historico"></div>

          <div class="card-content">
            <div class="medico-info">
              <div class="avatar historico">{{ c.medico[4] }}</div>
              <div>
                <h3>{{ c.medico }}</h3>
                <p class="especialidade">{{ c.especialidade }}</p>
              </div>
            </div>

            <div class="detalhes">
              <p><strong>Data:</strong> {{ formatDate(c.data) }}</p>
              <p><strong>Horário:</strong> {{ c.horario }}</p>
              <p><strong>Local:</strong> {{ c.local }}</p>
            </div>

            <div class="status-badge" :class="c.status.toLowerCase()">
              {{ c.status }}
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Estado vazio (nenhuma consulta) -->
    <div
      v-if="!consultasFuturas.length && !consultasAntigas.length"
      class="empty-state"
    >
      <div class="empty-icon">Calendar Check</div>
      <h3>Nenhuma consulta encontrada</h3>
      <p>Você ainda não tem consultas agendadas.</p>
    </div>

    <!-- Toast -->
    <transition name="toast">
      <div v-if="toast.show" class="toast" :class="toast.type">
        {{ toast.message }}
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const toast = ref({ show: false, message: '', type: 'success' })

const consultas = ref([
  {
    id: 1,
    medico: 'Dr. João Silva',
    especialidade: 'Cardiologia',
    data: '2025-08-22',
    horario: '14:00',
    local: 'Hospital Central - São Paulo',
    status: 'Confirmada'
  },
  {
    id: 2,
    medico: 'Dra. Maria Oliveira',
    especialidade: 'Dermatologia',
    data: '2025-08-25',
    horario: '09:30',
    local: 'Clínica SaúdeMais',
    status: 'Pendente'
  },
  {
    id: 3,
    medico: 'Dr. Pedro Santos',
    especialidade: 'Ortopedia',
    data: '2025-06-10',
    horario: '11:00',
    local: 'Hospital Ortopédico',
    status: 'Realizada'
  },
  {
    id: 4,
    medico: 'Dr. Ricardo Alves',
    especialidade: 'Neurologia',
    data: '2025-05-15',
    horario: '16:00',
    local: 'Clínica NeuroVida',
    status: 'Cancelada'
  }
])

const consultasFuturas = computed(() =>
  consultas.value.filter(
    (c) => new Date(c.data) >= new Date().setHours(0, 0, 0, 0)
  )
)

const consultasAntigas = computed(() =>
  consultas.value.filter(
    (c) => new Date(c.data) < new Date().setHours(0, 0, 0, 0)
  )
)

function confirmarConsulta(consulta) {
  consulta.status = 'Confirmada'
  showToast('Consulta confirmada com sucesso!', 'success')
}

function cancelarConsulta(consulta) {
  consulta.status = 'Cancelada'
  showToast('Consulta cancelada.', 'error')
}

function showToast(message, type = 'success') {
  toast.value = { show: true, message, type }

  setTimeout(() => (toast.value.show = false), 3000)
}

function formatDate(dateStr) {
  const date = new Date(dateStr)
  return date.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  })
}
</script>

<style scoped>
.consultas-page {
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

/* Seções */
.section {
  max-width: 1100px;
  margin: 0 auto 4rem;
}

.section h2 {
  font-size: 2rem;
  font-weight: 800;
  margin-bottom: 2rem;
  text-align: center;
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.section.historico h2 {
  background: linear-gradient(135deg, #6b7280, #374151);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

/* Grid */
.consultas-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(420px, 1fr));
  gap: 2rem;
}

/* Card */
.consulta-card {
  background: white;
  border-radius: 24px;
  overflow: hidden;
  box-shadow: 0 15px 50px rgba(0, 0, 0, 0.1);
  transition: all 0.4s ease;
}

.consulta-card:hover {
  transform: translateY(-12px);
  box-shadow: 0 30px 80px rgba(0, 0, 0, 0.18);
}

.card-header-bar {
  height: 8px;
  background: linear-gradient(90deg, #8b5cf6, #ec4899);
}

.card-header-bar.historico {
  background: linear-gradient(90deg, #94a3b8, #64748b);
}

.consulta-card.historico {
  opacity: 0.92;
}

.card-content {
  padding: 2rem;
}

/* Médico */
.medico-info {
  display: flex;
  align-items: center;
  gap: 1.2rem;
  margin-bottom: 1.5rem;
}

.avatar {
  width: 60px;
  height: 60px;
  border-radius: 18px;
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 1.4rem;
  flex-shrink: 0;
}

.avatar.historico {
  background: linear-gradient(135deg, #94a3b8, #64748b);
}

.medico-info h3 {
  margin: 0;
  font-size: 1.4rem;
  font-weight: 800;
  color: #1e293b;
}

.especialidade {
  color: #8b5cf6;
  font-weight: 600;
  margin: 0.3rem 0 0;
  font-size: 1rem;
}

/* Detalhes */
.detalhes p {
  margin: 0.8rem 0;
  color: #475569;
  font-size: 1.02rem;
}

.detalhes strong {
  color: #1e293b;
  font-weight: 600;
}

/* Status */
.status-badge {
  display: inline-block;
  padding: 0.7rem 1.4rem;
  border-radius: 30px;
  font-weight: 700;
  font-size: 0.9rem;
  margin: 1rem 0;
}

.status-badge.confirmada {
  background: #ecfdf5;
  color: #059669;
  border: 2px solid #10b981;
}

.status-badge.pendente {
  background: #fffbeb;
  color: #f59e0b;
  border: 2px solid #f59e0b;
  animation: pulse 2s infinite;
}

.status-badge.realizada {
  background: #dbeafe;
  color: #1e40af;
  border: 2px solid #3b82f6;
}

.status-badge.cancelada {
  background: #fee2e2;
  color: #dc2626;
  border: 2px solid #ef4444;
}

@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(245, 158, 11, 0.4);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(245, 158, 11, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(245, 158, 11, 0);
  }
}

/* Ações */
.actions {
  display: flex;
  gap: 1rem;
  margin-top: 1.5rem;
  flex-wrap: wrap;
}

.btn {
  padding: 1rem 1.8rem;
  border: none;
  border-radius: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s;
  flex: 1;
  min-width: 140px;
}

.btn.confirmar {
  background: linear-gradient(135deg, #10b981, #059669);
  color: white;
}

.btn.confirmar:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 30px rgba(16, 185, 129, 0.4);
}

.btn.cancelar {
  background: linear-gradient(135deg, #ef4444, #dc2626);
  color: white;
}

.btn.cancelar:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 30px rgba(239, 68, 68, 0.4);
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 6rem 2rem;
  color: #94a3b8;
}

.empty-icon {
  font-size: 5rem;
  margin-bottom: 1.5rem;
  opacity: 0.6;
}

.empty-state h3 {
  font-size: 1.8rem;
  color: #475569;
  margin: 0 0 1rem;
}

/* Toast */
.toast {
  position: fixed;
  bottom: 30px;
  left: 50%;
  transform: translateX(-50%);
  padding: 1rem 2rem;
  border-radius: 16px;
  color: white;
  font-weight: 600;
  box-shadow: 0 15px 40px rgba(0, 0, 0, 0.3);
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
@media (max-width: 768px) {
  .consultas-grid {
    grid-template-columns: 1fr;
  }
  .medico-info {
    flex-direction: column;
    text-align: center;
  }
  .actions {
    justify-content: center;
  }
  .page-header h1 {
    font-size: 2.3rem;
  }
}
</style>
