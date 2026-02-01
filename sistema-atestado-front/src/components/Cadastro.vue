<template>
  <div class="admin-container">
    <h2>Administração de Usuários</h2>
    
  
    
    <!-- Informações da Empresa -->
    <div class="empresa-info">
      <h3>Informações da Empresa</h3>
      <div class="empresa-card">
        <div class="empresa-dados">
          <p><strong>Empresa:</strong> {{ empresa.nome || 'Carregando...' }}</p>
          <p><strong>Responsável:</strong> {{ empresa.representante || 'Carregando...' }}</p>
          <p><strong>E-mail:</strong> {{ empresa.email || 'Carregando...' }}</p>
        </div>
      </div>
    </div>

<div class="limites-info">
      <h4>Limites do Sistema</h4>
      <div class="limites-grid">
        <div class="limite-item">
          <span class="limite-label">Administradores:</span>
          <span class="limite-valor">{{ contarPorTipo('admin') }}</span>
          <span class="limite-desc">(empresa + 2 adicionais)</span>
        </div>
        <div class="limite-item">
          <span class="limite-label">Usuários:</span>
          <span class="limite-valor">{{ contarPorTipo('user') }}</span>
        </div>
    <div class="limite-item total">
  <span class="limite-label">Total:</span>
  <span class="limite-valor">{{ usuariosFiltrados.length + 1 }}</span>
  <span class="limite-desc">(máximo 5 pessoas)</span>
</div>
      </div>
    </div>

    <!-- Tabela de Usuários -->
   <div class="usuarios-section">
  <div class="section-header">
    <h3>Usuários do Sistema</h3>
    <button @click="mostrarFormulario = true" class="btn-adicionar">
      <i class="fas fa-plus"></i>
      Adicionar Usuário
    </button>
  </div>
      
       <div class="tabela-usuarios">
    <table>
      <thead>
        <tr>
          <th>Nome</th>
          <th>E-mail</th>
          <th>Tipo</th>
         
          <th>status</th>
          <th>Último Acesso</th>
           <th>Ações</th>
        </tr>
      </thead>
      <tbody>
            <!-- Linha FIXA da empresa principal -->
      <tr class="empresa-principal">
        <td><strong>{{ empresa.nome || 'Empresa Principal' }}</strong></td>
        <td><strong>{{ empresa.email || 'Carregando...' }}</strong></td>
        <td>
          <span class="badge badge-empresa">Empresa Principal</span>
        </td>
          <td>
          <span class="status-badge status-admin">
            <i class="fas fa-circle status-dot"></i>
            Sistema
          </span>
        </td>
        <td>
          <div class="ultimo-acesso">Sempre ativo</div>
        </td>
        <td>
          <span class="texto-fixo">Não removível</span>
        </td>
      </tr>
          <tr v-for="usuario in usuariosFiltrados" :key="usuario.id">
        <td>{{ usuario.nome }}</td>
        <td>{{ usuario.email }}</td>
        <td>
          <span class="badge" :class="usuario.papel === 'admin' ? 'badge-admin' : 'badge-user'">
            {{ usuario.papel === 'admin' ? 'Administrador' : 'Usuário' }}
          </span>
        </td>
        <td>
          <span class="status-badge" :class="getStatusClass(usuario)">
                  <i class="fas fa-circle status-dot"></i>
                  {{ getStatusText(usuario) }}
                </span>
              </td>
              <td>
                <div class="ultimo-acesso">
                  <div v-if="usuario.ultimo_acesso">
                    {{ formatarDataHora(usuario.ultimo_acesso) }}
                  </div>
                  <div v-else class="nunca-acessou">
                    Nunca acessou
                  </div>
                </div>
              </td>
              <td>
                <button @click="editarUsuario(usuario)" class="btn-editar">
                  <i class="fas fa-edit"></i>
                </button>
                <button @click="removerUsuario(usuario.id)" class="btn-remover">
                  <i class="fas fa-trash"></i>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
        
         <p v-if="usuariosFiltrados.length === 0" class="sem-usuarios">
      Nenhum usuário adicional cadastrado ainda.
    </p>
      </div>
    </div>

    <!-- Modal do Formulário -->
    <div v-if="mostrarFormulario" class="modal-overlay" @click="fecharFormulario">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>{{ usuarioEditando ? 'Editar Usuário' : 'Novo Usuário' }}</h3>
          <button @click="fecharFormulario" class="btn-fechar">&times;</button>
        </div>
        
        <form @submit.prevent="salvarUsuario">
          <input v-model="form.nome" type="text" placeholder="Nome completo" required class="form-input" />
          <input v-model="form.email" type="email" placeholder="E-mail" required class="form-input" />
          <input v-if="!usuarioEditando" v-model="form.senha" type="password" placeholder="Senha" required class="form-input" />
          <input v-if="!usuarioEditando" v-model="form.confirmarSenha" type="password" placeholder="Confirme a senha" required class="form-input" />
          <select v-model="form.tipo" required class="form-input">
            <option value="">Selecione o tipo de usuário</option>
            <option value="user">Usuário</option>
            <option value="admin">Administrador</option>
          </select>
          
          <div class="modal-actions">
            <button type="button" @click="fecharFormulario" class="btn-cancelar">Cancelar</button>
            <button type="submit" class="btn-salvar">
              {{ usuarioEditando ? 'Atualizar' : 'Cadastrar' }}
            </button>
          </div>
        </form>
        
        <p v-if="erro" class="erro">{{ erro }}</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed,onUnmounted } from 'vue'
