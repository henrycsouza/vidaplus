<template>
  <main class="perfil-container">
    <h1 class="page-title">Perfil do Médico</h1>

    <section class="perfil-card">
      <div class="perfil-header">
        <img
          src="https://randomuser.me/api/portraits/men/45.jpg"
          alt="Foto do Médico"
          class="perfil-avatar"
        />
        <div>
          <h2 class="perfil-nome">Dr. João Silva</h2>
          <p class="perfil-especialidade">Cardiologista</p>
        </div>
      </div>

      <div class="perfil-detalhes">
        <p><strong>Email:</strong> joao.silva@hospital.com</p>
        <p><strong>Telefone:</strong> (11) 99999-9999</p>
        <p><strong>CRM:</strong> 123456-SP</p>
        <p><strong>Endereço:</strong> Av. Paulista, 1000 - São Paulo</p>
      </div>

      <div class="perfil-actions">
        <button class="btn editar">Editar Perfil</button>
      </div>
    </section>
  </main>
</template>

<script setup>
// Futuro: conectar com dados reais via API
</script>

<style scoped>
/* ===== Container Principal ===== */
.perfil-container {
  padding: 40px 24px;
  background: #f9fafb;
  min-height: 100vh;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.page-title {
  font-size: 24px;
  font-weight: bold;
  color: #111827;
  margin-bottom: 24px;
}

/* ===== Card do Perfil ===== */
.perfil-card {
  background: #ffffff;
  padding: 32px;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  max-width: 650px;
  margin: 0 auto;
}

/* ===== Header do Perfil ===== */
.perfil-header {
  display: flex;
  align-items: center;
  gap: 16px;
  border-bottom: 1px solid #e5e7eb;
  padding-bottom: 16px;
  margin-bottom: 20px;
}

.perfil-avatar {
  width: 90px;
  height: 90px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid #0098f0;
}

.perfil-nome {
  font-size: 22px;
  font-weight: 600;
  color: #111827;
}

.perfil-especialidade {
  font-size: 15px;
  color: #6b7280;
}

/* ===== Detalhes ===== */
.perfil-detalhes {
  margin-bottom: 20px;
  font-size: 15px;
  color: #374151;
  line-height: 1.6;
}

.perfil-detalhes p {
  margin: 6px 0;
}

.perfil-detalhes strong {
  color: #111827;
}

/* ===== Botões ===== */
.perfil-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.btn {
  padding: 10px 18px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  border: none;
  transition: all 0.2s ease;
}

.btn.editar {
  background: #0098f0;
  color: white;
}

.btn.editar:hover {
  background: #0098f0b4;
}

.btn.sair {
  background: #ef4444;
  color: white;
}

.btn.sair:hover {
  background: #dc2626;
}
</style>
