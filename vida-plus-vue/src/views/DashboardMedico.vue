<template>
  <div class="medico-dashboard">
    <!-- Header -->
    <header class="dashboard-header">
      <div class="welcome">
        <h1>
          Bem-vindo de volta, <span>Dr. {{ medico.nome }}</span>
        </h1>
        <p>{{ saudacaoDoDia }}, hoje é {{ dataAtualFormatada }}</p>
      </div>

      <div class="header-actions">
        <button @click="novoPaciente" class="btn-primary">Novo Paciente</button>
        <button @click="verAgendaCompleta" class="btn-secondary">
          Agenda Completa
        </button>
      </div>
    </header>

    <!-- Loader -->
    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
      <p>Carregando seu painel...</p>
    </div>

    <!-- Conteúdo -->
    <div v-else class="dashboard-content">
      <!-- Stats -->
      <div class="stats-grid">
        <div class="stat-card gradient-blue">
          <div class="icon"><i class="fas fa-calendar-check"></i></div>
          <div class="info">
            <h3>{{ stats.hoje }}</h3>
            <p>Consultas Hoje</p>
          </div>
          <div class="trend up">+12%</div>
        </div>

        <div class="stat-card gradient-purple">
          <div class="icon"><i class="fas fa-clock"></i></div>
          <div class="info">
            <h3>{{ stats.proximas }}</h3>
            <p>Próximas 2h</p>
          </div>
          <div class="trend">{{ proximasEmBreve }}</div>
        </div>

        <div class="stat-card gradient-green">
          <div class="icon"><i class="fas fa-users"></i></div>
          <div class="info">
            <h3>{{ stats.mes }}</h3>
            <p>Este Mês</p>
          </div>
          <div class="trend up">+8%</div>
        </div>

        <div
          class="stat-card gradient-orange"
          :class="{ critical: stats.alertas > 0 }"
        >
          <div class="icon"><i class="fas fa-bell"></i></div>
          <div class="info">
            <h3>{{ stats.alertas }}</h3>
            <p>Alertas</p>
          </div>
          <div class="trend critical" v-if="stats.alertas > 0">
            Ação necessária
          </div>
        </div>
      </div>

      <!-- Próximos Pacientes -->
      <section class="next-patients">
        <div class="section-header">
          <h2>Próximos Pacientes</h2>
          <span class="badge">{{ proximosPacientes.length }} hoje</span>
        </div>

        <div class="patients-list">
          <div
            v-for="(p, i) in proximosPacientes"
            :key="p.id"
            class="patient-item"
            :class="{ 'next-up': i === 0, 'in-consultation': p.emConsulta }"
          >
            <div class="patient-time">
              <strong>{{ p.hora }}</strong>
              <span class="countdown">{{ p.tempoRestante }}</span>
            </div>

            <div class="patient-main">
              <div
                class="avatar"
                :style="{ backgroundImage: `url(${p.avatar})` }"
              ></div>
              <div class="patient-data">
                <h4>{{ p.nome }}</h4>
                <p class="motivo">{{ p.motivo }}</p>
                <div class="tags">
                  <span v-if="p.convenio" class="tag convenio">{{
                    p.convenio
                  }}</span>
                  <span v-if="p.alergia" class="tag alert">Alergia</span>
                </div>
              </div>
            </div>

            <div class="patient-actions">
              <button
                @click.stop="abrirProntuario(p)"
                class="btn-small outline"
              >
                Prontuário
              </button>
              <button
                @click.stop="iniciarConsulta(p)"
                class="btn-small primary"
                :disabled="p.emConsulta"
              >
                {{ p.emConsulta ? 'Em consulta' : 'Iniciar' }}
              </button>
            </div>
          </div>

          <div v-if="proximosPacientes.length === 0" class="empty-state">
            Dia livre! Aproveite o descanso
          </div>
        </div>
      </section>

      <!-- GRÁFICOS (agora funcionam 100%) -->
      <div class="charts-grid">
        <div class="chart-card">
          <h3>Atendimentos Semanais</h3>
          <canvas ref="weeklyChart"></canvas>
        </div>
        <div class="chart-card">
          <h3>Evolução Mensal</h3>
          <canvas ref="monthlyChart"></canvas>
        </div>
      </div>
    </div>

    <!-- Modal Prontuário -->
    <teleport to="body">
      <div
        v-if="prontuarioOpen"
        class="modal-overlay"
        @click="prontuarioOpen = false"
      >
        <div class="prontuario-modal" @click.stop>
          <button @click="prontuarioOpen = false" class="modal-close">X</button>

          <div class="prontuario-header">
            <img :src="pacienteSelecionado?.avatar" class="avatar-large" />
            <div>
              <h2>{{ pacienteSelecionado?.nome }}</h2>
              <p>
                CPF: {{ formatCPF(pacienteSelecionado?.cpf) }} •
                {{ pacienteSelecionado?.idade }} anos
              </p>
            </div>
          </div>

          <div class="prontuario-content">
            <p
              style="
                text-align: center;
                color: #64748b;
                margin-top: 4rem;
                font-size: 1.1rem;
              "
            >
              Prontuário completo em desenvolvimento...<br />
              Em breve: anamnese, prescrições, exames e evolução.
            </p>
          </div>
        </div>
      </div>
    </teleport>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { Chart, registerables } from 'chart.js'
