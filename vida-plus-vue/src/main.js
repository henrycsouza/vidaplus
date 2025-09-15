import { createApp } from 'vue'
import App from './App.vue'
import router from '../src/router' // <-- IMPORTA O ROUTER

const app = createApp(App)

app.use(router) // <-- USA O ROUTER ANTES DE MONTAR

app.mount('#app')
