<template>
  <div class="dashboard-page">
    <!-- Cabeçalho -->
    <header class="page-header">
      <h1>Painel Principal</h1>
      <p class="subtitle">
        Bem-vindo de volta! Aqui está o resumo da sua saúde
      </p>
    </header>

    <!-- Botão Atualizar -->
    <div class="refresh-wrapper">
      <button @click="refreshData" class="refresh-btn">Atualizar Dados</button>
    </div>

    <!-- Loader Premium -->
    <div v-if="loading" class="loader-container">
      <div class="loader"></div>
    </div>

    <!-- Conteúdo -->
    <div v-else class="content">
      <!-- CARDS CLICÁVEIS (agora vão pra tela certa!) -->
      <div class="stats-grid">
        <!-- MENSAGENS -->
        <router-link to="/mensagens" class="stat-card clickable">
          <div class="card-header-bar"></div>
          <div class="icon-circle" v-html="iconMessages"></div>
          <h2 class="value">3</h2>
          <p class="label">Mensagens</p>
        </router-link>

        <!-- MEUS MÉDICOS -->
        <router-link to="/doctors" class="stat-card clickable">
          <div class="card-header-bar"></div>
          <div class="icon-circle" v-html="iconDoctors"></div>
          <h2 class="value">8</h2>
          <p class="label">Médicos Cadastrados</p>
        </router-link>

        <!-- MINHAS MEDICAÇÕES -->
        <router-link to="/tomarremedio" class="stat-card clickable">
          <div class="card-header-bar"></div>
          <div class="icon-circle" v-html="iconMeds"></div>
          <h2 class="value">4</h2>
          <p class="label">Medicações Ativas</p>
        </router-link>
      </div>

      <!-- Gráfico -->
      <section class="chart-section">
        <h2>Consultas & Exames nos Últimos Meses</h2>
        <ConsultaChart v-if="chartData.length" :data="chartData" />
        <div v-else class="empty-chart">
          <p>Sem dados suficientes para exibir o gráfico ainda.</p>
        </div>
      </section>
    </div>

    <!-- Toast -->
    <transition name="toast">
      <div v-if="toast.show" class="toast success">
        Dados atualizados com sucesso!
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import ConsultaChart from '../components/ConsultaChart.vue'

const loading = ref(true)
const toast = ref({ show: false })
const chartData = ref([])

// Ícones SVG com gradiente roxo/rosa (seu design lindo!)
const iconMessages = `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" stop-color="#8b5cf6"/><stop offset="100%" stop-color="#ec4899"/>
  </linearGradient></defs>
  <rect x="12" y="16" width="40" height="32" rx="8" stroke="url(#grad1)" stroke-width="4" fill="none"/>
  <path d="M12 16 L32 32 L52 16" stroke="url(#grad1)" stroke-width="4" fill="none"/>
</svg>`

const iconDoctors = `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="grad2" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" stop-color="#8b5cf6"/><stop offset="100%" stop-color="#ec4899"/>
  </linearGradient></defs>
  <circle cx="32" cy="22" r="10" stroke="url(#grad2)" stroke-width="4" fill="none"/>
  <path d="M12 56 Q32 44 52 56" stroke="url(#grad2)" stroke-width="4" fill="none"/>
</svg>`

const iconMeds = `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="grad3" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" stop-color="#8b5cf6"/><stop offset="100%" stop-color="#ec4899"/>
  </linearGradient></defs>
  <rect x="22" y="14" width="20" height="36" rx="6" stroke="url(#grad3)" stroke-width="4" fill="none"/>
  <path d="M32 14v36" stroke="url(#grad3)" stroke-width="4" stroke-linecap="round"/>
  <path d="M22 32h20" stroke="url(#grad3)" stroke-width="4" stroke-linecap="round"/>
</svg>`

async function loadData() {
  loading.value = true
  await new Promise((r) => setTimeout(r, 1300))

  chartData.value = [
    { mes: 'Jan', consultas: 2, exames: 1 },
    { mes: 'Fev', consultas: 4, exames: 2 },
    { mes: 'Mar', consultas: 5, exames: 3 },
    { mes: 'Abr', consultas: 7, exames: 5 },
    { mes: 'Mai', consultas: 6, exames: 4 },
    { mes: 'Jun', consultas: 8, exames: 6 }
  ]

  loading.value = false
}

function refreshData() {
  toast.value.show = true
  loadData()
  setTimeout(() => (toast.value.show = false), 3000)
}

onMounted(loadData)
</script>

<style scoped>
.dashboard-page {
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
  font-size: 3.2rem;
  font-weight: 900;
  margin: 0 0 0.8rem;
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
.subtitle {
  font-size: 1.3rem;
  color: #64748b;
  font-weight: 500;
}

.refresh-wrapper {
  text-align: center;
  margin-bottom: 3rem;
}
.refresh-btn {
  background: linear-gradient(135deg, #10b981, #059669);
  color: white;
  border: none;
  padding: 1rem 2.5rem;
  border-radius: 18px;
  font-size: 1.1rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 10px 30px rgba(16, 185, 129, 0.4);
  transition: all 0.3s;
}
.refresh-btn:hover {
  transform: translateY(-4px);
  box-shadow: 0 15px 40px rgba(16, 185, 129, 0.5);
}

.loader-container {
  display: flex;
  justify-content: center;
  padding: 6rem 0;
}
.loader {
  width: 80px;
  height: 80px;
  border: 8px solid #e2e8f0;
  border-top-color: #8b5cf6;
  border-radius: 50%;
  animation: spin 1s ease-in-out infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2.5rem;
  max-width: 1200px;
  margin: 0 auto 4rem;
}

/* CARDS CLICÁVEIS COM EFEITO INCRÍVEL */
.stat-card {
  background: white;
  border-radius: 28px;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.12);
  text-align: center;
  padding: 2.5rem 2rem;
  transition: all 0.4s ease;
  text-decoration: none;
  color: inherit;
  position: relative;
}
.stat-card.clickable:hover {
  transform: translateY(-20px) scale(1.04);
  box-shadow: 0 35px 80px rgba(139, 92, 246, 0.25);
}
.stat-card.clickable::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0;
  height: 0;
  background: rgba(139, 92, 246, 0.15);
  border-radius: 50%;
  transform: translate(-50%, -50%);
  transition: width 0.6s ease, height 0.6s ease;
  pointer-events: none;
}
.stat-card.clickable:active::after {
  width: 300px;
  height: 300px;
}

.card-header-bar {
  height: 8px;
  background: linear-gradient(90deg, #8b5cf6, #ec4899);
}

.icon-circle {
  width: 100px;
  height: 100px;
  margin: 0 auto 1.5rem;
  padding: 1.5rem;
  background: white;
  border-radius: 50%;
  box-shadow: 0 10px 30px rgba(139, 92, 246, 0.2);
}

.value {
  font-size: 3.8rem;
  font-weight: 900;
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  margin: 0;
}

.label {
  font-size: 1.2rem;
  font-weight: 700;
  color: #64748b;
  margin-top: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
}

.chart-section {
  max-width: 1200px;
  margin: 0 auto;
  background: white;
  border-radius: 28px;
  padding: 2.5rem;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.12);
}
.chart-section h2 {
  font-size: 2rem;
  font-weight: 800;
  text-align: center;
  margin-bottom: 2rem;
  background: linear-gradient(135deg, #10b981, #059669);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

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

/* Responsivo */
@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
  .page-header h1 {
    font-size: 2.6rem;
  }
}
</style>
