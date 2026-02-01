<template>
  <div class="page">
    <!-- Cabeçalho -->
    <header class="page-header">
      <h1>Classificação de Participações Licitatórias</h1>
      <div class="header-actions">
        <button class="btn primary" @click="abrirModal()">➕ Nova Participação</button>
    
      </div>
    </header>

    <!-- Filtros -->
    <section class="filters-bar">
      <div class="filter-group">
        <label>Órgão</label>
        <select v-model="filtros.orgao">
          <option value="">Todos</option>
          <option v-for="o in orgaosDisponiveis" :key="o" :value="o">{{ o }}</option>
        </select>
      </div>

      <div class="filter-group">
        <label>Estado</label>
        <select v-model="filtros.estado">
          <option value="">Todos</option>
          <option v-for="s in estadosDisponiveisGlobal" :key="s" :value="s">{{ s }}</option>
        </select>
      </div>

      <div class="filter-group">
        <label>Faixa de Valor</label>
        <select v-model="filtros.valorFaixa">
          <option value="">Todos</option>
          <option value="0-10k">Até 10mil</option>
          <option value="0-1M">Até 1M</option>
          <option value="1M-10M">1M - 10M</option>
          <option value="10M-50M">10M - 50M</option>
          <option value="50M-500M">50M - 500M</option>
          <option value="500M+">&gt; 500M</option>
        </select>
      </div>

    

      <div class="filter-group">
        <label>Licitante</label>
        <select v-model="filtros.buscaLicitante">
          <option value="">Todos</option>
          <option v-for="l in licitantesUnicos" :key="l" :value="l">{{ l }}</option>
        </select>
      </div>
  <div class="filter-group">
        <label>Ano</label>
        <select v-model="filtros.ano">
          <option value="">Todos</option>
          <option value="2000">2000</option>
          <option v-for="y in anosDisponiveis" :key="y" :value="String(y)">{{ y }}</option>
        </select>
      </div>
      <div class="filter-actions">
        <button class="btn" @click="limparFiltros">Limpar</button>
       
          <button class="btn outline" @click="gerarPdf">Gerar comprovante</button>
      </div>
    </section>

    <!-- Tabela -->
    <main class="main-content">
      <div v-if="processosVisiveis.length === 0" class="empty-state">
        Nenhum processo cadastrado ainda. Use “Nova Participação” para começar.
      </div>

      <div v-else class="table-container">
        <table class="processos-table">
          <thead>
            <tr>
              <th>Data</th>
              <th>Órgão</th>
              <th>Estado</th>
              <th>Nº Processo</th>
              <th>Objeto</th>
              <th>Valor Ref.</th>
              <th>Licitantes</th>
              <th>Valor Prop.</th>
              <th>Desconto</th>
              <th>%</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(p, idx) in processosVisiveis" :key="idx" :class="rowClass(p)">
              <td>{{ p.dataCadastro }}</td>
              <td>{{ p.orgao }}</td>
              <td>{{ p.estado }}</td>
              <td>{{ p.numeroProcesso }}</td>
              <td class="objeto">{{ p.objeto }}</td>
              <td>{{ formatarMoeda(p.valorReferencia) }}</td>
              <td>
                <ul>
                  <li v-for="(l, i) in p.licitantes" :key="i">{{ l.nome }}</li>
                </ul>
              </td>
              <td>
                <ul>
                  <li v-for="(l, i) in p.licitantes" :key="'v'+i">{{ formatarMoeda(l.valor) }}</li>
                </ul>
              </td>
              <td>
                <ul>
                  <li v-for="(l, i) in p.licitantes" :key="'d'+i">{{ formatarMoeda(p.valorReferencia - l.valor) }}</li>
                </ul>
              </td>
              <td>
                <ul>
                  <li v-for="(l, i) in p.licitantes" :key="'pd'+i">{{ percentageDiscount(p, l) }}%</li>
                </ul>
              </td>
              <td class="acoes">
                <button class="btn smallll" @click="editarProcesso(p)">✏️</button>
                <button class="btn small danger" @click="removerProcesso(p)">🗑️</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </main>

    <!-- Estatísticas -->
    <section class="stats">
      <div class="stat-card">
        <h4>Litações cadastradas</h4>
        <p class="big">{{ totalLicitacoes }}</p>
      </div>

      <div class="stat-card">
        <h4>Média Valor Ref.</h4>
        <p class="big">{{ formatarMoeda(mediaValorReferencia) }}</p>
      </div>

      <div class="stat-card">
        <h4>Classificação Walter</h4>
        <p class="big">{{ percentWalterFirst }}%</p>
        <small>{{ classificacaoWalterLabel }}</small>
      </div>

      <div class="stat-card">
        <h4>Desconto médio (Walter em 1º)</h4>
        <p class="big valor-ganho">{{ descontoMedioWalterPrimeiro }}%</p>
      </div>

      <div class="stat-card">
        <h4>Concorrente mais relevante</h4>
        <p class="big">{{ concorrentePrincipal }}</p>
        <small>{{ concorrenteDescricao }}</small>
      </div>
    </section>

    <!-- Modal -->
    <AdicionarClassificacao
      :visible="modalVisible"
      :initial="processoEditando"
      :licitantesUnicos="licitantesUnicos"
      @save="handleSave"
      @close="fecharModal"
    />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import axios from 'axios'
