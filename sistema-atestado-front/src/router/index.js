import { createRouter, createWebHistory } from 'vue-router'
import Home from '../components/Home.vue'
import Login from '../components/Login.vue'
import Cadastro from '../components/Cadastro.vue'
import TelaClassificacao from '../components/TelaClassificacao.vue'
import TabelaCATs from '../components/TabelaCATs.vue'

import RedefinirSenha from '../components/RedefinirSenha.vue'
import CadastroEmpresa from '../components/CadastroEmpresa.vue'
const routes = [
  { path: '/login', redirect: '/login' },
  { path: '/', name: 'Home', component: Home, meta: { hideNav: true } },
  { path: '/login', name: 'Login', component: Login, meta: { hideNav: true } },
   {
    path: '/cadastro',
    name: 'Cadastro',
    component: () => import('../components/Cadastro.vue'),
    meta: { requiresAdmin: true }
  },
 {
    path: '/cadastrar-cat',
    name: 'CadastrarCAT',
   component: () => import('./../components/CadastrarCAT.vue'),
    meta: { requiresAdmin: true }
  },
  { path: '/tabela-cats', name: 'TabelaCATs', component: TabelaCATs, meta: { requiresAuth: true } },
  { path: '/classificacao', name: 'Classificacao', component: TelaClassificacao, meta: { requiresAuth: true } },
  { path: '/redefinir-senha', name: 'RedefinirSenha', component: RedefinirSenha,meta: { hideNav: false }},
 { path: '/cadastro-empresa', name: 'CadastroEmpresa', component: CadastroEmpresa, meta: { hideNav: false } },
 {path: '/adicionarclassificacao', name: 'AdicionarClassificacao', component: () => import('../components/AdicionarClassificacao.vue'), meta: { requiresAdmin: true } },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})
router.beforeEach((to, from, next) => {
  const usuario = !!localStorage.getItem('usuario')
  const userType = localStorage.getItem('userType')
  const usuarioObj = usuario ? JSON.parse(localStorage.getItem('usuario')) : null
  
  console.log('=== ROUTER GUARD ===')
  console.log('Rota:', to.fullPath, '| Nome:', to.name)
  console.log('UserType:', userType)
  console.log('Usuário logado:', usuario)
  console.log('Meta da rota:', to.meta)
  console.log('==================')

  // Verificar se precisa estar logado
  if (to.meta?.requiresAuth && !usuario) {
    console.log('❌ Redirecionando para login - não autenticado')
    return next({ name: 'Login', query: { redirect: to.fullPath } })
  }

  // Verificar se precisa ser admin (incluindo super_admin)
  if (to.meta?.requiresAdmin) {
    if (!userType || (userType !== 'admin' && userType !== 'super_admin')) {
      console.log('❌ Acesso negado - não é admin:', userType)
      alert('Acesso negado. Apenas administradores podem acessar esta página.')
      return next({ name: 'TabelaCATs' })
    }
    console.log('✅ Acesso liberado para admin:', userType)
  }

  // Se já está logado e tenta acessar login
  if (usuario && to.name === 'Login') {
    console.log('👤 Já logado, redirecionando baseado no tipo:', userType)
    if (userType === 'admin' || userType === 'super_admin') {
      return next({ name: 'CadastrarCAT' })
    } else {
      return next({ name: 'TabelaCATs' })
    }
  }

  console.log('✅ Navegação permitida')
  next()
})

export default router