<template>
  <main
    class="dashboard-container"
    role="main"
    aria-label="Painel Principal VidaPlus"
  >
    <h1 class="page-title">Painel Principal</h1>

    <div
      v-if="loading"
      class="loader"
      aria-live="polite"
      aria-busy="true"
      role="status"
      aria-label="Carregando dados"
    ></div>

    <section v-else>
      <div class="stats-grid" role="list">
        <article
          v-for="stat in stats"
          :key="stat.id"
          class="stat-card"
          role="listitem"
          :aria-label="`Total de ${stat.label}: ${stat.value}`"
          tabindex="0"
        >
          <div class="icon-wrapper" aria-hidden="true" v-html="stat.icon"></div>

          <h2 class="stat-value">{{ stat.value }}</h2>
          <p class="stat-label">{{ stat.label }}</p>
        </article>
      </div>

      <section class="chart-section" aria-label="Gráfico de Consultas e Exames">
        <h2>Consultas & Exames</h2>
        <ConsultaChart v-if="chartData.length" :data="chartData" />
        <p v-else class="empty">Sem dados para exibir no gráfico.</p>
      </section>
    </section>
  </main>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import ConsultaChart from '../components/ConsultaChart.vue'

// SVGs inline (exemplo simples)
const iconMessages = `<svg width="32" height="32" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 6h24v16H4z" stroke="#6366F1" stroke-width="2" stroke-linejoin="round"/><path d="M4 6l12 10 12-10" stroke="#6366F1" stroke-width="2" stroke-linejoin="round"/></svg>`
const iconDoctors = `<svg width="32" height="32" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="16" cy="12" r="6" stroke="#6366F1" stroke-width="2"/><path d="M4 28c0-6 24-6 24 0" stroke="#6366F1" stroke-width="2" stroke-linejoin="round"/></svg>`
const iconMedicines = `<svg width="32" height="32" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="10" y="6" width="12" height="20" rx="2" stroke="#6366F1" stroke-width="2"/><path d="M16 6v20" stroke="#6366F1" stroke-width="2" stroke-linecap="round"/></svg>`

const loading = ref(true)
const stats = ref([])
const chartData = ref([])

onMounted(async () => {
  try {
    await new Promise((resolve) => setTimeout(resolve, 1200))

    stats.value = [
      { id: 1, label: 'Mensagens', value: 2, icon: iconMessages },
      { id: 2, label: 'Doutores', value: 6, icon: iconDoctors },
      { id: 3, label: 'Medicações', value: 2, icon: iconMedicines }
    ]

    chartData.value = [
      { mes: 'Jan', consultas: 2, exames: 1 },
      { mes: 'Feb', consultas: 3, exames: 2 },
      { mes: 'Mar', consultas: 4, exames: 3 },
      { mes: 'Apr', consultas: 5, exames: 4 }
    ]
  } catch {
    stats.value = []
    chartData.value = []
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.dashboard-container {
  padding: 2rem 1.5rem;
  background-color: #f9fafb;
  min-height: 100vh;
  color: #1f2937;
  display: flex;
  flex-direction: column;
  max-width: 1200px;
  margin: 0 auto;
}

.page-title {
  font-weight: 700;
  font-size: 2.5rem;
  text-align: center;
  margin-bottom: 3rem;
  user-select: none;
  letter-spacing: 0.03em;
}

/* Loader */
.loader {
  margin: 4rem auto;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  border: 6px solid #e0e0e0;
  border-top-color: #4f46e5;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  100% {
    transform: rotate(360deg);
  }
}

/* Grid Estatísticas */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 2rem;
  margin-bottom: 4rem;
}

.stat-card {
  background: #ffffff;
  border-radius: 16px;
  padding: 2rem 1.8rem;
  box-shadow: 0 8px 24px rgba(99, 102, 241, 0.12);
  text-align: center;
  cursor: default;
  outline-offset: 4px;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  user-select: none;
}

.stat-card:focus-visible,
.stat-card:hover {
  outline: 3px solid #6366f1;
  box-shadow: 0 12px 32px rgba(99, 102, 241, 0.3);
  transform: translateY(-6px);
}

.icon-wrapper {
  margin-bottom: 1rem;
  width: 48px;
  height: 48px;
  margin-left: auto;
  margin-right: auto;
  fill: #6366f1;
  stroke: #6366f1;
  user-select: none;
}

.stat-value {
  font-size: 2.8rem;
  font-weight: 700;
  color: #4338ca;
  margin: 0;
  user-select: text;
  letter-spacing: 0.01em;
}

.stat-label {
  font-weight: 600;
  font-size: 1.1rem;
  color: #6b7280;
  margin-top: 0.25rem;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  user-select: none;
}

/* Seção gráfico */
.chart-section {
  background: #ffffff;
  border-radius: 16px;
  padding: 2rem;
  box-shadow: 0 8px 24px rgba(99, 102, 241, 0.12);
}

.chart-section h2 {
  font-weight: 700;
  font-size: 1.75rem;
  margin-bottom: 1.5rem;
  user-select: none;
  color: #4338ca;
}

/* Texto vazio do gráfico */
.empty {
  color: #6b7280;
  font-style: italic;
  text-align: center;
  user-select: none;
}
</style>
