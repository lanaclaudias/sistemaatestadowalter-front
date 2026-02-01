<template>
  <div id="app">
    <!-- header visível somente quando hideLayout == false -->
   <!-- header visível somente quando hideLayout == false -->
<header v-if="!hideLayout" :class="{ 'header-white': isLogged && isHome }">
  <div class="header-inner">
    <div v-if="isHome" class="welcome-wrap">
      <!-- vazio ou mensagem caso queira -->
    </div>

    <div v-if="isLogged && !isHome" class="user-info" @mouseenter="showDropdown = true" @mouseleave="showDropdown = false" title="Usuário conectado">
        <!-- Avatar clicável / seletor de imagem -->
      <input ref="avatarInput" type="file" accept="image/*" @change="onAvatarChange" style="display:none" />
      <img :src="avatarSrc" class="user-avatar" alt="Avatar" @click="openAvatarPicker" title="Clique para alterar avatar" />
    <div class="user-details">
        <div class="user-name"> {{ userName }} 👤</div>
     </div>
      
    <!-- dropdown que aparece ao passar o mouse -->
   <div v-if="showDropdown" class="user-dropdown">
  <router-link to="/cadastro" class="dropdown-item">
    <i class="fas fa-user-cog"></i>
    Administrador
  </router-link>
  <!-- ✅ CORRIGIR: Chamar handleLogout em vez de logout -->
  <a href="#" @click.prevent="handleLogout" class="dropdown-item">
    <i class="fas fa-sign-out-alt"></i>
    Logout
  </a>
</div>
    </div>
  </div>
</header>

    <!-- sidebar / nav visível somente quando hideLayout == false -->
    <nav v-if="!hideLayout && showNav" class="main-nav">
      <div class="nav-brand">
        <img src="./assets/logo3.png" alt="Logo Sistema CAT" class="logo-img" />
      </div>

      <div class="nav-menu">
 <router-link 
    v-if="userType === 'admin'" 
    to="/cadastrar-cat" 
    class="nav-btn" 
    :class="{ active: route.name === 'CadastrarCAT' }" 
    title="Cadastrar CAT">
    <i class="fas fa-file-circle-plus"></i>
    <p>Adicionar atestado</p>
  </router-link>

  <router-link to="/tabela-cats" class="nav-btn" :class="{ active: route.name === 'TabelaCATs' }" title="Tabela CATs">
    <i class="fas fa-table-list"></i>
    <p>Acervo Técnico</p>
  </router-link>
   

 <router-link to="/classificacao" class="nav-btn" :class="{ active: route.name === 'Classificacao' }" title="classificacao">
    <i class="fas fa-ranking-star"></i>
    <p>classificação</p>
  </router-link>

  <router-link to="/cadastro-empresa" class="nav-btn" :class="{ active: route.name === 'CadastroEmpresa' }" title="Cadastro de Empresa">
    <i class="fas fa-building"></i>
    <p>Cadastrar empresa</p>
  </router-link>

  <div class="nav-spacer" />
</div>

      
    </nav>

    <!-- router-view: usa container com nav ou full quando esconder layout -->
    <div v-if="!hideLayout" class="container" :class="{ 'container--with-nav': showNav }">
      <router-view />
    </div>

    <div v-else class="container-full">
      <router-view />
    </div>

    <!-- footer visível somente quando hideLayout == false -->
    <footer v-if="!hideLayout" class="main-footer">
      <p>
        © 2025 - Desenvolvido por <span class="brand">LCsoftwares</span>
        <img src="./assets/lcsoftwares.png" alt="LCsoftwares" class="footer-logo" />
      </p>
    </footer>
  </div>
</template>

<script setup>
import { useRoute, useRouter } from 'vue-router'
import { computed, watch, ref } from 'vue'
import axios from 'axios' // ✅ ADICIONAR import do axios
import fallbackAvatar from './assets/lcsoftwares.png'




const route = useRoute()
const router = useRouter()
const showDropdown = ref(false)

const hideLayout = computed(() => {
  return route.name === 'Home' || !!route.meta?.hideLayout
})

const showNav = computed(() => !hideLayout.value && !route.meta?.hideNav)

const user = ref(JSON.parse(localStorage.getItem('usuario') || 'null'))
const isLogged = computed(() => !!user.value)
const isHome = computed(() => route.name === 'Home' || route.path === '/')

const userName = computed(() => {
  if (!user.value) return ''
  return user.value.nome ?? user.value.name ?? user.value.email ?? ''
})

