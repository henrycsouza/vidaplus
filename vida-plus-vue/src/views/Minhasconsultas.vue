<template>
  <main class="consultas-container">
    <h1 class="page-title">Minhas Consultas</h1>

    <!-- Consultas Futuras -->
    <section class="consultas-bloco" v-if="consultasFuturas.length">
      <h2 class="bloco-title">Próximas Consultas</h2>
      <div class="consultas-lista">
        <div
          v-for="(consulta, index) in consultasFuturas"
          :key="'futura-' + index"
          class="consulta-card"
        >
          <div class="consulta-header">
            <h3>{{ consulta.medico }}</h3>
            <span :class="['status', consulta.status.toLowerCase()]">
              {{ consulta.status }}
            </span>
          </div>
          <p><strong>Especialidade:</strong> {{ consulta.especialidade }}</p>
          <p><strong>Data:</strong> {{ consulta.data }}</p>
          <p><strong>Horário:</strong> {{ consulta.horario }}</p>
          <p><strong>Local:</strong> {{ consulta.local }}</p>

          <div class="consulta-actions">
            <button
              v-if="consulta.status === 'Pendente'"
              class="btn confirmar"
              @click="confirmarConsulta(consulta)"
            >
              Confirmar
            </button>
            <button
              v-if="consulta.status !== 'Cancelada'"
              class="btn cancelar"
              @click="cancelarConsulta(consulta)"
            >
              Cancelar
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- Histórico -->
    <section class="consultas-bloco" v-if="consultasAntigas.length">
      <h2 class="bloco-title">Histórico de Consultas</h2>
      <div class="consultas-lista">
        <div
          v-for="(consulta, index) in consultasAntigas"
          :key="'antiga-' + index"
          class="consulta-card historico"
        >
          <div class="consulta-header">
            <h3>{{ consulta.medico }}</h3>
            <span :class="['status', consulta.status.toLowerCase()]">
              {{ consulta.status }}
            </span>
          </div>
          <p><strong>Especialidade:</strong> {{ consulta.especialidade }}</p>
          <p><strong>Data:</strong> {{ consulta.data }}</p>
          <p><strong>Horário:</strong> {{ consulta.horario }}</p>
          <p><strong>Local:</strong> {{ consulta.local }}</p>
        </div>
      </div>
    </section>
  </main>
</template>

<script setup>
import { ref, computed } from 'vue'

const consultas = ref([
  {
    medico: 'Dr. João Silva',
    especialidade: 'Cardiologia',
    data: '22/08/2025',
    horario: '14:00',
    local: 'Hospital Central - SP',
    status: 'Confirmada',
    futura: true
  },
  {
    medico: 'Dra. Maria Oliveira',
    especialidade: 'Dermatologia',
    data: '25/08/2025',
    horario: '09:30',
    local: 'Clínica SaúdeMais',
    status: 'Pendente',
    futura: true
  },
  {
    medico: 'Dr. Pedro Santos',
    especialidade: 'Ortopedia',
    data: '10/06/2025',
    horario: '11:00',
    local: 'Hospital Ortopédico',
    status: 'Realizada',
    futura: false
  },
  {
    medico: 'Dr. Ricardo Alves',
    especialidade: 'Neurologia',
    data: '15/05/2025',
    horario: '16:00',
    local: 'Clínica NeuroVida',
    status: 'Cancelada',
    futura: false
  }
])

// Filtra consultas
const consultasFuturas = computed(() =>
  consultas.value.filter((c) => c.futura === true)
)

const consultasAntigas = computed(() =>
  consultas.value.filter((c) => c.futura === false)
)

// Funções de ação
function confirmarConsulta(consulta) {
  consulta.status = 'Confirmada'
}

function cancelarConsulta(consulta) {
  consulta.status = 'Cancelada'
}
</script>

<style scoped>
/* ===== Container ===== */
.consultas-container {
  padding: 40px 24px;
  background: #f9fafb;
  min-height: 100vh;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.page-title {
  font-size: 26px;
  font-weight: bold;
  color: #111827;
  margin-bottom: 28px;
}

/* ===== Blocos ===== */
.consultas-bloco {
  margin-bottom: 40px;
}

.bloco-title {
  font-size: 20px;
  font-weight: 600;
  color: #374151;
  margin-bottom: 16px;
}

/* ===== Lista ===== */
.consultas-lista {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* ===== Card ===== */
.consulta-card {
  background: #ffffff;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
  transition: transform 0.2s ease;
}

.consulta-card:hover {
  transform: translateY(-3px);
}

/* Histórico */
.consulta-card.historico {
  opacity: 0.9;
}

/* ===== Header ===== */
.consulta-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.consulta-header h3 {
  font-size: 18px;
  font-weight: 600;
  color: #111827;
}

/* ===== Status ===== */
.status {
  padding: 5px 12px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 500;
  text-transform: capitalize;
}

.status.confirmada {
  background: #dcfce7;
  color: #15803d;
}

.status.pendente {
  background: #fef9c3;
  color: #a16207;
}

.status.cancelada {
  background: #fee2e2;
  color: #b91c1c;
}

.status.realizada {
  background: #dbeafe;
  color: #1e40af;
}

/* ===== Texto ===== */
.consulta-card p {
  font-size: 14px;
  color: #374151;
  margin: 4px 0;
}

.consulta-card strong {
  color: #111827;
}

/* ===== Ações ===== */
.consulta-actions {
  display: flex;
  gap: 10px;
  margin-top: 14px;
}

.btn {
  padding: 8px 14px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  border: none;
  transition: all 0.2s ease;
}

.btn.confirmar {
  background: #16a34a;
  color: white;
}

.btn.confirmar:hover {
  background: #15803d;
}

.btn.cancelar {
  background: #ef4444;
  color: white;
}

.btn.cancelar:hover {
  background: #dc2626;
}
</style>
