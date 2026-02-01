<template>
  <div class="cad-empresa">
    <h2>Cadastro de Empresa</h2>

    <form @submit.prevent="submit">
      <label>Nome da empresa</label>
      <input v-model="nome" type="text" required />

      <label>CNPJ</label>
      <input v-model="cnpj" type="text" placeholder="00.000.000/0000-00" required />

      <label>Telefone / Contato</label>
      <input v-model="contato" type="text" placeholder="(00) 00000-0000" required />

      <label>Nome do representante</label>
      <input v-model="representante" type="text" required />

      <label>E-mail administrativo</label>
      <input v-model="email" type="email" required />

      <label>Senha</label>
      <input v-model="senha" type="password" required />

      <label>Confirmar senha</label>
      <input v-model="senhaConfirm" type="password" required />

      <div style="margin-top:12px;">
        <button type="submit">Salvar</button>
        <button type="button" @click="cancelar" style="margin-left:8px">Cancelar</button>
      </div>

      <p v-if="mensagem" :style="{ color: sucesso ? 'green' : 'red' }">{{ mensagem }}</p>
    </form>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const router = useRouter()
const nome = ref('')
const cnpj = ref('')
const contato = ref('')
const representante = ref('')
const email = ref('')
const senha = ref('')
const senhaConfirm = ref('')
const mensagem = ref('')
const sucesso = ref(false)

const validar = () => {
  if (!nome.value.trim()) return 'Informe o nome da empresa.'
  if (!cnpj.value.trim()) return 'Informe o CNPJ.'
  if (!contato.value.trim()) return 'Informe o contato.'
  if (!representante.value.trim()) return 'Informe o representante.'
  if (!email.value.trim()) return 'Informe o e-mail.'
  if (!senha.value) return 'Informe a senha.'
  if (senha.value !== senhaConfirm.value) return 'As senhas não conferem.'
  if (senha.value.length < 6) return 'Senha deve ter pelo menos 6 caracteres.'
  return null
}

const submit = async () => {
  mensagem.value = ''
  sucesso.value = false
  const err = validar()
  if (err) { mensagem.value = err; return }

  try {
    const payload = {
      nome: nome.value,
      cnpj: cnpj.value,
      contato: contato.value,
      representante: representante.value,
      email: email.value,
      senha: senha.value
    }
    const res = await axios.post('http://localhost:3001/api/empresas', payload)
    if (res.data && res.data.success) {
      mensagem.value = 'Empresa cadastrada com sucesso.'
      sucesso.value = true
      setTimeout(() => router.push({ name: 'TabelaCATs' }), 800)
    } else {
      mensagem.value = res.data?.message || 'Erro ao salvar.'
    }
  } catch (e) {
    console.error(e)
    mensagem.value = 'Erro de conexão com o servidor.'
  }
}

const cancelar = () => router.back()
</script>
<style scoped>
.cad-empresa {
  max-width: 520px;
  margin: 40px auto;
  padding: 28px 32px;
  background: #f8f9fc;
  border-radius: 12px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.08);
  font-family: 'Poppins', sans-serif;
}

.cad-empresa h2 {
  text-align: center;
  color: #2e4760;
  margin-bottom: 24px;
  font-weight: 700;
}

label {
  display: block;
  margin-top: 14px;
  font-weight: 600;
  color: #4a5a7a;
  font-size: 0.95rem;
}

input {
  width: 100%;
  padding: 12px 14px;
  border: 1px solid #cfd8e8;
  border-radius: 8px;
  margin-top: 6px;
  background: #fff;
  transition: all 0.3s ease;
  font-size: 0.95rem;
  box-sizing: border-box;
}

input:focus {
  border-color: #6c63ff;
  box-shadow: 0 0 8px rgba(108, 99, 255, 0.3);
  outline: none;
}

.form-buttons {
  margin-top: 20px;
  display: flex;
  justify-content: flex-start;
  gap: 12px;
}

button {
  padding: 12px 20px;
  border-radius: 8px;
  border: none;
  background: linear-gradient(135deg, #0b3067, #0c0b47);
  color: #fff;
  cursor: pointer;
  font-weight: 600;
  font-size: 0.95rem;
  transition: all 0.3s ease;
  min-width: 120px;
}

button:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 15px rgba(15, 41, 126, 0.4);
}

button[type="button"] {
  background: #fff;
  color: #0b1556;
  border: 2px solid #2544bf;
}

button[type="button"]:hover {
  background: #27316b;
  color: #fff;
}

p {
  margin-top: 16px;
  font-weight: 600;
  font-size: 0.95rem;
  word-break: break-word;
}
</style>
