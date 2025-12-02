<template>
  <div class="config-page">
    <div class="config-header">
      <div class="header-content">
        <h1 class="title">
          <i class="fas fa-cogs"></i>
          Configurações
        </h1>
        <p class="subtitle">Gerencie todas as preferências da sua clínica</p>
      </div>
      <div class="header-actions">
        <button @click="descartarAlteracoes" class="btn-secondary">
          Descartar
        </button>
        <button @click="salvarTudo" class="btn-primary">
          <i class="fas fa-check"></i>
          Salvar Alterações
        </button>
      </div>
    </div>

    <div class="config-container">
      <!-- SIDEBAR -->
      <div class="sidebar">
        <div
          v-for="tab in tabs"
          :key="tab.id"
          @click="tabAtiva = tab.id"
          :class="{ active: tabAtiva === tab.id }"
          class="tab-item"
        >
          <i :class="tab.icon"></i>
          <span>{{ tab.nome }}</span>
        </div>
      </div>

      <!-- CONTEÚDO -->
      <div class="content">
        <!-- Clínica -->
        <div v-show="tabAtiva === 'clinica'" class="section">
          <h2>Dados da Clínica</h2>
          <div class="grid-2">
            <div class="field">
              <label>Nome da Clínica</label>
              <input v-model="dados.nome" placeholder="Vida+ Clínica Médica" />
            </div>
            <div class="field">
              <label>CNPJ</label>
              <input v-model="dados.cnpj" @input="formatCNPJ" maxlength="18" />
            </div>
          </div>
          <div class="grid-2">
            <div class="field">
              <label>Telefone Principal</label>
              <input v-model="dados.telefone" placeholder="(11) 98765-4321" />
            </div>
            <div class="field">
              <label>E-mail</label>
              <input type="email" v-model="dados.email" />
            </div>
          </div>
          <div class="field full">
            <label>Endereço Completo</label>
            <input v-model="dados.endereco" />
          </div>
        </div>

        <!-- Aparência -->
        <div v-show="tabAtiva === 'aparencia'" class="section">
          <h2>Aparência do Sistema</h2>
          <div class="colors-grid">
            <div class="color-box">
              <label>Cor Primária</label>
              <div
                class="color-preview"
                :style="{ backgroundColor: cores.primaria }"
              ></div>
              <input
                type="color"
                v-model="cores.primaria"
                class="color-input"
              />
              <code>{{ cores.primaria }}</code>
            </div>
            <div class="color-box">
              <label>Cor Secundária</label>
              <div
                class="color-preview"
                :style="{ backgroundColor: cores.secundaria }"
              ></div>
              <input
                type="color"
                v-model="cores.secundaria"
                class="color-input"
              />
              <code>{{ cores.secundaria }}</code>
            </div>
          </div>
          <p class="info-text">
            As cores são aplicadas automaticamente em botões, cabeçalhos e
            destaques do sistema.
          </p>
        </div>

        <!-- Horários -->
        <div v-show="tabAtiva === 'horarios'" class="section">
          <h2>Horário de Atendimento</h2>
          <div class="horarios-list">
            <div v-for="dia in diasSemana" :key="dia.id" class="horario-item">
              <div class="dia-header">
                <label class="toggle">
                  <input type="checkbox" v-model="horarios[dia.id].aberto" />
                  <span class="checkmark"></span>
                  <strong>{{ dia.nome }}</strong>
                </label>
              </div>
              <div
                class="horario-inputs"
                :class="{ disabled: !horarios[dia.id].aberto }"
              >
                <input
                  type="time"
                  v-model="horarios[dia.id].inicio"
                  :disabled="!horarios[dia.id].aberto"
                />
                <span>até</span>
                <input
                  type="time"
                  v-model="horarios[dia.id].fim"
                  :disabled="!horarios[dia.id].aberto"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- Notificações -->
        <div v-show="tabAtiva === 'notificacoes'" class="section">
          <h2>Notificações Automáticas</h2>
          <div class="options-list">
            <label class="option">
              <input type="checkbox" v-model="notificacoes.whatsapp" />
              <div class="info">
                <strong>WhatsApp</strong>
                <p>Enviar confirmação e lembretes pelo WhatsApp</p>
              </div>
              <span class="toggle-switch"></span>
            </label>
            <label class="option">
              <input type="checkbox" v-model="notificacoes.email" />
              <div class="info">
                <strong>E-mail</strong>
                <p>Lembrete automático 24h antes da consulta</p>
              </div>
              <span class="toggle-switch"></span>
            </label>
            <label class="option">
              <input type="checkbox" v-model="notificacoes.sms" />
              <div class="info">
                <strong>SMS</strong>
                <p>Confirmação no dia da consulta</p>
              </div>
              <span class="toggle-switch"></span>
            </label>
          </div>
        </div>

        <!-- Sistema -->
        <div v-show="tabAtiva === 'sistema'" class="section">
          <h2>Configurações do Sistema</h2>
          <div class="options-list">
            <div class="field">
              <label>Tempo médio por consulta (minutos)</label>
              <input
                type="number"
                v-model="sistema.tempoConsulta"
                min="15"
                max="120"
              />
            </div>
            <label class="option">
              <input type="checkbox" v-model="sistema.agendamentoOnline" />
              <div class="info">
                <strong>Permitir agendamento online</strong>
                <p>Pacientes poderão agendar pelo site ou app</p>
              </div>
              <span class="toggle-switch"></span>
            </label>
            <label class="option">
              <input type="checkbox" v-model="sistema.modoEscuro" />
              <div class="info">
                <strong>Modo Escuro</strong>
                <p>Ativar tema escuro em todo o sistema</p>
              </div>
              <span class="toggle-switch"></span>
            </label>
          </div>
        </div>

        <!-- Sobre -->
        <div v-show="tabAtiva === 'sobre'" class="section about">
          <div class="about-card">
            <div class="logo-placeholder">
              <i class="fas fa-heartbeat"></i>
            </div>
            <h3>Vida+ Clínica</h3>
            <p class="version">Versão 2.8.0 • Novembro 2025</p>
            <p class="desc">
              Sistema completo para gestão de clínicas médicas com foco em
              simplicidade e eficiência.
            </p>
            <div class="badges">
              <span class="badge vue">Vue 3</span>
              <span class="badge pinia">Pinia</span>
              <span class="badge tailwind">Tailwind</span>
            </div>  
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'