const userType = computed(() => {
  return localStorage.getItem('userType') || 'user'
})

watch(() => route.fullPath, () => {
  user.value = JSON.parse(localStorage.getItem('usuario') || 'null')
  console.log('APP => rota:', route.name, route.fullPath, 'hideLayout:', hideLayout.value)
})


const avatarInput = ref(null)
const avatarSrc = ref(localStorage.getItem('userAvatar') || fallbackAvatar)

function openAvatarPicker() {
  avatarInput.value?.click()
}

function onAvatarChange(e) {
  const file = e.target.files && e.target.files[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    avatarSrc.value = reader.result
    try { localStorage.setItem('userAvatar', reader.result) } catch (err) { console.warn('Não foi possível salvar avatar:', err) }
  }
  reader.readAsDataURL(file)
}

function resetAvatar() {
  localStorage.removeItem('userAvatar')
  avatarSrc.value = fallbackAvatar
  if (avatarInput.value) avatarInput.value.value = ''
}

// ✅ SUBSTITUIR a função logout antiga por esta nova função handleLogout
async function handleLogout() {
  try {
    const token = localStorage.getItem('token')
    if (token) {
      // ✅ CHAMAR API DE LOGOUT ANTES de limpar o localStorage
      console.log('📡 Enviando logout para o servidor...')
      await axios.post('http://localhost:3001/api/logout', {}, {
        headers: { Authorization: `Bearer ${token}` }
      })
      console.log('✅ Logout realizado no servidor')
    }
  } catch (error) {
    console.warn('⚠️ Erro ao fazer logout no servidor:', error)
  } finally {
    // Limpar dados locais SEMPRE, mesmo se o logout no servidor falhar
    localStorage.removeItem('token')
    localStorage.removeItem('usuario')
    localStorage.removeItem('userType')
    localStorage.removeItem('tenantId')
    localStorage.removeItem('empresaId')
    
    // Limpar header de autorização
    delete axios.defaults.headers.common['Authorization']
    
    // Atualizar estado local
    user.value = null
    showDropdown.value = false
    
    console.log('🧹 Dados locais limpos')
    
    // Redirecionar para Home
    await router.push({ name: 'Home' })
    console.log('✅ Usuário deslogado - redirecionado para Home')
  }
}

// ✅ REMOVER completamente a função logout() antiga
// function logout() { ... } ← DELETAR ESTA FUNÇÃO
</script>

<style scoped>
* {
  box-sizing: border-box;
}

html, body {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
  font-family: "Inter", "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  background: #f6f8fa;
  color: #2c3e50;
  overflow-x: hidden;
}

.app {
  display: flex; 
  width: 100vw; 
  overflow-x: hidden;
}


.container {
  margin-left: 0;
  width: 100%;

  min-height: 100vh;
  transition: margin-left .25s ease, width .25s ease;
  box-sizing: border-box;
}
.container--with-nav {
  margin-left: 250px;
  width: calc(100% - 250px);
}


.main-nav {
  background: linear-gradient(160deg, #2c3e50, #3b4a5a, #1f2d3d);
  color: white;
  padding: 24px 16px;
  box-shadow: 2px 0 12px rgba(0, 0, 0, 0.15);
  position: fixed; 
  top: 0;
  left: 0;
  z-index: 1000; 
  display: flex;
  flex-direction: column; 
  align-items: flex-start; 
  gap: 24px; 
  height: 100vh;
  width: 250px; 
  margin-top: 10px;
}

.logo-img {
  max-width: 180px;
  height: auto;
  display: block;
  margin: 0 auto 24px auto;
  filter: drop-shadow(0px 3px 6px rgba(0,0,0,0.3));
}


.nav-menu {
  display: flex;
  flex-direction: column; 
  gap: 30px;
  flex: 1; 
  width: 100%;
}

.nav-btn {
  background: transparent;
  color: #ecf0f1;
  border: 1px solid transparent;
  padding: 12px 16px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 10px;
}

.nav-btn i {
  font-size: 1.4rem;
}

.nav-btn:hover {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.2);
  transform: translateX(3px);
}

.nav-btn.active {
  background: linear-gradient(135deg, #000000, #5098c7);
  border-color: #3498db;
  box-shadow: 0 3px 10px rgba(52, 152, 219, 0.3);
  color: #fff;
}

.nav-footer {
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: center;
  padding-top: 12px;
  border-top: 1px solid rgba(255,255,255,0.08);
}

.nav-spacer { flex: 1; }

header {
  background: linear-gradient(160deg, #2c3e50, #3b4a5a, #1f2d3d);
  padding: 14px 28px;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.08);
  display: flex;
  justify-content: flex-end;
  align-items: center;
  position: sticky;
  top: 0;
  z-index: 900;
}


.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: default;
  padding: 8px 14px;
  border-radius: 12px;
  background: rgba(0, 0, 0, 0.02);
  transition: background 0.3s ease, transform 0.2s ease;
}

