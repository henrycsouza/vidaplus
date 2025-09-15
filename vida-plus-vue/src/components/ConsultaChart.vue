<template>
  <figure
    class="chart-wrapper"
    tabindex="0"
    aria-label="Gráfico de Estatísticas Mensais mostrando consultas e exames dos últimos meses"
  >
    <h2 class="chart-title">Estatísticas Mensais</h2>
    <p class="chart-subtitle">Consultas & Exames</p>
    <div class="chart-container" ref="chartContainer">
      <Line
        :data="chartData"
        :options="chartOptions"
        @legendClick="onLegendClick"
      />
    </div>
  </figure>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Line } from 'vue-chartjs'
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement
} from 'chart.js'

ChartJS.register(
  Title,
  Tooltip,
  Legend,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement
)

const chartContainer = ref(null)

const chartData = ref({
  labels: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul'],
  datasets: [
    {
      label: 'Consultas',
      data: [5, 9, 6, 10, 7, 11, 8],
      borderColor: '#42a5f5',
      backgroundColor: 'rgba(66, 165, 245, 0.2)',
      fill: true,
      tension: 0.4,
      pointBackgroundColor: '#1976d2',
      pointBorderColor: '#fff',
      pointRadius: 5,
      hidden: false
    },
    {
      label: 'Exames',
      data: [3, 5, 4, 6, 5, 7, 6],
      borderColor: '#66bb6a',
      backgroundColor: 'rgba(102, 187, 106, 0.2)',
      fill: true,
      tension: 0.4,
      pointBackgroundColor: '#388e3c',
      pointBorderColor: '#fff',
      pointRadius: 5,
      hidden: false
    }
  ]
})

const chartOptions = ref({
  responsive: true,
  maintainAspectRatio: false,
  animation: {
    duration: 600,
    easing: 'easeOutQuart'
  },
  plugins: {
    legend: {
      display: true,
      onClick: (e, legendItem, legend) => {
        const index = legendItem.datasetIndex
        const ci = legend.chart
        const meta = ci.getDatasetMeta(index)
        meta.hidden =
          meta.hidden === null ? !ci.data.datasets[index].hidden : null
        ci.update()
      },
      labels: {
        color: '#333',
        font: {
          size: 14,
          weight: 'bold'
        }
      }
    },
    tooltip: {
      backgroundColor: '#fff',
      titleColor: '#1976d2',
      bodyColor: '#333',
      borderColor: '#1976d2',
      borderWidth: 1
    }
  },
  scales: {
    x: {
      ticks: {
        color: '#1976d2'
      },
      grid: {
        display: false
      }
    },
    y: {
      ticks: {
        color: '#1976d2'
      },
      grid: {
        color: '#e3f2fd'
      }
    }
  }
})

// Animação simples do container no mounted
onMounted(() => {
  if (chartContainer.value) {
    chartContainer.value.style.opacity = 0
    chartContainer.value.style.transform = 'translateY(20px)'
    setTimeout(() => {
      chartContainer.value.style.transition =
        'opacity 0.6s ease, transform 0.6s ease'
      chartContainer.value.style.opacity = 1
      chartContainer.value.style.transform = 'translateY(0)'
    }, 100)
  }
})
</script>

<style scoped>
.chart-wrapper {
  width: 100%;
  padding: 16px;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.05);
  margin: 16px auto;
  max-width: 900px;
  outline: none;
}

.chart-title {
  font-size: 20px;
  font-weight: 700;
  color: #1976d2;
  text-align: center;
  margin-bottom: 4px;
}

.chart-subtitle {
  font-size: 14px;
  color: #555;
  text-align: center;
  margin-bottom: 16px;
}

.chart-container {
  position: relative;
  width: 100%;
  height: 300px;
  opacity: 1;
  transform: translateY(0);
}

@media (max-width: 600px) {
  .chart-wrapper {
    padding: 12px;
    border-radius: 12px;
    margin: 8px;
  }

  .chart-title {
    font-size: 18px;
  }

  .chart-subtitle {
    font-size: 12px;
  }

  .chart-container {
    height: 250px;
  }
}
</style>