import AdicionarClassificacao from './AdicionarClassificacao.vue'

const baseURL = import.meta.env.PROD ? '' : 'http://localhost:3001'

/* State */
const processos = ref([])
const modalVisible = ref(false)
const processoEditando = ref(null)

const filtros = reactive({
  orgao: '',
  ano: '',
  valorFaixa: '',
  buscaLicitante: '',
  estado: ''
})

/* Helpers / computed */
const orgaosDisponiveis = computed(() => {
  return Array.from(new Set(processos.value.map(p => p.orgao))).sort()
})

const licitantesUnicos = computed(() => {
  const all = processos.value.flatMap(p => (p.licitantes || []).map(l => (l.nome || '').trim()).filter(Boolean))
  return Array.from(new Set(all)).sort()
})

const estadosDisponiveisGlobal = computed(() => {
  return Array.from(new Set(processos.value.map(p => p.estado))).sort()
})

// Extrair anos disponíveis a partir da data de cadastro dos processos
const anosDisponiveis = computed(() => {
  const anos = processos.value
    .map(p => {
      // p.ano pode existir se normalizado, senão tentar extrair de dataCadastro
      if (p.ano) return p.ano
      if (p.data_cadastro) return new Date(p.data_cadastro).getFullYear()
      // dataCadastro é string 'dd/mm/yyyy' possivelmente
      if (p.dataCadastro) {
        const parts = String(p.dataCadastro).split('/')
        if (parts.length === 3) return Number(parts[2])
        const d = new Date(p.dataCadastro)
        if (!isNaN(d.getTime())) return d.getFullYear()
      }
      return null
    })
    .filter(y => y !== null && y !== undefined && !Number.isNaN(Number(y)))
  return Array.from(new Set(anos.map(Number))).sort((a,b) => b - a)
})