Chart.register(...registerables)

const loading = ref(true)
const medico = ref({ nome: 'Pedro Almeida' })

const currentHour = new Date().getHours()
const saudacaoDoDia = computed(() =>
  currentHour < 12 ? 'Bom dia' : currentHour < 18 ? 'Boa tarde' : 'Boa noite'
)
const dataAtualFormatada = computed(() =>
  new Date().toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
)

const stats = ref({ hoje: 7, proximas: 3, mes: 68, alertas: 1 })

const proximosPacientes = ref([
  {
    id: 1,
    nome: 'Ana Silva Oliveira',
    cpf: '12345678900',
    idade: 38,
    hora: '14:30',
    tempoRestante: 'em 12 min',
    motivo: 'Retorno - Hipertensão',
    convenio: 'Unimed',
    alergia: true,
    avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
    emConsulta: false
  },
  {
    id: 2,
    nome: 'João Costa',
    cpf: '98765432100',
    idade: 45,
    hora: '15:00',
    tempoRestante: 'em 42 min',
    motivo: 'Primeira consulta',
    convenio: 'Bradesco',
    alergia: false,
    avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
    emConsulta: false
  },
  {
    id: 3,
    nome: 'Maria Oliveira',
    cpf: '45678912399',
    idade: 62,
    hora: '16:15',
    tempoRestante: 'em 1h 47min',
    motivo: 'Exames de rotina',
    convenio: 'Particular',
    alergia: false,
    avatar: 'https://randomuser.me/api/portraits/women/68.jpg',
    emConsulta: false
  }
])

const proximasEmBreve = computed(() => {
  const count = proximosPacientes.value.filter(
    (p) =>
      p.tempoRestante.includes('em') &&
      parseInt(p.tempoRestante.match(/\d+/)?.[0] || 999) <= 30
  ).length
  return count ? `${count} em breve` : 'Tudo tranquilo'
})

const prontuarioOpen = ref(false)
const pacienteSelecionado = ref(null)

const weeklyChart = ref(null)
const monthlyChart = ref(null)
let chartWeekly = null
let chartMonthly = null

const initCharts = async () => {
  await nextTick()
  if (!weeklyChart.value || !monthlyChart.value) return

  chartWeekly?.destroy()
  chartMonthly?.destroy()

  chartWeekly = new Chart(weeklyChart.value, {
    type: 'bar',
    data: {
      labels: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'],
      datasets: [
        {
          data: [6, 8, 7, 9, 7, 4],
          backgroundColor: '#8b5cf6',
          borderRadius: 12,
          barThickness: 35
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true } }
    }
  })

  chartMonthly = new Chart(monthlyChart.value, {
    type: 'line',
    data: {
      labels: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago'],
      datasets: [
        {
          data: [45, 52, 58, 61, 59, 68, 75, 82],
          borderColor: '#10b981',
          backgroundColor: 'rgba(16,185,129,0.1)',
          tension: 0.4,
          fill: true,
          pointRadius: 6,
          pointHoverRadius: 9
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } }
    }
  })
}

