<template>
  <div class="login-container">
    <!-- LADO ESQUERDO -->
    <div class="login-left">
      <div class="logo-area">
        <div class="logo-box">
               <img :src="logo" alt="Logo" class="logo-img" />
        </div>
      </div>
    </div>

    <!-- LADO DIREITO -->
    <div class="login-right">
      <div class="login-card">
        <h2>Bem-vindo!</h2>

        <!-- FORM LOGIN -->
        <form v-if="tela === 'login'" @submit.prevent="login">
          <input v-model="email" type="email" placeholder="E-mail" required class="form-input" />
          <input v-model="senha" type="password" placeholder="Senha" required class="form-input" />
          <button type="submit" class="btn-login">Entrar</button>
        </form>

        <!-- FORM RECUPERAR SENHA -->
        <form v-else @submit.prevent="recuperarSenha">
          <input v-model="emailRecuperar" type="email" placeholder="Digite seu e-mail" required class="form-input" />
          <button type="submit" class="btn-login">Enviar recuperação</button>
          <button type="button" class="btn-cancelar" @click="tela = 'login'">Voltar ao login</button>
          <p v-if="recuperarMsg" class="erro">{{ recuperarMsg }}</p>
        </form>

        <p v-if="erro" class="erro">{{ erro }}</p>

        <button
          v-if="tela === 'login'"
          type="button"
          class="btn-recuperar"
          @click="tela = 'recuperar'"
        >
          Esqueceu a senha?
        </button>

        <p v-if="tentativas > 0 && tela === 'login'" class="tentativas">
          Tentativas de login: {{ tentativas }}
        </p>

       
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import axios from 'axios'
import { useRouter, useRoute } from 'vue-router'
import logo from '../assets/logo.png'
const router = useRouter()
const route = useRoute()
const emit = defineEmits(['login-success']) 

const tela = ref('login')
const email = ref('')
const senha = ref('')
const erro = ref('')
const tentativas = ref(0)
const emailRecuperar = ref('')
const recuperarMsg = ref('')

const login = async () => {
  erro.value = ''
  try {
    const res = await axios.post('http://localhost:3001/login', { email: email.value, senha: senha.value })
    if (res.data.success) {
      const { usuario, token } = res.data  
      
      let userType = 'user'
      const isMainCompany = !usuario.dbName || usuario.dbName === 'main' || !usuario.dbName.startsWith('tenant_')
      
      if (isMainCompany) {
        userType = 'admin'
      } else if (usuario.papel === 'admin' || usuario.tipo === 'admin') {
        userType = 'admin'
      } else if (usuario.papel === 'super_admin' || usuario.tipo === 'super_admin') {
        userType = 'super_admin'
      }
      
      const userData = {
        token,
        usuario: JSON.stringify(usuario),
        userType,
        empresaId: usuario.empresaId || ''
      }
      
      Object.entries(userData).forEach(([key, value]) => {
        localStorage.setItem(key, value)
      })
      
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      
      console.log(`🔑 Login: ${usuario.nome} | Tipo: ${userType} | DB: ${usuario.dbName || 'main'}`)
      
      emit('login-success')
      
      const isAdmin = userType === 'admin' || userType === 'super_admin'
      await router.replace({ name: isAdmin ? 'CadastrarCAT' : 'TabelaCATs' })
      
    } else {
      tentativas.value++
      erro.value = res.data.message || 'Usuário ou senha inválidos'
    }
  } catch (e) {
    console.error('Erro de login:', e)
    tentativas.value++
    if (e.response) {
      if (e.response.status === 401) {
        erro.value = 'E-mail ou senha incorretos'
      } else if (e.response.status === 500) {
        erro.value = 'Erro interno do servidor. Tente novamente.'
      } else {
        erro.value = e.response.data?.message || 'Erro ao fazer login'
      }
    } else if (e.request) {
      erro.value = 'Erro de conexão. Verifique sua internet.'
    } else {
      erro.value = 'Erro inesperado. Tente novamente.'
    }
  }
}

const recuperarSenha = async () => {
  recuperarMsg.value = ''
  try {
    const tenantId = localStorage.getItem('tenantId') || localStorage.getItem('empresaId') || ''
    const url = tenantId
      ? `http://localhost:3001/api/tenant/${tenantId}/usuarios/solicitar-redefinicao`
      : 'http://localhost:3001/recuperar-senha'
    const res = await axios.post(url, { email: emailRecuperar.value.trim().toLowerCase() })
    recuperarMsg.value = res.data?.message || 'Se o e-mail existir, você receberá instruções.'
  } catch (e) {
    if (e.response && e.response.data && e.response.data.message) {
      recuperarMsg.value = e.response.data.message
    } else {
      recuperarMsg.value = 'Se o e-mail existir, você receberá instruções.'
    }
    console.error('recuperarSenha error', e)
  }
}
</script>

<style scoped>
/* Layout principal */
.login-container {
  display: flex;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  font-family: 'Inter', sans-serif;
}

/* --- Lado Esquerdo (logo) --- */
.login-left {
  width: 50%;
  background-color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  background-image: repeating-linear-gradient(
    45deg,
    rgba(200, 200, 200, 0.1) 0,
    rgba(200, 200, 200, 0.1) 1px,
    transparent 1px,
    transparent 40px
  );
}

.logo-box {
  width: 150px;
  height: 150px;
  background-color: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 15px;
}

.logo-img {
  width: 600px;
  height: auto;
  border-radius: 10px;
}

/* --- Lado Direito (formulário) --- */
.login-right {
  width: 50%;
  background: linear-gradient(135deg, #395c8a, #304c74);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
}

.login-card {
  backdrop-filter: blur(10px);
  padding: 40px;
  width: 360px;
  text-align: center;
}

.login-card h2 {
  margin-bottom: 25px;
  color: #fff;
  font-size: 1.8rem;
  font-weight: 600;
}

/* Campos */
.form-input {
  width: 100%;
  padding: 12px;
  margin-bottom: 16px;
  

  font-size: 15px;
  box-sizing: border-box;
}

.form-input::placeholder {
  color: #a0a9b7;
}

/* Botões */
.btn-login {
  width: 100%;
  padding: 12px;
  background: #0c2746;
  color: white;
  font-weight: 700;
  font-size: 1rem;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: 0.2s;
}

.btn-login:hover {
  background: #143a65;
}

.btn-cancelar {
  width: 100%;
  padding: 10px;
  background: #ccc;
  color: #222;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  margin-top: 10px;
}

.btn-recuperar {
  margin-top: 10px;
  background: transparent;
  color: #dce3f0;
  border: none;
  cursor: pointer;
  font-size: 0.9rem;
}

.btn-recuperar:hover {
  text-decoration: underline;
}

/* Link cadastro */
.link-cadastro {
  margin-top: 15px;
  color: #dce3f0;
  font-weight: 500;
  cursor: pointer;
  font-size: 0.95rem;
}

.link-cadastro:hover {
  text-decoration: underline;
}

/* Mensagens */
.erro {
  color: #ff6b6b;
  background: rgba(255, 107, 107, 0.1);
  padding: 10px;
  border-radius: 6px;
  margin-top: 8px;
}

.tentativas {
  color: #ffbe33;
  background: rgba(255, 190, 51, 0.1);
  padding: 8px;
  border-radius: 6px;
  margin-top: 6px;
  font-size: 0.9rem;
}

/* Responsividade */
@media (max-width: 768px) {
  .login-container {
    flex-direction: column;
  }

  .login-left, .login-right {
    width: 100%;
    height: 50%;
  }

  .login-card {
    width: 90%;
  }
}
</style>