.user-info:hover {
  background: rgba(0, 0, 0, 0.05);
  transform: translateY(-2px);
}

.status-dot {
  width: 10px;
  height: 10px;
  background: #2ecc71; 
  border-radius: 50%;
  box-shadow: 0 0 6px rgba(46, 204, 113, 0.6);
}

.user-details {
  display: flex;
  flex-direction: column;
  line-height: 1.3;
}

.user-name {
  font-weight: 600;
  color: #ffffff;
  font-size: 14px;
}

.user-role {
  font-size: 12px;
  color: #ffffff;
  font-weight: 500;
}

.user-role.admin {
  color: #e74c3c; 
  font-weight: 600;
}


@media (max-width: 768px) {
  .main-nav {
    position: relative; 
    width: 100%; 
    height: auto; 
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    padding: 12px 16px;
  }

  .container {
    margin-left: 0; 
    width: 100%; 
    padding: 20px;
  }

  .nav-menu {
    flex-direction: row;
    gap: 8px;
  }
}
.main-footer {
  background: #fff;
  border-top: 1px solid rgba(0,0,0,0.08);
  padding: 14px 28px;
  text-align: center;
  font-size: 13px;
  color: #7f8c8d;
  font-weight: 500;
  position: relative;
  bottom: 0;
  width: 100%;
  margin-top: auto;
}

.main-footer .brand {
  color: #3498db;
  font-weight: 600;
}
.nav-btn p {
  margin: 0;
  display: inline-block;
  white-space: nowrap;       
  overflow: hidden;
  text-overflow: ellipsis;  
  max-width: calc(100% - 56px); 
  line-height: 1.1;
  color: inherit;
  font-weight: 600;
  font-size: 10px;
}
.nav-btn,
.nav-btn a,
.nav-btn p {
  text-decoration: none !important; 
}
@media (max-width: 768px) {
  .nav-btn p {
    white-space: normal;
    max-width: 100%;
  }
}.header-white {
  background: #ffffff !important;
  color: #0b3746;
  border-bottom: 1px solid rgba(16,45,61,0.06);
  box-shadow: 0 6px 18px rgba(18,38,63,0.04);
}


.header-white .main-nav,
.header-white .nav-menu,
.header-white .nav-btn,
.header-white .user-info {
  color: #ffffff;
}

.header-white .user-info {
  background: rgba(16,45,61,0.04);
  box-shadow: none;
}

.header-white .user-role {
  background: rgba(16,45,61,0.06);
  color: #0b3746;
}


.header-white .nav-btn i,
.header-white .status-dot {
  color: #0b3746 !important;
  background: #1e6a7f; 
}


@media (max-width: 768px) {
  .header-white { height: auto; padding: 10px 12px; }
}


.header-white .welcome-text {
  color: #0b3746;
  background: rgba(16,45,61,0.04);
  box-shadow: none;
}
@media (max-width: 768px) {
  .welcome-text {
    font-size: 0.95rem;
    padding: 6px 10px;
  }
}
.footer-logo {
  width: 26px;
  height: auto;
  margin-left: 8px;
  vertical-align: middle;
  border-radius: 4px;
  box-shadow: 0 4px 10px rgba(0,0,0,0.08);
  display: inline-block;
}
.user-info {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  padding: 8px 14px;
  border-radius: 12px;
  background: rgba(0, 0, 0, 0.02);
  transition: background 0.3s ease, transform 0.2s ease;
}

.user-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  background: white;
  border: 1px solid #e1e8ed;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  min-width: 180px;
  z-index: 1001;
  overflow: hidden;
  margin-top: 8px;
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  color: #2c3e50;
  text-decoration: none;
  transition: background 0.2s ease;
  font-size: 14px;
  font-weight: 500;
}

.dropdown-item:hover {
  background: #f8f9fa;
  color: #3498db;
}

.dropdown-item i {
  font-size: 16px;
  width: 20px;
  text-align: center;
}
.user-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid rgba(255,255,255,0.14);
  cursor: pointer;
  box-shadow: 0 2px 6px rgba(0,0,0,0.15);
  margin-right: 8px;
}
</style>