const tabAtiva = ref('clinica')

// Dados da clínica
const dadosOriginais = {
  nome: 'Vida+ Clínica Médica',
  cnpj: '12.345.678/0001-99',
  telefone: '(11) 98765-4321',
  email: 'contato@vidaplus.com.br',
  endereco: 'Av. Paulista, 1500 - Bela Vista, São Paulo - SP'
}

const dados = reactive({ ...dadosOriginais })
const cores = reactive({ primaria: '#8b5cf6', secundaria: '#ec4899' })

const horarios = reactive({
  segunda: { aberto: true, inicio: '08:00', fim: '18:00' },
  terca: { aberto: true, inicio: '08:00', fim: '18:00' },
  quarta: { aberto: true, inicio: '08:00', fim: '18:00' },
  quinta: { aberto: true, inicio: '08:00', fim: '18:00' },
  sexta: { aberto: true, inicio: '08:00', fim: '17:00' },
  sabado: { aberto: true, inicio: '08:00', fim: '12:00' },
  domingo: { aberto: false, inicio: '09:00', fim: '13:00' }
})

const notificacoes = reactive({ whatsapp: true, email: true, sms: false })
const sistema = reactive({
  tempoConsulta: 30,
  agendamentoOnline: true,
  modoEscuro: false
})

const tabs = [
  { id: 'clinica', nome: 'Clínica', icon: 'fas fa-hospital' },
  { id: 'aparencia', nome: 'Aparência', icon: 'fas fa-palette' },
  { id: 'horarios', nome: 'Horários', icon: 'fas fa-clock' },
  { id: 'notificacoes', nome: 'Notificações', icon: 'fas fa-bell' },
  { id: 'sistema', nome: 'Sistema', icon: 'fas fa-cog' },
  { id: 'sobre', nome: 'Sobre', icon: 'fas fa-info-circle' }
]

const diasSemana = [
  { id: 'segunda', nome: 'Segunda-feira' },
  { id: 'terca', nome: 'Terça-feira' },
  { id: 'quarta', nome: 'Quarta-feira' },
  { id: 'quinta', nome: 'Quinta-feira' },
  { id: 'sexta', nome: 'Sexta-feira' },
  { id: 'sabado', nome: 'Sábado' },
  { id: 'domingo', nome: 'Domingo' }
]

function formatCNPJ() {
  let v = dados.cnpj.replace(/\D/g, '').slice(0, 14)
  v = v.replace(/^(\d{2})(\d)/, '$1.$2')
  v = v.replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
  v = v.replace(/\.(\d{3})(\d)/, '.$1/$2')
  v = v.replace(/(\d{4})(\d)/, '$1-$2')
  dados.cnpj = v
}

function salvarTudo() {
  alert('Todas as configurações foram salvas com sucesso!')
}

function descartarAlteracoes() {
  if (confirm('Descartar todas as alterações?')) {
    Object.assign(dados, dadosOriginais)
  }
}
</script>

<style scoped>
.config-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #f8fafc 0%, #e2e8ff 100%);
  padding: 24px;
}

.config-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
  flex-wrap: wrap;
  gap: 16px;
}

.title {
  font-size: 32px;
  font-weight: 800;
  color: #1e293b;
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 0;
}

