import { createRouter, createWebHistory } from 'vue-router'
import Login from '../views/Login.vue'

const routes = [
  //rotas para a tela de paciente
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Login.vue'),
    meta: { hideLayout: true }
  },
  {
    path: '/dashboard',
    name: 'dashboard',
    component: () => import('../views/Home.vue'),
    meta: { title: 'Página Inicial' }
  },

  {
    path: '/doctors',
    name: 'medicos',
    component: () => import('../views/Doctors.vue'),
    meta: { title: 'Médicos' }
  },
  {
    path: '/mensagens',
    name: 'mensagens',
    component: () => import('../views/Mensagem.vue'),
    meta: { title: 'Mensagens' }
  },
  {
    path: '/mensagens/:id',
    name: 'mensagem-detalhe',
    component: () => import('../components/MensagemDetalhe.vue'),
    meta: { title: 'Detalhe da Mensagem' }
  },
  {
    path: '/medicacao',
    name: 'medicacao',
    component: () => import('../views/Medicação.vue'),
    meta: { title: 'Medicação' }
  },
  {
    path: '/configuracao',
    name: 'configuracao',
    component: () => import('../views/Configuracao.vue'),
    meta: { title: 'Configuração' }
  },
  {
    path: '/perfil',
    name: 'perfil',
    component: () => import('../views/Profile.vue'),
    meta: { title: 'Perfil' }
  },
  {
    path: '/tomarremedio',
    name: 'remedio',
    component: () => import('../views/Medicação.vue'),
    meta: { title: 'Medicações' }
  },
  {
    path: '/minhasconsultas',
    name: 'minhasconsultas',
    component: () => import('../views/Minhasconsultas.vue'),
    meta: { title: 'Minha consultas' }
  },

  //Rotas para a tela do médico

  {
    path: '/dashboardmedico',
    name: 'dashboardmedico',
    component: () => import('../views/DashboardMedico.vue'),
    meta: { title: 'Página Inicial Médico' }
  },
  {
    path: '/pacientes',
    name: 'pacientes',
    component: () => import('../views/Pacientes.vue'),
    meta: { title: 'Pacientes' }
  },
  {
    path: '/agenda',
    name: 'agenda',
    component: () => import('../views/Agenda.vue'),
    meta: { title: 'Agenda' }
  },
  {
    path: '/mensagemmedico',
    name: 'Mensagem',
    component: () => import('../views/MensagemMedico.vue'),
    meta: { title: 'Mensagem' }
  },
  {
    path: '/configuracaomedico',
    name: 'configuracaomedico',
    component: () => import('../views/ConfiguracaoMedico.vue'),
    meta: { title: 'Configuração' }
  },
  {
    path: '/atendimento',
    name: 'atendimento',
    component: () => import('../views/Meusatendimentos.vue'),
    meta: { title: 'Meus Atendimentos' }
  },
  {
    path: '/perfilmedico',
    name: 'perfilmedico',
    component: () => import('../views/Profilemedico.vue'),
    meta: { title: 'Meu perfil' }
  },
  {
    path: '/admdashboard',
    component: () => import('../views/AdmDashboard.vue'),
    meta: { title: 'adm-inicial' }
  },
  {
    path: '/adm-medicos',
    component: () => import('../views/AdmMedico.vue'),
    meta: { title: 'adm-medicos' }
  },
  {
    path: '/adm-pacientes',
    component: () => import('../views/AdmPacientes.vue'),
    meta: { title: 'adm-pacientes' }
  },
  {
    path: '/adm-horarios',
    component: () => import('../views/AdmHorarios.vue'),
    meta: { title: 'adm-horario' }
  },
  {
    path: '/adm-agendamentos',
    component: () => import('../views/AdmAgendamento.vue'),
    meta: { title: 'adm-agendamento' }
  },
  {
    path: '/adm-config',
    component: () => import('../views/AdmConfiguracao.vue'),
    meta: { title: 'adm-configuração' }
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

// Guard global para alterar título da página
router.beforeEach((to, from, next) => {
  document.title = to.meta.title || 'VidaPlus'
  next()
})

export default router
