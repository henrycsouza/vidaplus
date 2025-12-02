<template>
  <div class="dashboard">
    <!-- HEADER -->
    <div class="dashboard-header">
      <h1 class="page-title">Dashboard Administrativo</h1>
      <p class="subtitle">Visão geral do sistema • {{ hoje }}</p>
    </div>

    <!-- METRICS CARDS -->
    <div class="metrics-grid">
      <div class="metric-card">
        <div class="icon users">
          <i class="fas fa-users"></i>
        </div>
        <div class="info">
          <h3>{{ totalUsuarios }}</h3>
          <p>Total de Usuários</p>
          <span class="trend up">+12% este mês</span>
        </div>
      </div>

      <div class="metric-card">
        <div class="icon doctors">
          <i class="fas fa-user-md"></i>
        </div>
        <div class="info">
          <h3>{{ totalMedicos }}</h3>
          <p>Médicos Ativos</p>
          <span class="trend up">+3 novos</span>
        </div>
      </div>

      <div class="metric-card">
        <div class="icon appointments">
          <i class="fas fa-calendar-check"></i>
        </div>
        <div class="info">
          <h3>{{ consultasHoje }}</h3>
          <p>Consultas Hoje</p>
          <span class="trend down">-5% vs ontem</span>
        </div>
      </div>

      <div class="metric-card">
        <div class="icon revenue">
          <i class="fas fa-dollar-sign"></i>
        </div>
        <div class="info">
          <h3>R$ {{ receitaMes.toLocaleString('pt-BR') }}</h3>
          <p>Receita do Mês</p>
          <span class="trend up">+18%</span>
        </div>
      </div>
    </div>

    <!-- CHART + RECENT APPOINTMENTS -->
    <div class="content-grid">
      <!-- CHART -->
      <div class="chart-card">
        <h3>Consultas por Dia (Últimos 7 dias)</h3>
        <canvas ref="chartCanvas"></canvas>
      </div>

      <!-- RECENT APPOINTMENTS -->
      <div class="recent-card">
        <h3>Consultas Recentes</h3>
        <div class="table-container">
          <table>
            <thead>
              <tr>
                <th>Paciente</th>
                <th>Médico</th>
                <th>Horário</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="c in consultasRecentes" :key="c.id">
                <td>{{ c.paciente }}</td>
                <td>{{ c.medico }}</td>
                <td>{{ c.horario }}</td>
                <td>
                  <span :class="`status ${c.status}`">{{ c.status }}</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { Chart, registerables } from 'chart.js'
Chart.register(...registerables)

const chartCanvas = ref(null)
let chartInstance = null

// === DADOS MOCKADOS (CORRIGIDO!) ===
const usuarios = ref([
  { id: 1, nome: 'João Silva', email: 'joao@email.com' },
  { id: 2, nome: 'Maria Santos', email: 'maria@email.com' },
  { id: 3, nome: 'Pedro Costa', email: 'pedro@email.com' }
])

const medicos = ref([
  { id: 1, nome: 'Dr. Carlos', especialidade: 'Cardiologia' },
  { id: 2, nome: 'Dra. Ana', especialidade: 'Dermatologia' }
])

const consultas = ref([
  {
    id: 1,
    paciente: 'Lucas Lima',
    medico: 'Dr. Carlos',
    data: '2025-11-13',
    horario: '14:00',
    status: 'confirmada'
  },
  {
    id: 2,
    paciente: 'Fernanda Alves',
    medico: 'Dra. Ana',
    data: '2025-11-13',
    horario: '10:30',
    status: 'pendente'
  },
  {
    id: 3,
    paciente: 'Rafael Souza',
    medico: 'Dr. Carlos',
    data: '2025-11-12',
    horario: '09:00',
    status: 'concluida'
  }
])

// === COMPUTEDS ===
const totalUsuarios = computed(() => usuarios.value.length)
const totalMedicos = computed(() => medicos.value.length)

const consultasHoje = computed(() => {
  const hoje = new Date().toISOString().split('T')[0]
  return consultas.value.filter((c) => c.data === hoje).length
})

const receitaMes = computed(() => 28450)