function novoPaciente() {
  alert('Abrir cadastro de paciente')
}
function verAgendaCompleta() {
  alert('Redirecionar para agenda completa')
}
function abrirProntuario(p) {
  pacienteSelecionado.value = p
  prontuarioOpen.value = true
}
function iniciarConsulta(p) {
  if (confirm(`Iniciar consulta com ${p.nome}?`)) p.emConsulta = true
}
function formatCPF(cpf) {
  return cpf
    ? cpf
        .replace(/\D/g, '')
        .replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')
    : ''
}

onMounted(() => {
  setTimeout(() => {
    loading.value = false
    initCharts()
  }, 800)
})

onUnmounted(() => {
  chartWeekly?.destroy()
  chartMonthly?.destroy()
})
</script>

<style scoped>
.medico-dashboard {
  min-height: 100vh;
  background: linear-gradient(135deg, #f0f9ff 0%, #e0e7ff 100%);
  padding: 2rem;
  font-family: Inter, sans-serif;
}
.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 3rem;
  flex-wrap: wrap;
  gap: 1.5rem;
}
.welcome h1 {
  font-size: 2.6rem;
  font-weight: 900;
  color: #1e293b;
  margin: 0;
}
.welcome h1 span {
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
.welcome p {
  color: #64748b;
  font-size: 1.2rem;
  margin-top: 0.5rem;
}
.header-actions {
  display: flex;
  gap: 1rem;
}
.btn-primary,
.btn-secondary {
  padding: 1rem 1.8rem;
  border-radius: 16px;
  font-weight: 700;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  transition: all 0.3s;
}
.btn-primary {
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  color: #fff;
  box-shadow: 0 10px 30px rgba(139, 92, 246, 0.3);
}
.btn-primary:hover {
  transform: translateY(-4px);
  box-shadow: 0 20px 40px rgba(139, 92, 246, 0.4);
}
.btn-secondary {
  background: #fff;
  color: #475569;
  border: 2px solid #e2e8f0;
}
.loading-state {
  text-align: center;
  padding: 6rem 0;
}
.spinner {
  width: 80px;
  height: 80px;
  border: 6px solid #e0e7ff;
  border-top: 6px solid #8b5cf6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1.5rem;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 2rem;
  margin-bottom: 3rem;
}
.stat-card {
  background: #fff;
  padding: 2rem;
  border-radius: 24px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.08);
  display: flex;
  align-items: center;
  gap: 1.5rem;
  position: relative;
  overflow: hidden;
  transition: all 0.4s;
}
.stat-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 6px;
  background: linear-gradient(90deg, #8b5cf6, #ec4899);
}
.stat-card:hover {
  transform: translateY(-12px);
  box-shadow: 0 25px 60px rgba(0, 0, 0, 0.15);
}
.stat-card .icon {
  width: 80px;
  height: 80px;
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
  color: #fff;
}
.gradient-blue .icon {
  background: linear-gradient(135deg, #3b82f6, #6366f1);
}
.gradient-green .icon {
  background: linear-gradient(135deg, #10b981, #22c55e);
}
.gradient-purple .icon {
  background: linear-gradient(135deg, #8b5cf6, #a855f7);
}
.gradient-orange .icon {
  background: linear-gradient(135deg, #f97316, #f59e0b);
}
.stat-card .info h3 {
  font-size: 2.6rem;
  font-weight: 800;
  margin: 0;
  color: #1e293b;
}
.trend {
  margin-left: auto;
  font-weight: 600;
}
.trend.up {
  color: #10b981;
}
.trend.critical {
  color: #ef4444;
  animation: pulse 2s infinite;
}
@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.7;
  }
}
.next-patients {
  background: #fff;
  border-radius: 24px;
  padding: 2rem;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.08);
  margin-bottom: 3rem;
}
.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}
.section-header h2 {
  font-size: 1.6rem;
  color: #1e293b;
  display: flex;
  align-items: center;
  gap: 0.8rem;
}
.badge {
  background: #e0e7ff;
  color: #6366f1;
  padding: 6px 14px;
  border-radius: 30px;
  font-weight: 600;
  font-size: 0.9rem;
}
.patients-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.patient-item {
  display: flex;
  align-items: center;
  padding: 1.5rem;
  border-radius: 20px;
  background: #f8fafc;
  border: 2px solid transparent;
  transition: all 0.4s ease;
}
.patient-item.next-up {
  border-color: #8b5cf6;
  background: linear-gradient(135deg, #f3e8ff, #fef3c7);
  box-shadow: 0 10px 30px rgba(139, 92, 246, 0.2);
}
.patient-item.in-consultation {
  border-color: #10b981;
  background: linear-gradient(135deg, #f0fdf4, #dcfce7);
}
.patient-time {
  text-align: center;
  min-width: 110px;
}
.patient-time strong {
  font-size: 1.6rem;
  color: #1e293b;
  display: block;
}
.countdown {
  font-size: 0.95rem;
  color: #8b5cf6;
  font-weight: 600;
}
.patient-main {
  display: flex;
  align-items: center;
  gap: 1.2rem;
  flex: 1;
}
.avatar {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background-size: cover;
  border: 4px solid #e0e7ff;
}
.patient-data h4 {
  margin: 0;
  font-size: 1.2rem;
  color: #1e293b;
}
.patient-data p {
  margin: 0.4rem 0 0;
  color: #64748b;
  font-size: 0.95rem;
}
.tags {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}
.tag {
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 700;
}
.tag.convenio {
  background: #e0e7ff;
  color: #6366f1;
}
.tag.alert {
  background: #fee2e2;
  color: #dc2626;
}
.patient-actions {
  display: flex;
  gap: 0.8rem;
}
.btn-small {
  padding: 0.6rem 1.2rem;
  border-radius: 12px;
  font-size: 0.9rem;
  font-weight: 600;
  border: none;
  cursor: pointer;
  transition: all 0.2s;
}
.btn-small.outline {
  background: transparent;
  color: #64748b;
  border: 2px solid #e2e8f0;
}
.btn-small.primary {
  background: #8b5cf6;
  color: #fff;
}
.empty-state {
  text-align: center;
  padding: 4rem;
  color: #94a3b8;
}
.charts-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
}
.chart-card {
  background: #fff;
  padding: 2rem;
  border-radius: 20px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.08);
  height: 420px;
  display: flex;
  flex-direction: column;
}
.chart-card h3 {
  margin: 0 0 1.5rem;
  color: #1e293b;
  font-size: 1.3rem;
  font-weight: 600;
}
.chart-card canvas {
  width: 100% !important;
  height: 100% !important;
}
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(12px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  padding: 20px;
}
.prontuario-modal {
  background: #fff;
  width: 90%;
  max-width: 800px;
  border-radius: 24px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 30px 100px rgba(0, 0, 0, 0.3);
  position: relative;
}
.modal-close {
  position: absolute;
  top: 20px;
  right: 20px;
  background: #f1f5f9;
  border: none;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  cursor: pointer;
  font-size: 20px;
  color: #64748b;
}
.prontuario-header {
  padding: 40px 40px 20px;
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  color: #fff;
  display: flex;
  align-items: center;
  gap: 24px;
  border-radius: 24px 24px 0 0;
  margin: -32px -32px 32px;
}
.avatar-large {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  border: 6px solid #fff;
}
@media (max-width: 1024px) {
  .charts-grid {
    grid-template-columns: 1fr;
  }
}
@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
  .patient-item {
    flex-direction: column;
    text-align: center;
  }
  .patient-actions {
    margin-top: 1rem;
  }
}
</style>
