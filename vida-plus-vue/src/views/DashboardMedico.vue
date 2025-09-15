<template>
  <main class="dashboard-container" role="main" aria-label="Painel Médico">
    <h1 class="page-title">Painel Médico</h1>

    <!-- Loader -->
    <div v-if="loading" class="loader" role="status" aria-live="polite"></div>

    <!-- Estatísticas -->
    <div v-else class="stats-grid">
      <div class="stat-card">
        <div class="stat-header">
          <div class="icon-wrapper">
            <i class="fa fa-calendar-check"></i>
          </div>
          <span>Consultas do Dia</span>
        </div>
        <p class="stat-value">{{ stats.todayConsultations }}</p>
        <span class="stat-badge positive">+12%</span>
      </div>

      <div class="stat-card">
        <div class="stat-header">
          <div class="icon-wrapper">
            <i class="fa fa-user-clock"></i>
          </div>
          <span>Próximos Pacientes</span>
        </div>
        <p class="stat-value">{{ stats.upcomingPatients }}</p>
        <span class="stat-badge neutral">Estável</span>
      </div>

      <div class="stat-card">
        <div class="stat-header">
          <div class="icon-wrapper">
            <i class="fa fa-users"></i>
          </div>
          <span>Pacientes Recorrentes</span>
        </div>
        <p class="stat-value">{{ stats.recurringPatients }}</p>
        <span class="stat-badge positive">+5%</span>
      </div>

      <div class="stat-card alert-card">
        <div class="stat-header">
          <div class="icon-wrapper alert-icon">
            <i class="fa fa-exclamation-triangle"></i>
          </div>
          <span>Alertas Importantes</span>
        </div>
        <p class="stat-value">{{ stats.alerts }}</p>
        <span class="stat-badge negative">Atenção!</span>
      </div>
    </div>

    <!-- Gráficos -->
    <div class="charts-grid">
      <div class="chart-card">
        <h3><i class="fa fa-calendar-week"></i> Agenda Semanal</h3>
        <canvas id="weeklyChart"></canvas>
      </div>
      <div class="chart-card">
        <h3><i class="fa fa-heartbeat"></i> Evolução de Pacientes</h3>
        <canvas id="patientsChart"></canvas>
      </div>
    </div>
  </main>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import Chart from 'chart.js/auto'

const loading = ref(true)
const stats = ref({
  todayConsultations: 8,
  upcomingPatients: 5,
  recurringPatients: 12,
  alerts: 2
})

onMounted(() => {
  setTimeout(() => {
    loading.value = false
    initCharts()
  }, 1000)
})

function initCharts() {
  const weeklyCtx = document.getElementById('weeklyChart')
  new Chart(weeklyCtx, {
    type: 'bar',
    data: {
      labels: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'],
      datasets: [
        {
          label: 'Consultas',
          data: [4, 6, 5, 8, 7, 2, 0],
          backgroundColor: 'rgba(37,99,235,0.85)',
          borderRadius: 12
        }
      ]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      animation: { duration: 1200, easing: 'easeOutQuart' },
      scales: {
        y: { ticks: { precision: 0 } }
      }
    }
  })

  const patientsCtx = document.getElementById('patientsChart')
  new Chart(patientsCtx, {
    type: 'line',
    data: {
      labels: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul'],
      datasets: [
        {
          label: 'Pacientes Atendidos',
          data: [15, 18, 20, 22, 19, 25, 28],
          borderColor: '#2563eb',
          backgroundColor: 'rgba(37,99,235,0.1)',
          tension: 0.4,
          fill: true,
          pointRadius: 6,
          pointBackgroundColor: '#2563eb'
        }
      ]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      animation: { duration: 1500, easing: 'easeOutQuart' }
    }
  })
}
</script>

<style scoped>
.dashboard-container {
  padding: 2rem;
  font-family: 'Inter', sans-serif;
  background: #f1f5f9;
  min-height: 100vh;
}

.page-title {
  text-align: center;
  font-size: 2.4rem;
  font-weight: 700;
  margin-bottom: 2rem;
  color: #1e3a8a;
}

.loader {
  border: 6px solid #e0e0e0;
  border-top: 6px solid #2563eb;
  border-radius: 50%;
  width: 65px;
  height: 65px;
  animation: spin 1s linear infinite;
  margin: 4rem auto;
}
@keyframes spin {
  100% {
    transform: rotate(360deg);
  }
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.stat-card {
  position: relative;
  background: #fff;
  padding: 1.8rem;
  border-radius: 16px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.06);
  transition: transform 0.25s ease, box-shadow 0.25s ease;
}
.stat-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 14px 28px rgba(0, 0, 0, 0.08);
}

.stat-header {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  font-weight: 600;
  font-size: 1rem;
  color: #334155;
  margin-bottom: 0.8rem;
}
.icon-wrapper {
  background: #e0e7ff;
  color: #2563eb;
  border-radius: 50%;
  padding: 0.6rem;
  display: flex;
  align-items: center;
  justify-content: center;
}
.alert-icon {
  background: #fee2e2;
  color: #ef4444;
}
.stat-value {
  font-size: 2.4rem;
  font-weight: 700;
  color: #1e293b;
}
.alert-card {
  border: 2px solid #fee2e2;
}

.stat-badge {
  position: absolute;
  top: 1rem;
  right: 1rem;
  padding: 0.25rem 0.6rem;
  font-size: 0.75rem;
  font-weight: 600;
  border-radius: 12px;
}
.stat-badge.positive {
  background: #dcfce7;
  color: #166534;
}
.stat-badge.negative {
  background: #fee2e2;
  color: #991b1b;
}
.stat-badge.neutral {
  background: #e0f2fe;
  color: #075985;
}

.charts-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
}
.chart-card {
  background: #fff;
  padding: 2rem;
  border-radius: 16px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.06);
  height: 360px;
  display: flex;
  flex-direction: column;
}
.chart-card h3 {
  font-size: 1.2rem;
  font-weight: 600;
  margin-bottom: 1rem;
  color: #1e293b;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.chart-card canvas {
  flex: 1;
  width: 100% !important;
  height: 100% !important;
}

/* Responsividade */
@media (max-width: 900px) {
  .charts-grid {
    grid-template-columns: 1fr;
  }
}
</style>