.subtitle {
  color: #64748b;
  margin: 4px 0 0;
  font-size: 16px;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.btn-primary,
.btn-secondary {
  padding: 12px 24px;
  border-radius: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-primary {
  background: #8b5cf6;
  color: white;
  border: none;
}

.btn-primary:hover {
  background: #7c3aed;
  transform: translateY(-2px);
}

.btn-secondary {
  background: transparent;
  color: #64748b;
  border: 2px solid #e2e8f0;
}

.btn-secondary:hover {
  background: #f1f5f9;
}

.config-container {
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: 32px;
  background: white;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1);
}

.sidebar {
  background: #1e293b;
  padding: 24px 0;
}

.tab-item {
  padding: 16px 28px;
  color: #94a3b8;
  display: flex;
  align-items: center;
  gap: 14px;
  cursor: pointer;
  transition: all 0.3s;
  font-weight: 500;
}

.tab-item:hover {
  background: rgba(139, 92, 246, 0.15);
  color: white;
}
.tab-item.active {
  background: #8b5cf6;
  color: white;
  font-weight: 600;
}

.content {
  padding: 40px;
  overflow-y: auto;
}

.section h2 {
  font-size: 24px;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 28px;
  padding-bottom: 12px;
  border-bottom: 3px solid #e0e7ff;
}

.grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  margin-bottom: 24px;
}
.field.full {
  grid-column: 1 / -1;
}

.field label {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  color: #334155;
}

.field input {
  width: 100%;
  padding: 14px 16px;
  border: 2px solid #e2e8f0;
  border-radius: 12px;
  font-size: 15px;
  transition: all 0.3s;
}

.field input:focus {
  outline: none;
  border-color: #8b5cf6;
  box-shadow: 0 0 0 5px rgba(139, 92, 246, 0.1);
}

/* Cores */
.colors-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 24px;
  margin-bottom: 20px;
}

.color-box {
  text-align: center;
}

.color-preview {
  width: 100%;
  height: 120px;
  border-radius: 16px;
  margin: 12px 0;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
}

.color-input {
  width: 100%;
  height: 50px;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  margin: 8px 0;
}

.info-text {
  color: #64748b;
  font-size: 14px;
  font-style: italic;
}

/* Horários */
.horarios-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.horario-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 18px;
  background: #f8fafc;
  border-radius: 14px;
  border: 1px solid #e2e8f0;
}

.dia-header {
  display: flex;
  align-items: center;
  gap: 12px;
}
.horario-inputs {
  display: flex;
  align-items: center;
  gap: 12px;
}
.horario-inputs input {
  width: 130px;
  padding: 10px;
}
.horario-inputs.disabled {
  opacity: 0.5;
}

/* Switches */
.option,
.toggle {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 0;
  cursor: pointer;
}

.info strong {
  display: block;
  color: #1e293b;
}
.info p {
  margin: 4px 0 0;
  color: #64748b;
  font-size: 14px;
}

.toggle-switch,
.checkmark {
  position: relative;
  width: 56px;
  height: 30px;
  background: #cbd5e1;
  border-radius: 50px;
  transition: 0.3s;
}

.toggle-switch:before,
.checkmark:before {
  content: '';
  position: absolute;
  width: 26px;
  height: 26px;
  left: 2px;
  top: 2px;
  background: white;
  border-radius: 50%;
  transition: 0.3s;
}

input:checked + .toggle-switch,
input:checked + .checkmark {
  background: #10b981;
}

input:checked + .toggle-switch:before,
input:checked + .checkmark:before {
  transform: translateX(26px);
}

/* Sobre */
.about {
  text-align: center;
  padding: 40px;
}
.about-card {
  max-width: 500px;
  margin: 0 auto;
}
.logo-placeholder {
  width: 120px;
  height: 120px;
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  border-radius: 50%;
  margin: 0 auto 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 48px;
}

.version {
  color: #8b5cf6;
  font-weight: 700;
  margin: 16px 0;
}
.desc {
  color: #475569;
  line-height: 1.6;
}
.badges {
  margin: 24px 0;
  display: flex;
  justify-content: center;
  gap: 12px;
  flex-wrap: wrap;
}
.badge {
  padding: 8px 16px;
  border-radius: 30px;
  font-size: 13px;
  font-weight: 700;
  color: white;
}
.badge.vue {
  background: #42b883;
}
.badge.pinia {
  background: #ff9f1c;
}
.badge.tailwind {
  background: #06b6d4;
}
.footer {
  color: #94a3b8;
  margin-top: 32px;
  font-style: italic;
}

/* Responsivo */
@media (max-width: 1024px) {
  .config-container {
    grid-template-columns: 1fr;
  }
  .sidebar {
    flex-direction: row;
    overflow-x: auto;
    padding: 16px;
  }
  .grid-2 {
    grid-template-columns: 1fr;
  }
}
</style>