const hoje = computed(() =>
  new Date().toLocaleDateString('pt-BR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
)

const consultasRecentes = computed(() => {
  return consultas.value
    .sort(
      (a, b) =>
        new Date(b.data + ' ' + b.horario) - new Date(a.data + ' ' + a.horario)
    )
    .slice(0, 5)
    .map((c) => ({
      ...c,
      status:
        c.status === 'confirmada'
          ? 'Confirmada'
          : c.status === 'pendente'
          ? 'Pendente'
          : 'Concluída'
    }))
})

// === GRÁFICO ===
const chartData = computed(() => {
  const dias = []
  const valores = []
  for (let i = 6; i >= 0; i--) {
    const data = new Date()
    data.setDate(data.getDate() - i)
    const str = data.toISOString().split('T')[0]
    dias.push(data.toLocaleDateString('pt-BR', { weekday: 'short' }))
    valores.push(consultas.value.filter((c) => c.data === str).length)
  }
  return { labels: dias, data: valores }
})

const initChart = () => {
  if (chartInstance) chartInstance.destroy()

  chartInstance = new Chart(chartCanvas.value, {
    type: 'line',
    data: {
      labels: chartData.value.labels,
      datasets: [
        {
          label: 'Consultas',
          data: chartData.value.data,
          borderColor: '#0ea5e9',
          backgroundColor: 'rgba(14, 165, 233, 0.1)',
          tension: 0.4,
          fill: true,
          pointBackgroundColor: '#0ea5e9',
          pointRadius: 5
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { mode: 'index', intersect: false }
      },
      scales: {
        y: { beginAtZero: true, ticks: { stepSize: 1 } },
        x: { grid: { display: false } }
      }
    }
  })
}

// === CICLO DE VIDA ===
onMounted(() => {
  initChart()
})

watch(
  chartData,
  () => {
    initChart()
  },
  { deep: true }
)
</script>

<style scoped>
.dashboard {
  padding: 0;
}

.dashboard-header {
  margin-bottom: 24px;
}

.page-title {
  font-size: 24px;
  font-weight: 700;
  color: #1e293b;
  margin: 0 0 8px;
}

.subtitle {
  color: #64748b;
  font-size: 14px;
  margin: 0;
}

/* METRICS */
.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 20px;
  margin-bottom: 32px;
}

.metric-card {
  background: #fff;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s;
}

.metric-card:hover {
  transform: translateY(-4px);
}

.metric-card .icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: white;
}

.icon.users {
  background: #3b82f6;
}
.icon.doctors {
  background: #10b981;
}
.icon.appointments {
  background: #f59e0b;
}
.icon.revenue {
  background: #8b5cf6;
}

.metric-card .info h3 {
  font-size: 28px;
  font-weight: 700;
  margin: 0;
  color: #1e293b;
}

.metric-card .info p {
  margin: 4px 0 8px;
  color: #64748b;
  font-size: 14px;
}

.trend {
  font-size: 12px;
  font-weight: 600;
}

.trend.up {
  color: #10b981;
}
.trend.down {
  color: #ef4444;
}

/* CONTENT GRID */
.content-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 24px;
}

.chart-card,
.recent-card {
  background: #fff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.chart-card h3,
.recent-card h3 {
  margin: 0 0 16px;
  font-size: 18px;
  font-weight: 600;
  color: #1e293b;
}

.chart-card {
  height: 320px;
  position: relative;
}

.chart-card canvas {
  height: 100% !important;
}

/* TABLE */
.table-container {
  max-height: 320px;
  overflow-y: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th {
  text-align: left;
  padding: 12px 8px;
  font-weight: 600;
  color: #475569;
  font-size: 14px;
  border-bottom: 1px solid #e2e8f0;
}

td {
  padding: 12px 8px;
  font-size: 14px;
  color: #334155;
  border-bottom: 1px solid #f1f5f9;
}

.status {
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
}

.status.Confirmada {
  background: #dcfce7;
  color: #166534;
}
.status.Pendente {
  background: #fef3c7;
  color: #92400e;
}
.status.Concluída {
  background: #f3f4f6;
  color: #374151;
}

/* RESPONSIVO */
@media (max-width: 900px) {
  .content-grid {
    grid-template-columns: 1fr;
  }
  .metrics-grid {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 600px) {
  .metrics-grid {
    grid-template-columns: 1fr;
  }
}
</style>