import axios from 'axios'

const empresa = ref({})
const usuarios = ref([])
const mostrarFormulario = ref(false)
const usuarioEditando = ref(null)
const erro = ref('')

const intervaloPing = ref(null)
const intervaloAtualizacao = ref(null)

const form = ref({
  nome: '',
  email: '',
  senha: '',
  confirmarSenha: '',
  tipo: ''
})



// Buscar informações da empresa
async function buscarEmpresa() {
  try {
    const token = localStorage.getItem('token')
    const res = await axios.get('http://localhost:3001/api/empresa-info', {
      headers: { Authorization: `Bearer ${token}` }
    })
    if (res.data.success) {
      empresa.value = res.data.empresa
    }
  } catch (e) {
    console.warn('Erro ao buscar empresa:', e.message)
  }
}

// Buscar usuários do tenant
// ...existing code...
// Buscar usuários do tenant
async function buscarUsuarios() {
  try {
    const token = localStorage.getItem('token')
    console.log('🔄 Buscando usuários...')
    
    const res = await axios.get('http://localhost:3001/api/tenant/usuarios', {
      headers: { Authorization: `Bearer ${token}` }
    })
    
    console.log('📡 Resposta completa da API:', res.data)
    
    if (res.data.success) {
      usuarios.value = res.data.usuarios
      console.log('🔍 DEBUG - Usuários recebidos:', res.data.usuarios)
      
      // EXPANDIR LOGS PARA VER O CONTEÚDO COMPLETO
      if (res.data.usuarios.length > 0) {
        const primeiroUsuario = res.data.usuarios[0]
        console.log('🔍 DEBUG - Primeiro usuário COMPLETO:', JSON.stringify(primeiroUsuario, null, 2))
        console.log('🔍 DEBUG - Colunas disponíveis:', Object.keys(primeiroUsuario))
        console.log('🔍 DEBUG - ultimo_acesso:', primeiroUsuario.ultimo_acesso)
        console.log('🔍 DEBUG - status_online:', primeiroUsuario.status_online)
        console.log('🔍 DEBUG - ultimo_ping:', primeiroUsuario.ultimo_ping)
        
        // Verificar cada usuário
        res.data.usuarios.forEach((usuario, index) => {
          console.log(`🔍 Usuário ${index + 1} (${usuario.nome}):`, {
            ultimo_acesso: usuario.ultimo_acesso,
            status_online: usuario.status_online,
            ultimo_ping: usuario.ultimo_ping
          })
        })
      }
    } else {
      console.warn('❌ API retornou erro:', res.data.message)
    }
  } catch (e) {
    console.error('❌ Erro ao buscar usuários:', e)
    console.error('❌ Response data:', e.response?.data)
  }
}
// ...existing code...