const processosVisiveis = computed(() => {
  let res = [...processos.value]
  if (filtros.orgao) res = res.filter(p => p.orgao === filtros.orgao)
  if (filtros.estado) res = res.filter(p => p.estado === filtros.estado)

  // filtro por ano
  if (filtros.ano) {
    const anoNum = Number(filtros.ano)
    res = res.filter(p => {
      if (p.ano) return Number(p.ano) === anoNum
      if (p.data_cadastro) return new Date(p.data_cadastro).getFullYear() === anoNum
      if (p.dataCadastro) {
        const parts = String(p.dataCadastro).split('/')
        if (parts.length === 3) return Number(parts[2]) === anoNum
        const d = new Date(p.dataCadastro)
        return !isNaN(d.getTime()) && d.getFullYear() === anoNum
      }
      return false
    })
  }

  if (filtros.buscaLicitante) {
    const termo = filtros.buscaLicitante.toLowerCase()
    res = res.filter(p => (p.licitantes || []).some(l => (l.nome || '').toLowerCase().includes(termo)))
  }
  if (filtros.valorFaixa) {
    if (filtros.valorFaixa === '0-10k') res = res.filter(p => p.valorReferencia < 11_000)
    if (filtros.valorFaixa === '0-1M') res = res
    if (filtros.valorFaixa === '1M-10M') res = res.filter(p => p.valorReferencia >= 1_000_000 && p.valorReferencia < 10_000_000)
    if (filtros.valorFaixa === '10M-50M') res = res.filter(p => p.valorReferencia >= 10_000_000 && p.valorReferencia < 50_000_000)
    if (filtros.valorFaixa === '50M-500M') res = res.filter(p => p.valorReferencia >= 50_000_000 && p.valorReferencia < 500_000_000)
    if (filtros.valorFaixa === '500M+') res = res.filter(p => p.valorReferencia >= 500_000_000)
  }
  return res
})

const nomeWalter = 'walter lopes engenharia ltda'

