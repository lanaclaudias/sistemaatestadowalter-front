<template>
  <div class="redefinir-senha">
    <h2>Redefinir senha</h2>
    <p v-if="!token">Token ausente. Verifique o link recebido por e‑mail.</p>

    <form v-if="token" @submit.prevent="submit">
      <label>Nova senha</label>
      <input type="password" v-model="novaSenha" required minlength="6" />

      <label>Confirmar senha</label>
      <input type="password" v-model="confirmaSenha" required minlength="6" />

      <div style="margin-top:10px">
        <button type="submit" :disabled="loading">{{ loading ? 'Aguarde...' : 'Redefinir senha' }}</button>
      </div>
    </form>

    <p v-if="mensagem" :style="{ color: sucesso ? 'green' : 'red', marginTop: '10px' }">{{ mensagem }}</p>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const token = ref('')
const novaSenha = ref('')
const confirmaSenha = ref('')
const mensagem = ref('')
const sucesso = ref(false)
const loading = ref(false)

onMounted(() => {
  token.value = route.query.token || ''
})

async function submit () {
  mensagem.value = ''
  sucesso.value = false

  if (!token.value) { mensagem.value = 'Token ausente.'; return }
  if (!novaSenha.value || novaSenha.value !== confirmaSenha.value) { mensagem.value = 'Senhas não conferem.'; return }
  if (novaSenha.value.length < 6) { mensagem.value = 'Senha deve ter pelo menos 6 caracteres.'; return }

  loading.value = true
  try {

    const res = await axios.post('http://localhost:3001/redefinir-senha/confirm', {
      token: token.value,
      novaSenha: novaSenha.value
    })
    mensagem.value = res.data?.message || 'Senha redefinida com sucesso.'
    sucesso.value = true
    setTimeout(() => router.push({ name: 'Home' }).catch(()=>{}), 1500)
  } catch (e) {
    mensagem.value = e.response?.data?.message || 'Erro ao redefinir senha.'
    sucesso.value = false
    console.error('redefinir-senha error', e)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.redefinir-senha { max-width:420px; margin:36px auto; padding:18px; background:#fff; border-radius:8px; }
input { width:100%; padding:10px; border:1px solid #ccc; border-radius:6px; box-sizing:border-box; margin-bottom:8px; }
button { padding:10px 14px; border-radius:6px; background:#2544bf; color:#fff; border:none; cursor:pointer; }
</style>