function isUsuarioOnline(usuario) {
  console.log('🔍 Verificando se usuário está online:', usuario.nome, {
    ultimo_ping: usuario.ultimo_ping,
    status_online: usuario.status_online
  })
  
  // CORRIGIR: Se o status_online é true, considerar online independente do ping
  // (usuário pode estar em outra aba sem fazer ping)
  if (usuario.status_online) {
    // Se tem ping recente (menos de 10 minutos), definitivamente online
    if (usuario.ultimo_ping) {
      const agora = new Date()
      const ultimoPing = new Date(usuario.ultimo_ping)
      const diferencaMinutos = (agora - ultimoPing) / (1000 * 60)
      
      console.log('⏰ Diferença em minutos:', diferencaMinutos)
      
      // Se ping foi há menos de 10 minutos, online
      if (diferencaMinutos < 10) {
        console.log('✅ Usuário online (ping recente)')
        return true
      }
      
      // Se ping foi há mais de 30 minutos, considerar offline
      if (diferencaMinutos > 30) {
        console.log('❌ Usuário offline (ping muito antigo)')
        return false
      }
      
      // Entre 10-30 minutos: se status_online é true, considerar online
      console.log('⚠️ Usuário possivelmente online (status true, ping intermediário)')
      return true
    } else {
      // Não tem ping mas status é true: provavelmente acabou de logar
      console.log('⚠️ Usuário online (sem ping mas status true)')
      return true
    }
  }
  
  console.log('❌ Usuário offline (status_online = false)')
  return false
}
function getStatusText(usuario) {
  const online = isUsuarioOnline(usuario)
  console.log(`🏷️ Status para ${usuario.nome}: ${online ? 'Online' : 'Offline'}`)
  return online ? 'Online' : 'Offline'
}

function getStatusClass(usuario) {
  const online = isUsuarioOnline(usuario)
  const classes = {
    'status-online': online,
    'status-offline': !online
  }
  console.log(`🎨 Classes CSS para ${usuario.nome}:`, classes)
  return classes
}

function formatarDataHora(dataHora) {
  if (!dataHora) return 'Nunca acessou'
  
  const data = new Date(dataHora)
  const agora = new Date()
  const diferencaMs = agora - data
  const diferencaMinutos = Math.floor(diferencaMs / (1000 * 60))
  const diferencaHoras = Math.floor(diferencaMinutos / 60)
  const diferencaDias = Math.floor(diferencaHoras / 24)
  
  if (diferencaMinutos < 1) {
    return 'Agora mesmo'
  } else if (diferencaMinutos < 60) {
    return `${diferencaMinutos} min atrás`
  } else if (diferencaHoras < 24) {
    return `${diferencaHoras}h atrás`
  } else if (diferencaDias < 7) {
    return `${diferencaDias} dias atrás`
  } else {
    return data.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }
}
// ...existing code...
async function enviarPing() {
  try {
    const token = localStorage.getItem('token')
    console.log('📡 Enviando ping...')
    
    // VERIFICAR O TOKEN antes de enviar
    const tokenParts = token.split('.')
    const payload = JSON.parse(atob(tokenParts[1]))
    console.log('🔍 Token payload:', payload)
    
    const response = await axios.post('http://localhost:3001/api/ping', {}, {
      headers: { Authorization: `Bearer ${token}` }
    })
    
    console.log('✅ Ping enviado com sucesso:', response.data)
  } catch (error) {
    console.error('❌ Erro ao enviar ping:', error)
  }
}
// ...existing code...
async function atualizarUsuarios() {
  await buscarUsuarios()
}
// Salvar usuário (criar ou editar)
async function salvarUsuario() {
  erro.value = ''
  
  // Verificar se as senhas conferem (apenas para novos usuários)
  if (!usuarioEditando.value && form.value.senha !== form.value.confirmarSenha) {
    erro.value = 'As senhas não conferem.'
    return
  }

  // Verificar limites antes de criar novo usuário
  if (!usuarioEditando.value) {
    const adminsTenant = usuarios.value.filter(u => u.papel === 'admin').length
    const usersTenant = usuarios.value.filter(u => u.papel === 'user').length

    // Empresa (1) + máximo 2 admins adicionais = 3 admins total
    if (form.value.tipo === 'admin' && adminsTenant >= 2) {
      erro.value = 'Limite atingido: máximo 2 administradores adicionais permitidos.'
      return
    }
    
    // Máximo 2 usuários
    if (form.value.tipo === 'user' && usersTenant >= 2) {
      erro.value = 'Limite atingido: máximo 2 usuários permitidos.'
      return
    }
    
    // Total: empresa (1) + admins (2) + users (2) = 5 máximo
    if (usuarios.value.length >= 4) {
      erro.value = 'Limite máximo atingido: 5 pessoas no total (empresa + 4 usuários).'
      return
    }
  }

  const payload = {
    nome: form.value.nome,
    email: form.value.email,
    papel: form.value.tipo || 'user'
  }
  
  // Incluir senha apenas para novos usuários
  if (!usuarioEditando.value) {
    payload.senha = form.value.senha
  }

  try {
    const token = localStorage.getItem('token')
    
    if (usuarioEditando.value) {
      // Editar usuário existente
      console.log('🔄 Editando usuário:', usuarioEditando.value.id)
      await axios.put(`http://localhost:3001/api/tenant/usuarios/${usuarioEditando.value.id}`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      })
      alert('Usuário atualizado com sucesso')
    } else {
      // Criar novo usuário
      console.log('🆕 Criando novo usuário no tenant existente')
      console.log('📡 URL:', 'http://localhost:3001/api/tenant/usuarios')
      console.log('📦 Payload:', payload)
      
      await axios.post('http://localhost:3001/api/tenant/usuarios', payload, {
        headers: { Authorization: `Bearer ${token}` }
      })
      alert('Usuário criado com sucesso')
    }
    
    // Fechar modal e atualizar lista
    fecharFormulario()
    await buscarUsuarios()
    
  } catch (e) {
    console.error('❌ Erro ao salvar usuário:', e)
    console.error('❌ Response:', e.response?.data)
    
    if (e.response?.status === 409) {
      erro.value = e.response.data.message || 'E-mail já cadastrado'
    } else if (e.response?.status === 400) {
      erro.value = e.response.data.message || 'Erro de validação/limite'
    } else if (e.response?.status === 401) {
      erro.value = 'Sessão expirada. Faça login novamente.'
    } else {
      erro.value = 'Erro ao salvar usuário. Tente novamente.'
    }
  }
}
function contarPorTipo(tipo) {
  const contadorTenant = usuarios.value.filter(u => u.papel === tipo).length
  
  if (tipo === 'admin') {
    return contadorTenant + 1 // +1 pela empresa principal
  }
  
  return contadorTenant
}