function normalizeString(s) {
  if (!s) return ''
  return String(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
}

const walterNormalized = normalizeString(nomeWalter)

const totalParticipacoesWalterLopes = computed(() =>
  processosVisiveis.value.reduce((acc, p) => acc + (p.licitantes ? p.licitantes.filter(l => (l.nome || '').trim().toLowerCase() === nomeWalter).length : 0), 0)
)

const totalIndeferidos = computed(() =>
  processosVisiveis.value.reduce((acc, p) => {
    const walter = (p.licitantes || []).find(l => (l.nome || '').trim().toLowerCase() === nomeWalter)
    if (!walter) return acc
    const menor = Math.min(...(p.licitantes || []).map(l => Number(l.valor ?? l.valorProposta ?? 0)))
    return acc + (Number(walter.valor ?? walter.valorProposta ?? 0) > menor ? 1 : 0)
  }, 0)
)

const percentualIndeferidos = computed(() => {
  const totalParticipou = processosVisiveis.value.filter(p => (p.licitantes || []).some(l => (l.nome || '').trim().toLowerCase() === nomeWalter)).length
  if (!totalParticipou) return '0.00'
  return ((totalIndeferidos.value / totalParticipou) * 100).toFixed(2)
})

const valorTotalGanhoWalterLopes = computed(() =>
  processosVisiveis.value.reduce((acc, p) => {
    if (!p.licitantes || p.licitantes.length === 0) return acc
    const menor = Math.min(...p.licitantes.map(l => Number(l.valor ?? l.valorProposta ?? 0)))
    const vencedor = p.licitantes.find(l => Number(l.valor ?? l.valorProposta ?? 0) === menor)
    if (vencedor && (vencedor.nome || '').trim().toLowerCase() === nomeWalter) {
      return acc + Number(menor)
    }
    return acc
  }, 0)
)

/* Estatísticas adicionais que respeitam os filtros (processosVisiveis) */
const totalLicitacoes = computed(() => processosVisiveis.value.length)

const mediaValorReferencia = computed(() => {
  const arr = processosVisiveis.value.map(p => Number(p.valorReferencia || 0)).filter(v => v > 0)
  if (!arr.length) return 0
  return Math.round((arr.reduce((a,b) => a+b, 0) / arr.length) * 100) / 100
})

const walterParticipacoes = computed(() => processosVisiveis.value.filter(p => (p.licitantes || []).some(l => normalizeString(l.nome).includes(walterNormalized))))

// posição do Walter em cada processo (1 = melhor/menor valor)
const walterPosicoes = computed(() => walterParticipacoes.value.map(p => {
  const itens = (p.licitantes || []).map(l => ({ nome: l.nome || '', valor: Number(l.valor ?? l.valorProposta ?? 0) }))
  itens.sort((a,b) => a.valor - b.valor)
  const idx = itens.findIndex(i => normalizeString(i.nome).includes(walterNormalized))
  return idx === -1 ? null : (idx + 1)
}))

const classificacaoWalterLabel = computed(() => {
  if (!walterPosicoes.value.length) return '-'
  // moda (posição mais comum)
  const counts = {}
  walterPosicoes.value.forEach(p => { if (p != null) counts[p] = (counts[p] || 0) + 1 })
  const entries = Object.entries(counts)
  entries.sort((a,b) => b[1] - a[1])
  return entries.length ? `${entries[0][0]}º lugar` : '-'
})

const totalWalterPrimeiro = computed(() => walterPosicoes.value.filter(p => p === 1).length)
const percentWalterFirst = computed(() => {
  const total = walterPosicoes.value.filter(p => p != null).length
  if (!total) return '0.00'
  return ((totalWalterPrimeiro.value / total) * 100).toFixed(2)
})

// descontoTotalWalter (valor) removido — mostramos apenas porcentagens conforme solicitado

const descontoMedioWalterPrimeiro = computed(() => {
  const primeiros = walterParticipacoes.value.filter((p, i) => walterPosicoes.value[i] === 1)
  if (!primeiros.length) return '0.00'
  const percents = primeiros.map(p => {
    const ref = Number(p.valorReferencia || 0)
    const walter = (p.licitantes || []).find(l => normalizeString(l.nome).includes(walterNormalized))
    if (!walter || !ref) return 0
    const wval = Number(walter.valor ?? walter.valorProposta ?? 0)
    return ((ref - wval) / ref) * 100
  })
  const avg = percents.reduce((a,b)=>a+b,0) / percents.length
  return avg.toFixed(2)
})

// identificar concorrentes: agora consideramos duas dimensões
// - quem mais vezes ficou à frente do Walter (beats)
// - quem mais vezes ficou muito próximo do valor do Walter (closeCount)
// Prioridade: beats desc, depois closeCount desc, depois margem média asc
const concorrenteStats = computed(() => {
  const map = {}
  const CLOSE_RATIO = 0.05 // considerar "próximo" quando dentro de 5% do valor do Walter

  walterParticipacoes.value.forEach((p) => {
    const itens = (p.licitantes || []).map(l => ({ nome: l.nome || '', valor: Number(l.valor ?? l.valorProposta ?? 0) }))
    const walter = itens.find(i => normalizeString(i.nome).includes(walterNormalized))
    if (!walter) return

    itens.forEach(comp => {
      if (normalizeString(comp.nome).includes(walterNormalized)) return // pular o próprio Walter
      const key = normalizeString(comp.nome)
      map[key] = map[key] || { nome: comp.nome, beats: 0, closeCount: 0, totalProximity: 0, matches: 0 }

      const proximity = Math.abs(comp.valor - walter.valor)
      map[key].matches += 1
      map[key].totalProximity += proximity
      if (comp.valor < walter.valor) {
        map[key].beats += 1
      }
      if (walter.valor > 0 && (proximity / walter.valor) <= CLOSE_RATIO) {
        map[key].closeCount += 1
      }
    })
  })

  return map
})

const concorrentePrincipal = computed(() => {
  const map = concorrenteStats.value
  const arr = Object.values(map)
  if (!arr.length) return 'Nenhum'

  arr.sort((a,b) => {
    const beatsDiff = (b.beats || 0) - (a.beats || 0)
    if (beatsDiff !== 0) return beatsDiff
    const closeDiff = (b.closeCount || 0) - (a.closeCount || 0)
    if (closeDiff !== 0) return closeDiff
    const aAvg = a.matches ? (a.totalProximity / a.matches) : Infinity
    const bAvg = b.matches ? (b.totalProximity / b.matches) : Infinity
    return aAvg - bAvg // menor margem média primeiro
  })

  return arr[0].nome || 'Nenhum'
})

const concorrenteDescricao = computed(() => {
  const map = concorrenteStats.value
  const arr = Object.values(map)
  if (!arr.length) return ''
  const top = arr.sort((a,b) => {
    const beatsDiff = (b.beats || 0) - (a.beats || 0)
    if (beatsDiff !== 0) return beatsDiff
    const closeDiff = (b.closeCount || 0) - (a.closeCount || 0)
    if (closeDiff !== 0) return closeDiff
    const aAvg = a.matches ? (a.totalProximity / a.matches) : Infinity
    const bAvg = b.matches ? (b.totalProximity / b.matches) : Infinity
    return aAvg - bAvg
  })[0]

  const avgMargin = top.matches ? (top.totalProximity / top.matches) : 0
  return `${top.beats || 0} vezes ficou à frente; aproximou-se ${top.closeCount || 0} vezes; margem média ${formatarMoeda(avgMargin)}`
})

/* Load / save logic */
async function carregarDados() {
  const token = localStorage.getItem('token')
  try {
    const res = await axios.get(`${baseURL}/api/tenant/processos`, { headers: { Authorization: token ? `Bearer ${token}` : '' } })
    if (res && Array.isArray(res.data)) {
      processos.value = res.data.map(normalizeServerProcesso)
      localStorage.setItem('processos-licitatorios', JSON.stringify(processos.value))
      return
    }
  } catch (err) {
    console.warn('Não foi possível carregar do servidor (tenant), tentando localStorage', err)
    const raw = localStorage.getItem('processos-licitatorios')
    if (raw) {
      processos.value = JSON.parse(raw)
      return
    }
  }
  processos.value = []
}

function normalizeServerProcesso(p) {
  return {
    id: p.id ?? Date.now() + Math.random(),
    orgao: p.orgao ?? p.orgao,
    estado: p.estado ?? p.estado,
    numeroProcesso: p.numero_processo ?? p.numeroProcesso ?? '',
    objeto: p.objeto ?? '',
    resumoObjeto: p.resumo_objeto ?? p.resumoObjeto ?? '',
    valorReferencia: Number(p.valor_referencia ?? p.valorReferencia ?? 0),
    licitantes: (p.licitantes || (p.licitante ? [{ nome: p.licitante, valor: Number(p.valor_proposta ?? p.valorProposta ?? 0) }] : [])).map(l => ({
      nome: l.nome ?? '',
      valor: Number(l.valorProposta ?? l.valor ?? 0)
    })),
    desconto: p.desconto ?? 0,
    percentualDesconto: p.percentual_desconto ?? 0,
    dataCadastro: p.data_cadastro ? new Date(p.data_cadastro).toLocaleDateString('pt-BR') : (p.dataCadastro || '')
  }
}

onMounted(() => {
  carregarDados()
})

/* Modal controls */
function abrirModal() {
  processoEditando.value = null
  modalVisible.value = true
}
function fecharModal() {
  modalVisible.value = false
  processoEditando.value = null
}
function editarProcesso(p) {
  processoEditando.value = JSON.parse(JSON.stringify(p)) // clone
  modalVisible.value = true
}

/* Save handler from child */
async function handleSave(payload) {
  // payload is normalized object from child
  try {
    // try server POST on tenant
    const token = localStorage.getItem('token')
    const res = await axios.post(`${baseURL}/api/tenant/processos`, payload, { headers: { Authorization: token ? `Bearer ${token}` : '' } })
    if (res && res.data && res.data.success) {
      // assume server returns created processo
      const saved = normalizeServerProcesso(res.data.processo)
      processos.value.unshift(saved)
      localStorage.setItem('processos-licitatorios', JSON.stringify(processos.value))
      fecharModal()
      return
    }
  } catch (err) {
    console.warn('Erro ao salvar no servidor (tenant), salvando localmente', err)
  }

  // fallback local save
  const localObj = {
    id: Date.now() + Math.random(),
    ...payload,
    dataCadastro: new Date().toLocaleDateString('pt-BR')
  }
  processos.value.unshift(localObj)
  localStorage.setItem('processos-licitatorios', JSON.stringify(processos.value))
  fecharModal()
}

/* Remove processo */
async function removerProcesso(p) {
  if (!confirm('Tem certeza que deseja remover este processo?')) return
  try {
    if (p.id) {
      const token = localStorage.getItem('token')
      // call tenant-scoped delete endpoint with Authorization
      await axios.delete(`${baseURL}/api/tenant/processos/${p.id}`, { headers: { Authorization: token ? `Bearer ${token}` : '' } })
      // if successful, remove locally and update storage
      processos.value = processos.value.filter(x => x.id !== p.id)
      localStorage.setItem('processos-licitatorios', JSON.stringify(processos.value))
      return
    }
  } catch (err) {
    console.warn('Erro ao remover do servidor', err)
    // ask user if they want to remove the record locally when server delete fails
    if (confirm('Não foi possível remover do servidor. Deseja remover localmente mesmo assim?')) {
      processos.value = processos.value.filter(x => x.id !== p.id)
      localStorage.setItem('processos-licitatorios', JSON.stringify(processos.value))
    }
    return
  }
}

/* Filters */
function aplicarFiltros() {
  // computed already reacts to filtros - keep for future actions
}
function limparFiltros() {
  filtros.orgao = ''; filtros.estado = ''; filtros.valorFaixa = ''; filtros.buscaLicitante = ''
}

function gerarPdf() {
  try {
    const rows = processosVisiveis.value || []
    const now = new Date().toLocaleString()

    const filtrosAtuais = {
      Orgao: filtros.orgao || 'Todos',
      Estado: filtros.estado || 'Todos',
      Ano: filtros.ano || 'Todos',
      'Faixa de Valor': filtros.valorFaixa || 'Todas',
      'Licitante (filtro)': filtros.buscaLicitante || 'Todos'
    }

    const statsHtml = `
      <div class="stats">
        <div class="stat"><strong>Litações:</strong> ${totalLicitacoes.value}</div>
        <div class="stat"><strong>Média Valor Ref.:</strong> ${formatarMoeda(mediaValorReferencia.value)}</div>
        <div class="stat"><strong>Walter em 1º:</strong> ${percentWalterFirst.value}%</div>
        <div class="stat"><strong>Desconto médio (Walter 1º):</strong> ${descontoMedioWalterPrimeiro.value}%</div>
        <div class="stat"><strong>Concorrente mais relevante:</strong> ${concorrentePrincipal.value}</div>
      </div>
    `

    const filtrosHtml = Object.entries(filtrosAtuais).map(([k,v]) => `<div><strong>${k}:</strong> ${v}</div>`).join('')

    const tableRows = rows.map(p => {
      const licNomes = (p.licitantes||[]).map(l => (l.nome||'')).join('<br>')
      const licValores = (p.licitantes||[]).map(l => formatarMoeda(l.valor)).join('<br>')
      const descontos = (p.licitantes||[]).map(l => formatarMoeda((p.valorReferencia||0) - (l.valor||0))).join('<br>')
      const percents = (p.licitantes||[]).map(l => `${percentageDiscount(p,l)}%`).join('<br>')
      return `
        <tr>
          <td>${p.dataCadastro || ''}</td>
          <td>${p.orgao || ''}</td>
          <td>${p.estado || ''}</td>
          <td>${p.numeroProcesso || ''}</td>
          <td>${(p.objeto||'').replace(/</g,'&lt;').replace(/>/g,'&gt;')}</td>
          <td style="text-align:right">${formatarMoeda(p.valorReferencia||0)}</td>
          <td>${licNomes}</td>
          <td style="text-align:right">${licValores}</td>
          <td style="text-align:right">${descontos}</td>
          <td style="text-align:right">${percents}</td>
        </tr>
      `
    }).join('')

    const html = `
      <html>
        <head>
          <meta charset="utf-8" />
          <title>Relatório Classificação</title>
          <style>
            body{font-family: Arial, Helvetica, sans-serif;color:#0f2130;padding:20px}
            h1{font-size:18px;margin:0 0 8px}
            .meta{font-size:12px;color:#6b7b8a;margin-bottom:12px}
            .stats{display:flex;flex-wrap:wrap;gap:10px;margin:12px 0}
            .stat{border:1px solid #e6eef8;padding:8px;border-radius:6px;background:#fff}
            table{width:100%;border-collapse:collapse;margin-top:14px}
            th,td{border:1px solid #ddd;padding:8px;font-size:12px;vertical-align:top}
            th{background:#0f3a67;color:#fff}
            td{background:#fff}
          </style>
        </head>
        <body>
          <h1>Relatório — Classificação de Participações Walter Lopes</h1>
          <div class="meta">Gerado em: ${now}</div>
          <section>
            <h2>Filtros aplicados</h2>
            ${filtrosHtml}
          </section>
          <section>
            <h2>Estatísticas</h2>
            ${statsHtml}
          </section>
          <section>
            <h2>Resultados (tabela)</h2>
            <table>
              <thead>
                <tr>
                  <th>Data</th>
                  <th>Órgão</th>
                  <th>Estado</th>
                  <th>Nº Processo</th>
                  <th>Objeto</th>
                  <th>Valor Ref.</th>
                  <th>Licitantes</th>
                  <th>Valor Prop.</th>
                  <th>Desconto</th>
                  <th>%</th>
                </tr>
              </thead>
              <tbody>
                ${tableRows}
              </tbody>
            </table>
          </section>
        </body>
      </html>
    `

    const w = window.open('', '_blank')
    if (!w) {
      alert('Não foi possível abrir nova janela. Verifique bloqueadores de popups.')
      return
    }
    w.document.write(html)
    w.document.close()
    w.focus()
    setTimeout(() => { try { w.print() } catch(e) { console.warn(e) } }, 600)
  } catch (err) {
    console.error('Erro ao gerar PDF', err)
    alert('Erro ao gerar PDF. Veja console para detalhes.')
  }
}

/* Utils */
function formatarMoeda(v) {
  const num = Number(v || 0)
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(num)
}
function percentageDiscount(p, l) {
  const ref = Number(p.valorReferencia || 0)
  const val = Number(l.valor ?? l.valorProposta ?? 0)
  if (!ref) return '0.00'
  return (((ref - val) / ref) * 100).toFixed(2)
}
function rowClass(p) {
  const desconto = (p.desconto ?? null)
  // highlight rows that contain Walter (any participation) with highest priority
  if ((p.licitantes || []).some(l => normalizeString(l.nome).includes(walterNormalized))) {
    return 'walter-vencedor'
  }
  if (desconto && desconto > 0) return 'economia'
  if (desconto && desconto < 0) return 'prejuizo'
  return ''
}
</script>
<style scoped>
.page {
  background: #f5f7fa;
  min-height: 100vh;
  padding: 0;
  font-family: 'Inter', 'Segoe UI', system-ui, sans-serif;
  color: #1e293b;
}

/* Cabeçalho */
.page-header {
  background: #fff;
  padding: 16px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
  position: sticky;
  top: 0;
  z-index: 10;
}
.page-header h1 {
  color: #0f3a67;
  font-size: 1.5rem;
  margin: 0;
}
.header-actions {
  display: flex;
  gap: 10px;
}

/* Botões */
.btn {
  padding: 8px 14px;
  border-radius: 8px;
  font-weight: 600;
  border: none;
  cursor: pointer;
  transition: all 0.2s;
}
.btn.primary {
 background: linear-gradient(135deg, #0b3067, #0c0b47);
  color: white;
  padding: 8px 16px;
}
.btn.primary:hover {
background: linear-gradient(135deg, #0b3067, #0c0b47);
}
.btn.outline {
  background: transparent;
  border: 1px solid #ffffff;
  color: #ffffff;

  background-color: #cd630c;
}
.btn.small {
  padding: 4px 8px;
  font-size: 13px;
  border-radius: 6px;
  background: #ffffff;
}
.btn.small.danger {
  background: linear-gradient(90deg, #ffffff, #ffffff);
  color: rgb(0, 0, 0);
}
.btn {
  padding: 4px 6px;
  font-size: 13px;
  border-radius: 6px;
  background: #ffffff;
}
/* Filtros */
.filters-bar {
  background: #fff;
  padding: 16px 24px;
  margin: 16px 24px 0;
  border-radius: 10px;
  box-shadow: 0 1px 5px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  align-items: flex-end;
}
.filter-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.filter-group label {
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  color: #607d8b;
}
.filter-group select {
  padding: 8px 10px;
  border-radius: 6px;
  border: 1px solid #cfd8dc;
  min-width: 160px;
}
.filter-actions {
  display: flex;
  gap: 10px;
}

/* Responsivo: organizar filtros e botões em telas pequenas */
@media (max-width: 720px) {
  .filters-bar {
    flex-direction: column;
    align-items: stretch;
    padding: 12px;
    gap: 12px;
  }
  .filter-group { width: 100%; }
  .filter-group select { width: 100%; }
  .filter-actions { flex-direction: column; align-items: stretch; }
  .filter-actions .btn { width: 100%; }

  .page-header { padding: 12px 16px; }
  .page-header h1 { font-size: 1.15rem; }

  .main-content { margin: 12px 12px; }
  .stats { margin: 12px; grid-template-columns: 1fr; }
}

/* Ajustes extra para telas muito pequenas */
@media (max-width: 420px) {
  .processos-table th, .processos-table td { font-size: 12px; padding: 6px 8px; }
  .objeto { max-width: none; white-space: normal; }
  .processos-table td ul { margin: 0; padding-left: 0; list-style: none; }
  .processos-table td ul li { white-space: normal; }
  .header-actions { gap: 6px; }
  .header-actions .btn.primary { padding: 6px 10px; font-size: 13px; }
  .filter-group label { font-size: 11px; }
}

/* Tabela */
.main-content {
  background: #fff;
  margin: 16px 24px;
  border-radius: 10px;
  box-shadow: 0 1px 5px rgba(0, 0, 0, 0.05);
  /* allow inner container to scroll vertically */
  overflow: visible;
}
.table-container {
  overflow-x: auto;
  overflow-y: auto;
  /* limit height so the table scrolls instead of expanding the page */
  max-height: calc(100vh - 360px);
}
.processos-table {
  width: 100%;
  border-collapse: collapse;
}
.processos-table th {
  background: #0f3a67;
  color: #fff;
  text-align: left;
  padding: 10px 12px;
  font-size: 13px;
  position: sticky;
  top: 0;
}
.processos-table td {
  padding: 8px 12px;
  border-bottom: 1px solid #e0e0e0;
  vertical-align: top;
}
.processos-table tr:nth-child(even) {
  background: #f9fafb;
}
.processos-table tr:hover {
  background: #f0f4f8;
}
.objeto {
  max-width: 300px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Classes de destaque */
tr.walter-vencedor {
  background: linear-gradient(90deg, #d8f3e4, white) !important;
}
tr.economia {
  background: linear-gradient(90deg, #f0f0f0, white) !important;
}
tr.prejuizo {
  background: linear-gradient(90deg, #fff6f6, white) !important;
}

/* Estatísticas */
.stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 16px;
  margin: 16px 24px 24px;
}
.stat-card {
  background: #fff;
  padding: 16px;
  border-radius: 10px;
  box-shadow: 0 1px 5px rgba(0, 0, 0, 0.05);
  text-align: center;
}
.stat-card h4 {
  font-size: 13px;
  text-transform: uppercase;
  color: #607d8b;
  margin: 0;
}
.stat-card .big {
  font-size: 1.6rem;
  font-weight: 800;
  color: #0f3a67;
  margin: 8px 0;
}
.stat-card .valor-ganho {
  color: #1b8c4a;
}

/* Estado vazio */
.empty-state {
  text-align: center;
  padding: 32px;
  color: #607d8b;
}
</style>