const usuariosFiltrados = computed(() => {
  // Remove qualquer usuário que tenha o mesmo email da empresa
  return usuarios.value.filter(usuario => {
    return usuario.email !== empresa.value.email
  })
})

// Editar usuário
function editarUsuario(usuario) {
  usuarioEditando.value = usuario
  form.value = {
    nome: usuario.nome,
    email: usuario.email,
    tipo: usuario.papel,
    senha: '',
    confirmarSenha: ''
  }
  mostrarFormulario.value = true
}

// Remover usuário
async function removerUsuario(id) {
  if (!confirm('Tem certeza que deseja remover este usuário?')) return
  
  try {
    const token = localStorage.getItem('token')
    await axios.delete(`http://localhost:3001/api/tenant/usuarios/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    alert('Usuário removido com sucesso')
    await buscarUsuarios()
  } catch (e) {
    console.error('Erro ao remover usuário:', e)
    alert('Erro ao remover usuário')
  }
}

// Fechar formulário
function fecharFormulario() {
  mostrarFormulario.value = false
  usuarioEditando.value = null
  form.value = { nome: '', email: '', senha: '', confirmarSenha: '', tipo: '' }
  erro.value = ''
}

onMounted(() => {
  console.log('🚀 Cadastro.vue montado - iniciando...')
  buscarEmpresa()
  buscarUsuarios()
  
  // ENVIAR PING IMEDIATO ao montar o componente
  enviarPing()
  
  // Enviar ping a cada 2 minutos para manter usuário online
  intervaloPing.value = setInterval(enviarPing, 120000) // 2 minutos
  console.log('⏰ Ping automático iniciado')
  
  // Atualizar lista de usuários a cada 30 segundos
  intervaloAtualizacao.value = setInterval(atualizarUsuarios, 30000) // 30 segundos
  console.log('🔄 Atualização automática iniciada')
})

onUnmounted(() => {
  console.log('🛑 Cadastro.vue desmontado - limpando intervalos...')
  
  // Limpar intervalos quando componente for desmontado
  if (intervaloPing.value) {
    clearInterval(intervaloPing.value)
    console.log('⏰ Ping automático parado')
  }
  if (intervaloAtualizacao.value) {
    clearInterval(intervaloAtualizacao.value)
    console.log('🔄 Atualização automática parada')
  }
})


</script>
<style scoped>
.admin-container {
  font-family: 'Segoe UI', Roboto, Arial, sans-serif;
  background: linear-gradient(135deg, #f4f7fb, #eef1f6);
  padding: 32px;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08);
  animation: fadeIn 0.4s ease-in-out;
  max-width: 1200px;
  margin: 20px auto;
}

h2 {
  text-align: center;
  color: #0b3067;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 32px;
}

/* ---------- LIMITE INFO ---------- */
.limites-info {
  background: #fff;
  padding: 18px 24px;
  border-radius: 12px;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.05);
  margin-bottom: 30px;
}

.limites-info h4 {
  color: #1e3d59;
  font-weight: 700;
  margin-bottom: 12px;
}

.limites-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}

.limite-item {
  flex: 1;
  min-width: 220px;
  background: #f9fbfd;
  border: 1px solid #d0d6e0;
  border-radius: 10px;
  padding: 14px 16px;
  transition: all 0.25s ease;
}
.limite-item:hover {
  background: #fff;
  transform: translateY(-2px);
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.06);
}

.limite-label {
  font-weight: 600;
  color: #1e3d59;
}

.limite-valor {
  font-weight: 700;
  color: #0b3067;
  margin-left: 6px;
}

.limite-desc {
  font-size: 13px;
  color: #555;
  margin-left: 4px;
  font-style: italic;
}

/* ---------- EMPRESA INFO ---------- */
.empresa-info {
  margin-bottom: 30px;
}

.empresa-info h3 {
  color: #0b3067;
  font-weight: 700;
  margin-bottom: 14px;
}

.empresa-card {
  background: #fff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.05);
}

.empresa-dados p {
  color: #2f3e4d;
  margin: 6px 0;
  font-size: 15px;
}

/* ---------- USUÁRIOS SECTION ---------- */
.usuarios-section {
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.05);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 18px;
}

.section-header h3 {
  color: #0b3067;
  font-weight: 700;
}

.btn-adicionar {
  background: linear-gradient(135deg, #0b3067, #0c0b47);
  color: white;
  border: none;
  padding: 10px 18px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.25s ease;
  display: flex;
  align-items: center;
  gap: 8px;
}
.btn-adicionar:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
}

/* ---------- TABELA ---------- */
.tabela-usuarios table {
  width: 100%;
  border-collapse: collapse;
  background: #f9fbfd;
  border-radius: 10px;
  overflow: hidden;
}

th {
  background: #0b3067;
  color: white;
  text-align: left;
  padding: 12px 16px;
  font-weight: 600;
  font-size: 14px;
}

td {
  padding: 12px 16px;
  border-bottom: 1px solid #e2e6ec;
  color: #2f3e4d;
}

tr:hover td {
  background: #f1f4f8;
}

.badge {
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 600;
}

.badge-admin {
  background: #0b3067;
  color: #fff;
}

.badge-user {
  background: #007bff15;
  color: #0b3067;
}

/* ---------- BOTÕES DE AÇÃO ---------- */
.btn-editar,
.btn-remover {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 16px;
  margin-right: 8px;
  transition: color 0.2s ease, transform 0.2s ease;
}

.btn-editar {
  color: #007bff;
}
.btn-editar:hover {
  color: #0056b3;
  transform: scale(1.15);
}

.btn-remover {
  color: #e74c3c;
}
.btn-remover:hover {
  color: #c0392b;
  transform: scale(1.15);
}

.sem-usuarios {
  text-align: center;
  color: #777;
  font-style: italic;
  padding: 16px 0;
}

/* ---------- MODAL ---------- */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(15, 23, 42, 0.45);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 99;
  animation: fadeIn 0.3s ease-in-out;
}

.modal-content {
  background: #fff;
  padding: 28px;
  border-radius: 14px;
  width: 100%;
  max-width: 460px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
  animation: slideUp 0.35s ease;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 18px;
}

.modal-header h3 {
  color: #0b3067;
  font-weight: 700;
}

.btn-fechar {
  background: none;
  border: none;
  font-size: 26px;
  color: #888;
  cursor: pointer;
  transition: color 0.25s ease;
}
.btn-fechar:hover {
  color: #0b3067;
}

.form-input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #d0d6e0;
  border-radius: 8px;
  font-size: 15px;
  background: #f9fbfd;
  transition: all 0.2s ease;
  margin-bottom: 14px;
}
.form-input:focus {
  outline: none;
  border-color: #007bff;
  background: #fff;
  box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.15);
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.btn-cancelar {
  background: #f1f4f8;
  border: none;
  padding: 10px 18px;
  border-radius: 8px;
  cursor: pointer;
  color: #333;
  font-weight: 600;
  transition: all 0.25s ease;
}
.btn-cancelar:hover {
  background: #e4e8ef;
}

.btn-salvar {
  background: linear-gradient(135deg, #0b3067, #0c0b47);
  border: none;
  color: white;
  padding: 10px 18px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.25s ease;
}
.btn-salvar:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
}

.erro {
  color: #e74c3c;
  font-weight: 600;
  text-align: center;
  margin-top: 10px;
}

/* ---------- ANIMAÇÕES ---------- */
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}
/* LINHA DA EMPRESA PRINCIPAL - DESTAQUE */
.empresa-principal {
  background: #e8f5e8 !important;
  border-left: 4px solid #28a745;
}

.empresa-principal td {
  font-weight: 600;
}

.badge-empresa {
  background: #d4edda;
  color: #155724;
  font-weight: 700;
}

.texto-fixo {
  color: #6c757d;
  font-style: italic;
  font-size: 0.9rem;
}
.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  transition: all 0.3s ease;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

/* Status ONLINE - Verde */
.status-online {

  color: #155724;

}

.status-online:hover {
  background: linear-gradient(135deg, #c3e6cb 0%, #b1dfbb 100%);
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(40, 167, 69, 0.2);
}

/* Status OFFLINE - Vermelho */
.status-offline {

  color: #721c24;

}

.status-offline:hover {
  background: linear-gradient(135deg, #f5c6cb 0%, #f1b0b7 100%);
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(220, 53, 69, 0.2);
}

/* Status SISTEMA - Cinza */
.status-admin {
  background: linear-gradient(135deg, #e2e3e5 0%, #d6d8db 100%);
  color: #383d41;
  border: 1px solid #d6d8db;
}

.status-admin:hover {
  background: linear-gradient(135deg, #d6d8db 0%, #c6c8ca 100%);
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(108, 117, 125, 0.2);
}

/* Pontos de status (círculos) */
.status-dot {
  font-size: 10px;
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.2));
}

/* Ponto ONLINE - Verde pulsante */
.status-online .status-dot {
  color: #28a745;
  animation: pulseGreen 2s infinite ease-in-out;
}

/* Ponto OFFLINE - Vermelho */
.status-offline .status-dot {
  color: #dc3545;
  animation: none;
}

/* Ponto SISTEMA - Cinza */
.status-admin .status-dot {
  color: #6c757d;
  animation: none;
}

/* Animação de pulso para status online */
@keyframes pulseGreen {
  0% { 
    opacity: 1; 
    transform: scale(1);
    color: #28a745;
  }
  50% { 
    opacity: 0.6; 
    transform: scale(1.1);
    color: #20c997;
  }
  100% { 
    opacity: 1; 
    transform: scale(1);
    color: #28a745;
  }
}

/* Efeito de brilho para status online */
.status-online {
  position: relative;
  overflow: hidden;
}

.status-online::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.4), transparent);
  animation: shimmerGreen 3s infinite;
}

@keyframes shimmerGreen {
  0% { left: -100%; }
  100% { left: 100%; }
}

/* ========== ESTILO DA COLUNA DE STATUS ========== */

/* Centralizar a coluna de status */
th:nth-child(4), td:nth-child(4) { /* Coluna Status */
  width: 120px;
  text-align: center;
  padding: 8px;
}

/* ========== ÚLTIMO ACESSO - CORES COMPLEMENTARES ========== */

.ultimo-acesso {
  font-size: 13px;
  font-weight: 500;
  color: #495057;
  text-align: center;
}

.nunca-acessou {
  font-style: italic;
  color: #adb5bd;
  opacity: 0.8;
}

/* ========== RESPONSIVE - STATUS ========== */

@media (max-width: 768px) {
  .status-badge {
    padding: 4px 8px;
    font-size: 10px;
    gap: 4px;
  }
  
  .status-dot {
    font-size: 8px;
  }
  
  th:nth-child(4), td:nth-child(4) {
    width: 80px;
    padding: 4px;
  }
}
tr:has(.status-online) {
  background: rgba(40, 167, 69, 0.02);
  border-left: 3px solid #28a745;
}

/* Linha da tabela com usuário offline */
tr:has(.status-offline) {
  background: rgba(220, 53, 69, 0.02);
  border-left: 3px solid #dc3545;
}

/* Hover especial para linhas com status */
tr:has(.status-online):hover {
  background: rgba(40, 167, 69, 0.05);
}

tr:has(.status-offline):hover {
  background: rgba(220, 53, 69, 0.05);
}

</style>
