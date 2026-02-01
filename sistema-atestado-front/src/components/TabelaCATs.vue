<template>
  <div class="tabela-cats-container">
    <h3>CAT's Cadastradas</h3>



    <div class="filtros">
      <select v-model="filtros.empresa">
        <option value="">Todas as Empresas</option>
        <option v-for="empresa in empresas" :key="empresa" :value="empresa">
          {{ empresa }}
        </option>
      </select>

      <select v-model="filtros.segmento">
        <option value="">Todos os Segmentos</option>
        <option v-for="segmento in segmentos" :key="segmento" :value="segmento">
          {{ segmento }}
        </option>
      </select>

      <select v-model="filtros.proprietario">
        <option value="">Todos os Proprietários</option>
        <option v-for="proprietario in proprietarios" :key="proprietario" :value="proprietario">
          {{ proprietario }}
        </option>
      </select>

      <select v-model="filtros.profissao">
        <option value="">Todas as Profissões</option>
        <option v-for="profissao in profissoes" :key="profissao" :value="profissao">
          {{ profissao }}
        </option>
      </select>

      <select v-model="filtros.funcoes">
        <option value="">Todas as Funções</option>
        <option v-for="funcao in funcoes" :key="funcao" :value="funcao">
          {{ funcao }}
        </option>
      </select>

      <input
        type="text"
        v-model="filtros.area"
        placeholder="Área (ex: 200)"
      />

         <select v-model="filtros.tipo">
        <option value="">Todos os Tipos</option>
        <option v-for="tipo in tipos" :key="tipo" :value="tipo">
          {{ tipo }}
        </option>
      </select>
      <input
        type="text"
        v-model="filtros.palavraChave"
        placeholder="Palavra-chave"
      />
<select v-model="filtros.palavraChave">
  <option value="">Favoritos</option>
  <option v-for="palavra in palavrasChaveFavoritas" :key="palavra" :value="palavra">
    {{ palavra }}
  </option>
</select>
  <button @click="aplicarFiltros">salvar palavra-chave</button>
<button
    type="button"
    class="btn-limpar-favoritos"
    @click="limparFavoritos"
    :disabled="palavrasChaveFavoritas.length === 0"
    title="Limpar favoritos"
  >
    Limpar Favoritos
  </button>
   

     
        <button @click="limparFiltros" class="btn-limpar-filtros">Limpar Filtros</button>
    </div>


    
    <table class="tabela-cats">
      <thead>
        <tr>
          <th>ATESTADO</th>
          <th>EMPRESA</th>
          <th>SEGMENTO</th>
          <th>ÁREA</th>
          <th>PROPRIETÁRIO</th>
          <th>PROFISSÃO</th>
          <th>FUNÇÕES</th>
          <th>ITENS</th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="registrosFiltrados.length === 0">
          <td colspan="8">Nenhum registro encontrado.</td>
        </tr>
        <template v-for="(cat, index) in registrosFiltrados" :key="index">
          <tr>
            <td>{{ cat.nome_obra }}</td>
            <td>{{ cat.empresa }}</td>
            <td>{{ cat.segmento }}</td>
            <td>{{ cat.area_total }}</td>
            <td>
              <template v-if="Array.isArray(cat.proprietarios) && cat.proprietarios.length">
                <div v-for="(p, pi) in cat.proprietarios" :key="'prop-'+pi">{{ p.nome }}</div>
              </template>
              <template v-else>
                {{ cat.proprietario }}
              </template>
            </td>
            <td>
              <template v-if="Array.isArray(cat.proprietarios) && cat.proprietarios.length">
                <div v-for="(p, pi) in cat.proprietarios" :key="'prof-'+pi">{{ p.profissao || '-' }}</div>
              </template>
              <template v-else>
                {{ cat.profissao }}
              </template>
            </td>
            <td>
              <template v-if="Array.isArray(cat.proprietarios) && cat.proprietarios.length">
                <div v-for="(p, pi) in cat.proprietarios" :key="'fun-'+pi">
                  <strong style="font-weight:600">{{ p.nome }}:</strong>
                  <span v-if="Array.isArray(p.funcoes) && p.funcoes.length">{{ p.funcoes.join(', ') }}</span>
                  <span v-else>-</span>
                </div>
              </template>
              <template v-else>
                {{ Array.isArray(cat.funcoes) ? cat.funcoes.join(', ') : cat.funcoes }}
              </template>
            </td>
            <td>
              <button @click="toggleItens(index)" class="toggle-items-btn">
                {{ cat.mostrarItens ? '▼' : '▶' }}
              </button>
            </td>
          </tr>
          <tr v-if="cat.mostrarItens">
            <td colspan="8">
        <div class="itens-container">
          <template v-for="(top, tIdx) in groupedItens(cat)" :key="'top-'+tIdx">
            <div class="topico" style="margin-bottom:8px;">
              <strong>{{ top.topico }}</strong>
            </div>
            <div v-for="(sub, sIdx) in top.subtopicos" :key="'sub-'+tIdx+'-'+sIdx" style="margin-left:12px; margin-bottom:6px;">
              <div class="subtopico"><em>{{ sub.subtopico }}</em></div>
              <div v-for="(item, iIdx) in sub.items" :key="'item-'+tIdx+'-'+sIdx+'-'+iIdx" class="item-linha" style="margin-left:12px;">
                <template v-if="item.tipo !== 'n/a' && parseFloat(item.quantidade) > 0">
                  <input type="checkbox" v-model="item.selecionado" @change="onItemToggle(cat, item)" />
                  {{ item.descricao }}
                  | Tipo: {{ item.tipo }}
                  | Qtde: {{ item.quantidade }}
                </template>
                <template v-else>
                  <strong>{{ item.subtopico || item.topico }}</strong> - {{ item.descricao }}
                </template>
              </div>
            </div>
          </template>
        </div>

            </td>
          </tr>
        </template>
      </tbody>
    </table>
<!-- BLOCO DE INSERÇÃO DE ITENS MANUAIS -->
<div class="insercao-itens">
  <button @click="mostrarInsercao = !mostrarInsercao" class="btn-toggle">
    {{ mostrarInsercao ? "▼ Ocultar Inserção" : "▶ Inserir critério" }}
  </button>

  <div v-if="mostrarInsercao" class="tabela-insercao-wrapper">
    <table class="tabela-insercao">
      <thead>
        <tr>
          <th>Critério</th>
          <th>Tipo</th>
          <th>Quantidade</th>
          <th>Atestado (CAT)</th>
          <th>Total</th>
          <th>Ações</th>
        </tr>
      </thead>
      <tbody>
      <tr 
  v-for="(linha, idx) in linhasInsercao" 
  :key="idx" 
  @click="linhaSelecionada = idx"

  :class="{ selecionada: linhaSelecionada === idx, atingido: linha.total >= linha.quantidade && linha.quantidade > 0 }"
>
          <td>
            <input type="text" v-model="linha.criterio" placeholder="Digite o critério" />
          </td>
          <td>
            <select v-model="linha.tipo" @change="recomputeAllRows">
              <option value="">Selecione</option>
              <option value="quantidade">quantidade</option>
              <option v-for="tipo in tipos" :key="tipo" :value="tipo">{{ tipo }}</option>
            </select>
          </td>
          <td>

           <input type="number" v-model.number="linha.quantidade" min="0" @input="recomputeAllRows" />
          </td>
          <td>

            <input 
              type="text" 
           v-model="linha.atestado" 
            placeholder="Clique nos itens da tabela para preencher (preenchimento automático)"
          />
          </td>
          <td>

           {{ linha.total && linha.total > 0 ? (String(linha.total % 1 === 0 ? linha.total : linha.total.toFixed(2)) + ' ' + (linha.tipo || '')) : '-' }}
          </td>
          <td>
            <button @click.stop="adicionarLinha" v-if="idx === linhasInsercao.length - 1">+</button>
            <button @click.stop="removerLinha(idx)" v-if="linhasInsercao.length > 1">🗑</button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</div>

  <div class="valor-total" style="display: flex; align-items: center; gap: 16px;">
 
  <button class="btn-comprovante" @click="gerarComprovantePDF">
    Gerar Comprovante
  </button>
</div>
  </div>
</template>

<script>
import jsPDF from "jspdf";
import axios from 'axios'
export default {
  name: "TabelaCATs",
  data() {
    return {
      registros: [],
      filtros: {
        empresa: "",
        segmento: "",
        proprietario: "",
        profissao: "",
        funcoes: "",
        area: "",
        palavraChave: "",
        tipo: "",
       
      },
      empresas: [],
      segmentos: [],
      proprietarios: [],
      profissoes: [],
      funcoes: [],
      tipos: [],
      linhaSelecionada: null,
      palavrasChaveFavoritas: [],
      mostrarInsercao: false,
 linhasInsercao: [
    { criterio: "", tipo: "", quantidade: 0, atestado: "", total: 0, locked: false, atingido: false }
    ],
  linhaSelecionada: 0,
    };
  },
computed: {
    totalQuantidadeSelecionada() {
    const totalPorTipo = {};

    (this.registros || []).forEach((cat) => {
      const itensSelecionados = Array.isArray(cat.itensSelecionados) ? cat.itensSelecionados.filter((item) => item && item.selecionado) : [];

      itensSelecionados.forEach((item) => {
        let quantidade = 0;

        if (item && item.quantidade !== undefined && item.quantidade !== null && item.quantidade !== '') {
          if (typeof item.quantidade === 'string') {
            let quantidadeStr = item.quantidade.toString().trim();

            if (quantidadeStr.includes(',') && quantidadeStr.includes('.')) {
              quantidadeStr = quantidadeStr.replace(/\./g, '').replace(',', '.');
            } else if (quantidadeStr.includes(',') && !quantidadeStr.includes('.')) {
              quantidadeStr = quantidadeStr.replace(',', '.');
            }

            quantidadeStr = quantidadeStr.replace(/[^\d.-]/g, '');
            quantidade = parseFloat(quantidadeStr) || 0;
          } else {
            quantidade = parseFloat(item.quantidade) || 0;
          }
        }

        const tipo = this.normalizeTipo(this.getItemTipo(item)) || "UN";
        if (!totalPorTipo[tipo]) totalPorTipo[tipo] = 0;
        totalPorTipo[tipo] += quantidade;
      });
    });

    return Object.entries(totalPorTipo)
      .filter(([_, total]) => total > 0)
      .map(([tipo, total]) => (total % 1 === 0 ? total.toString() : total.toFixed(2)) + ' ' + tipo)
      .join(', ');
  },
selecionarAtestado(cat) {
  if (this.linhaSelecionada !== null) {
    this.linhasInsercao[this.linhaSelecionada].atestado = cat.nome_obra;
  }
},
registrosFiltrados() {
    const lista = Array.isArray(this.registros) ? this.registros : []
  const filtroEmpresa = (this.filtros.empresa || '').toString().trim().toLowerCase()
  const filtroSegmento = (this.filtros.segmento || '').toString().trim().toLowerCase()
  const filtroProprietario = (this.filtros.proprietario || '').toString().trim().toLowerCase()
  const filtroProfissao = (this.filtros.profissao || '').toString().trim().toLowerCase()
  const filtroFuncao = (this.filtros.funcoes || '').toString().trim().toLowerCase()
  const filtroTipo = (this.filtros.tipo || '').toString().trim()
  const filtroTipoNorm = this.normalizeTipo(filtroTipo)
  const filtroArea = (this.filtros.area || '').toString().trim()
  const palavra = (this.filtros.palavraChave || '').toString().trim().toLowerCase()

  const splitLegacy = (s) => {
    if (!s) return []
    if (Array.isArray(s)) return s.map(x => String(x).trim()).filter(Boolean)
    return String(s).split(/[,;\/]+/).map(x => x.trim()).filter(Boolean)
  }

  return lista.filter((cat) => {
    const areaStr = cat && cat.area_total != null ? String(cat.area_total).replace(',', '.') : ''
    const itens = Array.isArray(cat.itensSelecionados) ? cat.itensSelecionados : []

    // proprietários: preferir array estruturado, senão usar campo legacy
    const proprietariosList = (Array.isArray(cat.proprietarios) && cat.proprietarios.length)
      ? cat.proprietarios.map(p => String(p.nome || '').trim()).filter(Boolean)
      : splitLegacy(cat.proprietario)

    // profissões: checar profissões atribuídas aos proprietários ou campo legacy
    const profissoesList = (Array.isArray(cat.proprietarios) && cat.proprietarios.length)
      ? cat.proprietarios.map(p => String(p.profissao || '').trim()).filter(Boolean)
      : splitLegacy(cat.profissao)

    // funções: juntar funções globais do registro e as funções por proprietário
    const funcoesFromCat = Array.isArray(cat.funcoes) ? cat.funcoes.map(f => String(f).trim()).filter(Boolean) : (cat.funcoes ? String(cat.funcoes).split(',').map(s => s.trim()).filter(Boolean) : [])
    const funcoesFromProps = (Array.isArray(cat.proprietarios) && cat.proprietarios.length)
      ? cat.proprietarios.flatMap(p => Array.isArray(p.funcoes) ? p.funcoes : (p.funcoes ? String(p.funcoes).split(',').map(s => s.trim()) : [])).map(f => String(f).trim()).filter(Boolean)
      : []
    const allFuncoes = Array.from(new Set([...funcoesFromCat, ...funcoesFromProps])).filter(Boolean)

    if (filtroEmpresa && String(cat.empresa || '').toLowerCase() !== filtroEmpresa) return false
    if (filtroSegmento && String(cat.segmento || '').toLowerCase() !== filtroSegmento) return false

    if (filtroProprietario) {
      const lowerProps = proprietariosList.map(p => p.toLowerCase())
      if (!lowerProps.includes(filtroProprietario)) return false
    }

    if (filtroProfissao) {
      const lowerProfs = profissoesList.map(p => p.toLowerCase())
      if (!lowerProfs.includes(filtroProfissao)) return false
    }

    if (filtroFuncao) {
      const lowerFuncs = allFuncoes.map(f => f.toLowerCase())
      if (!lowerFuncs.includes(filtroFuncao)) return false
    }

    if (filtroArea) {
      if (!areaStr.includes(filtroArea.replace(',', '.'))) return false
    }

    if (filtroTipoNorm) {
      const hasTipo = itens.some(item => this.normalizeTipo(this.getItemTipo(item)) === filtroTipoNorm)
      if (!hasTipo) return false
    }

    if (palavra) {
      const inNome = String(cat.nome_obra || '').toLowerCase().includes(palavra)
      const inItens = itens.some(i => (String(i.descricao || '') + ' ' + String(i.subtopico || '')).toLowerCase().includes(palavra))
      if (!inNome && !inItens) return false
    }

    return true
  })
},
  },
  methods: {

    getItemTipo(item) {
      if (!item) return ''
      return item.tipo ?? item.type ?? item.unidade ?? item.tipo_item ?? item.unit ?? item.unid ?? item.tipo_unidade ?? item.unidade_medida ?? ''
    },

    normalizeTipo(v) {
      if (v === null || v === undefined) return ''

      let s = String(v)
        .replace(/\u00D7/g, 'X') // ×
        .replace(/\u00B3/g, '3') // ³
        .replace(/\u00B2/g, '2') // ²

      try {
        s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      } catch (e) {
        // ignore
      }

      s = s.replace(/\s+/g, '').toUpperCase()
      s = s.replace(/[^A-Z0-9X]/g, '')

      if (s === 'UND' || s === 'UNIDADE' || s === 'UNIDADES') s = 'UN'
      if (s === 'CONJ' || s === 'CONJUNTO') s = 'CJ'
      if (s === 'LITRO' || s === 'LITROS') s = 'L'
      if (s === 'MESES') s = 'MES'
      if (s === 'DIAS') s = 'DIA'
      if (s === 'PCA' || s === 'PECA' || s === 'PECAS') s = 'PC'

      // valores sem tipo
      if (s === 'NA' || s === 'N' || s === 'N/A') return ''

      return s
    },

    groupedItens(cat) {
      const items = Array.isArray(cat.itensSelecionados) ? cat.itensSelecionados : []
      const filtros = this.filtros || {}

      const filtroTipoNorm = this.normalizeTipo(filtros.tipo)

      const filtered = items.filter(i => {
        if (!i) return false
        if (filtroTipoNorm && this.normalizeTipo(this.getItemTipo(i)) !== filtroTipoNorm) return false
        const palavra = (filtros.palavraChave || '').toString().trim().toLowerCase()
        if (palavra) {
          const inDesc = String(i.descricao || '').toLowerCase().includes(palavra)
          const inSub = String(i.subtopico || '').toLowerCase().includes(palavra)
          if (!inDesc && !inSub) return false
        }
        return true
      })

      const mapTop = new Map()
      filtered.forEach(it => {
        const top = it.topico || 'Sem Tópico'
        const sub = it.subtopico || 'Sem Subtópico'
        if (!mapTop.has(top)) mapTop.set(top, new Map())
        const mapSub = mapTop.get(top)
        if (!mapSub.has(sub)) mapSub.set(sub, [])
        mapSub.get(sub).push(it)
      })

      const result = []
      for (const [top, mapSub] of mapTop.entries()) {
        const subtopicos = []
        for (const [sub, itemsArr] of mapSub.entries()) {
          subtopicos.push({ subtopico: sub, items: itemsArr })
        }
        result.push({ topico: top, subtopicos })
      }
      return result
    },


      debugItens() {
    console.log('=== DEBUG COMPLETO ===');
    this.registros.forEach((cat, catIndex) => {
      console.log(`CAT ${catIndex} - ${cat.nome_obra}:`);
      cat.itensSelecionados.forEach((item, itemIndex) => {
        console.log(`  Item ${itemIndex}:`, {
          descricao: item.descricao,
          quantidade: item.quantidade,
          tipo: typeof item.quantidade,
          selecionado: item.selecionado,
          tipo_item: item.tipo
        });
      });
    });
  },


 parseQuantityValue(v) {
    if (v === null || v === undefined || v === '') return 0
    if (typeof v === 'number') return v
    let s = String(v).trim()
    if (s === '') return 0
    if (s.includes(',') && s.includes('.')) s = s.replace(/\./g, '').replace(',', '.')
    else if (s.includes(',') && !s.includes('.')) s = s.replace(',', '.')
    s = s.replace(/[^\d.-]/g, '')
    const n = parseFloat(s)
    return isNaN(n) ? 0 : n
  },


  
  adicionarLinha() {

    this.linhasInsercao.forEach(r => { r.locked = true })

   
    this.registros.forEach(cat => {
      if (Array.isArray(cat.itensSelecionados)) {
        cat.itensSelecionados.forEach(item => {
          item.selecionado = false
        })
      }
    })


    this.linhasInsercao.push({ criterio: "", tipo: "", quantidade: 0, atestado: "", total: 0, locked: false, atingido: false })


    this.linhaSelecionada = this.linhasInsercao.length - 1

    
    this.$nextTick(() => {
      if (this.recomputeAllRows) this.recomputeAllRows()
    })
  },
  removerLinha(idx) {
    this.linhasInsercao.splice(idx, 1);
  },

    limparFavoritos() {
  this.palavrasChaveFavoritas = [];
  localStorage.removeItem('palavrasChaveFavoritas');

  if (this.filtros.palavraChave && !this.palavrasChaveFavoritas.includes(this.filtros.palavraChave)) {
    this.filtros.palavraChave = "";
  }
},
 computeRowAggregation(row) {
    // Calcular total e quais atestados (CATs) possuem itens selecionados
    const matchingByCat = new Map()
    let total = 0

    const rowTipoNorm = this.normalizeTipo(row.tipo)
    const isTipoQuantidade = rowTipoNorm === 'QUANTIDADE'

    this.registros.forEach(cat => {
      const catName = String(cat.nome_obra || cat.nomeObra || '')
      const matchingItems = (cat.itensSelecionados || []).filter(item => {
        if (!item || !item.selecionado) return false
        // Se tipo = "quantidade", somar todas as unidades; caso contrário, filtrar pelo tipo/unidade normalizado.
        if (rowTipoNorm && !isTipoQuantidade) {
          const itemTipoNorm = this.normalizeTipo(this.getItemTipo(item))
          if (itemTipoNorm !== rowTipoNorm) return false
        }
        return true
      })
      if (!matchingItems || matchingItems.length === 0) return
      // soma das quantidades deste cat
      const sumCat = matchingItems.reduce((s, it) => s + this.parseQuantityValue(it.quantidade), 0)
      if (sumCat > 0) matchingByCat.set(catName, sumCat)
    })

    const detectedAtestados = Array.from(matchingByCat.keys())
    // total = soma de todos os matchingByCat
    total = Array.from(matchingByCat.values()).reduce((s, v) => s + v, 0)

    return { total, atestados: detectedAtestados }
  },
  recomputeAllRows() {
   this.linhasInsercao.forEach(row => {

     if (row.locked) return
     const agg = this.computeRowAggregation(row)
     // atualizar total com soma das quantidades dos itens selecionados (filtrados por tipo)
     row.total = agg.total
     // preencher automaticamente os atestados detectados (CATs) a partir das caixas selecionadas
     row.atestado = agg.atestados.join(', ')
     // marcar atingido se meta definida e total >= meta
     row.atingido = (row.quantidade > 0 && row.total >= row.quantidade)
   })
 },
 onItemToggle(cat, item) {
 
   this.$nextTick(() => {
 
      let targetIndex = null
     if (this.linhaSelecionada !== null && this.linhasInsercao[this.linhaSelecionada] && !this.linhasInsercao[this.linhaSelecionada].locked) {
       targetIndex = this.linhaSelecionada
     } else {
      targetIndex = this.linhasInsercao.findIndex(r => !r.locked)
     }
   
     if (this.recomputeAllRows) this.recomputeAllRows()


    if (targetIndex !== -1 && targetIndex !== null) {
     const row = this.linhasInsercao[targetIndex]
       if (item.selecionado) {
         const rowTipoNorm = this.normalizeTipo(row.tipo)
         const isTipoQuantidade = rowTipoNorm === 'QUANTIDADE'
         const itemTipoNorm = this.normalizeTipo(this.getItemTipo(item))
         if (!rowTipoNorm || isTipoQuantidade || itemTipoNorm === rowTipoNorm) {
           const name = String(cat.nome_obra || cat.nomeObra || '')
           const atestados = row.atestado ? row.atestado.split(',').map(s => s.trim()).filter(Boolean) : []
           if (!atestados.includes(name)) {
             atestados.push(name)
             row.atestado = atestados.join(', ')
           }
         }
       } else {
      
      }
    }
   })
  },
gerarComprovantePDF() {
  const doc = new jsPDF();
  let y = 20;


  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.text("Comprovante de CAT Selecionada(s)", 105, y, { align: "center" });
  y += 15;

  

  if (this.linhasInsercao && this.linhasInsercao.length) {
    y += 10;
    if (y > 220) { doc.addPage(); y = 20; }
    
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Critérios Aplicados:", 10, y);
    y += 12;


    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    const headers = ["Critério", "Tipo", "Qtd (Meta)", "Atestado(s)", "Total", "Status"];
    const colWidths = [42, 20, 25, 55, 25, 25];
    let xPos = 10;
    
    headers.forEach((header, i) => {
      doc.text(header, xPos, y);
      xPos += colWidths[i];
    });
    y += 8;
    
 
    doc.setDrawColor(200, 200, 200);
    doc.line(10, y - 2, 192, y - 2);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);

    this.linhasInsercao.forEach(row => {
      if (y > 270) { 
        doc.addPage(); 
        y = 20;
   
        doc.setFontSize(10);
        doc.setFont("helvetica", "bold");
        xPos = 10;
        headers.forEach((header, i) => {
          doc.text(header, xPos, y);
          xPos += colWidths[i];
        });
        y += 8;
        doc.setDrawColor(200, 200, 200);
        doc.line(10, y - 2, 192, y - 2);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
      }
      
      const criterioText = row.criterio || '-';
      const tipoText = row.tipo || '-';
      const qtdAlvo = (row.quantidade != null && row.quantidade !== '') ? String(row.quantidade) : '-';
      const atestadosText = (row.atestado && String(row.atestado).trim() !== '') ? String(row.atestado) : '-';
      const totalText = (row.total != null) ? (row.total % 1 === 0 ? String(row.total) : String(Number(row.total).toFixed(2))) : '0';


      const criterioLinhas = doc.splitTextToSize(criterioText, colWidths[0] - 2);
      const atestadosLinhas = doc.splitTextToSize(atestadosText, colWidths[3] - 2);
      const maxLinhas = Math.max(criterioLinhas.length, atestadosLinhas.length, 1);


      xPos = 10;

      criterioLinhas.forEach((linha, idx) => {
        doc.text(linha, xPos, y + (idx * 5));
      });
      xPos += colWidths[0];
      

      doc.text(tipoText, xPos, y);
      xPos += colWidths[1];
      

      doc.text(qtdAlvo, xPos, y);
      xPos += colWidths[2];
      
  
      atestadosLinhas.forEach((linha, idx) => {
        doc.text(linha, xPos, y + (idx * 5));
      });
      xPos += colWidths[3];
      

      doc.text(totalText, xPos, y);
      xPos += colWidths[4];

      if (row.atingido || (row.quantidade > 0 && row.total >= row.quantidade)) {
        doc.setFontSize(8);
        doc.setTextColor(34, 139, 34); 
        doc.text("ATINGIDO", xPos, y);
        doc.setTextColor(0, 0, 0); 
        doc.setFontSize(9);
        } else if (row.quantidade > 0) {

  doc.setFontSize(8);
  doc.setTextColor(220, 53, 69);
  doc.text("NÃO ATINGIDO", xPos, y);
  doc.setTextColor(0, 0, 0); 
  doc.setFontSize(9);
      } else {
        doc.text("-", xPos, y);
      }

      y += Math.max(8, maxLinhas * 5);
    });
  }

 
  y += 15;
  if (y > 260) { doc.addPage(); y = 20; }
  
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("OBSERVAÇÃO:", 10, y);
  y += 8;
  
  doc.setFontSize(10);

  doc.setFont("helvetica", "italic");
  doc.setTextColor(220, 53, 69);
  const observacao = "Verifique previamente se a soma dos atestados pode ser efetuada";
  const obsLinhas = doc.splitTextToSize(observacao, 190);
  obsLinhas.forEach(linha => {
    doc.text(linha, 10, y);
    y += 6;
  });


  doc.save("comprovante_CAT.pdf");
},
 async buscarRegistros() {
  try {
    const token = localStorage.getItem('token')
    const res = await axios.get('http://localhost:3001/api/cadastrar-cat', {
      headers: { Authorization: token ? `Bearer ${token}` : '' }
    })
    console.log('[buscarRegistros] status:', res.status, 'data:', res.data)
    const data = res.data
    let rows = []

    if (Array.isArray(data)) {
      rows = data
    } else if (data && data.success && Array.isArray(data.rows)) {
      rows = data.rows
    } else if (res.status === 401 || (data && data.message && data.message.toLowerCase().includes('token'))) {
      alert('Sessão expirada. Faça login novamente.')
      localStorage.removeItem('token')
      this.$router.push({ name: 'Login' })
      return
    } else {
      console.warn('Resposta inesperada ao buscar cadastrar-cat:', data)
      rows = []
    }

    console.log('[buscarRegistros] rows recebidas:', rows)

    // Fonte principal do select: tipos distintos vindo do banco (todos os documentos do tenant, sem repetir)
    let tiposCarregados = false
    try {
      const tiposRes = await axios.get('http://localhost:3001/api/cadastrar-cat/tipos', {
        headers: { Authorization: token ? `Bearer ${token}` : '' }
      })
      const tiposBackend = (tiposRes && tiposRes.data && Array.isArray(tiposRes.data.tipos)) ? tiposRes.data.tipos : []
      this.tipos = Array.isArray(tiposBackend) ? tiposBackend : []
      console.log('[TIPOS][DB] tipos retornados pelo backend:', {
        total: this.tipos.length,
        tipos: this.tipos
      })
      tiposCarregados = true
    } catch (e) {
      console.warn('[buscarRegistros] não foi possível buscar /api/cadastrar-cat/tipos; usando fallback local.', e && e.message)
      this.tipos = []
    }


    const registrosNormalizados = rows.map(r => {
      let rawItens = []
      if (Array.isArray(r.itens_selecionados)) rawItens = r.itens_selecionados
      else if (Array.isArray(r.itensSelecionados)) rawItens = r.itensSelecionados
      else if (typeof r.itens_selecionados === 'string') {
        try { rawItens = JSON.parse(r.itens_selecionados) } catch(e){ rawItens = [] }
      } else if (typeof r.itensSelecionados === 'string') {
        try { rawItens = JSON.parse(r.itensSelecionados) } catch(e){ rawItens = [] }
      }

      const itensNormalizados = (rawItens || []).map(i => {
        const descricao = i.descricao ?? i.description ?? i.name ?? ''
        const rawTipo = this.getItemTipo(i)
        const tipoLabel = rawTipo !== null && rawTipo !== undefined ? String(rawTipo).trim().replace(/\s+/g, ' ') : ''
        const tipoLabelClean = (tipoLabel && tipoLabel.toLowerCase() !== 'n/a' && tipoLabel.toLowerCase() !== 'na') ? tipoLabel : ''
        const tipoNorm = this.normalizeTipo(rawTipo)
        const tipo = tipoLabelClean || (tipoNorm ? tipoNorm : 'n/a')
        const quantidade = i.quantidade ?? i.qty ?? i.quant ?? ''
        const subtopico = i.subtopico ?? i.subtopic ?? i.section ?? ''
        const selecionado = !!i.selecionado
        return { ...i, descricao, tipo, quantidade, subtopico, selecionado }
      })

      // Se o backend enviou proprietarios como array (cada um com nome/profissao/funcoes), usar isso
      const proprietariosArray = Array.isArray(r.proprietarios) ? r.proprietarios : []
      const proprietarioLegacy = proprietariosArray.length ? proprietariosArray.map(p => p.nome).join(', ') : (r.proprietario || '')
      const profissaoLegacy = proprietariosArray.length ? Array.from(new Set(proprietariosArray.map(p => p.profissao).filter(Boolean))).join(', ') : (r.profissao || '')

      return {
        ...r,
        nome_obra: r.nome_obra ?? r.nomeObra ?? '',
        empresa: r.empresa ?? null,
        segmento: r.segmento ?? '',
        area_total: r.area_total ?? r.areaTotal ?? null,
        proprietario: proprietarioLegacy,
        profissao: profissaoLegacy,
        proprietarios: proprietariosArray,
        funcoes: Array.isArray(r.funcoes) ? r.funcoes : (r.funcoes ? String(r.funcoes).split(',').map(s=>s.trim()) : []),
        itensSelecionados: itensNormalizados,
        mostrarItens: false
      }
    })


    
    const setUnique = arr => Array.from(new Set(arr.filter(x => x !== null && x !== undefined && x !== ''))).sort()
    this.empresas = setUnique(registrosNormalizados.map(r => r.empresa))
    this.segmentos = setUnique(registrosNormalizados.map(r => r.segmento))

    // Extrair nomes e profissões a partir do array `proprietarios` quando disponível
    const splitLegacy = (s) => {
      if (!s) return []
      if (Array.isArray(s)) return s.map(x => String(x).trim()).filter(Boolean)
      return String(s).split(/[,;\/]+/).map(x => x.trim()).filter(Boolean)
    }

    const nomesProprietarios = registrosNormalizados.flatMap(r => {
      if (Array.isArray(r.proprietarios) && r.proprietarios.length) return r.proprietarios.map(p => String(p.nome).trim()).filter(Boolean)
      return splitLegacy(r.proprietario)
    })

    const profs = registrosNormalizados.flatMap(r => {
      if (Array.isArray(r.proprietarios) && r.proprietarios.length) return r.proprietarios.map(p => String(p.profissao || '').trim()).filter(Boolean)
      return splitLegacy(r.profissao)
    })

    this.proprietarios = setUnique(nomesProprietarios)
    this.profissoes = setUnique(profs)

    // Funções: agregar funções globais (r.funcoes) e funções atribuídas a cada proprietário (p.funcoes)
    const baseFuncoes = ["Execução", "Coordenação", "Supervisão", "Projeto", "Elaboração"]
    const funcoesFromRegs = registrosNormalizados.flatMap(r => {
      const a = Array.isArray(r.funcoes) ? r.funcoes : (r.funcoes ? String(r.funcoes).split(',').map(s=>s.trim()) : [])
      const b = Array.isArray(r.proprietarios) ? r.proprietarios.flatMap(p => Array.isArray(p.funcoes) ? p.funcoes : (p.funcoes ? String(p.funcoes).split(',').map(s=>s.trim()) : [])) : []
      return [...a, ...b]
    })
    this.funcoes = setUnique([...baseFuncoes, ...funcoesFromRegs])

    // Fallback local (somente se o endpoint não retornou nada)
    if (!tiposCarregados || !Array.isArray(this.tipos) || this.tipos.length === 0) {
      const localTipos = registrosNormalizados.flatMap(r => (r.itensSelecionados || []).map(i => this.normalizeTipo(this.getItemTipo(i)))).filter(Boolean)
      this.tipos = setUnique(localTipos)
    }

    this.registros = registrosNormalizados
    console.log('[buscarRegistros] registros normalizados:', this.registros)
  } catch (err) {
    console.error('Erro ao buscar registros:', err)
    alert('Erro ao buscar registros. Verifique o console.')
    this.registros = []
  }
},
  aplicarFiltros() {
  if (
    this.filtros.palavraChave &&
    !this.palavrasChaveFavoritas.includes(this.filtros.palavraChave)
  ) {
    this.palavrasChaveFavoritas.push(this.filtros.palavraChave);
     localStorage.setItem(
      'palavrasChaveFavoritas',
      JSON.stringify(this.palavrasChaveFavoritas)
    );
  }

},
     limparFiltros() {
    this.filtros = {
      empresa: "",
      segmento: "",
      proprietario: "",
      profissao: "",
      funcoes: "",
      area: "",
      palavraChave: "",
      tipo: "",
    };
  },
    toggleItens(index) {
      this.registros[index].mostrarItens = !this.registros[index].mostrarItens;
    },
  },
  mounted() {
    this.buscarRegistros();
    // Escutar evento global para recarregar registros quando novas CATs forem cadastradas
    window.addEventListener('cats-updated', this.buscarRegistros)
    const favs = localStorage.getItem('palavrasChaveFavoritas');
  if (favs) {
    this.palavrasChaveFavoritas = JSON.parse(favs);
  }
  },
  beforeUnmount() {
    window.removeEventListener('cats-updated', this.buscarRegistros)
  },
};
</script>

<style scoped>
.tabela-cats-container {
  padding: 32px 20px;
  font-family: 'Segoe UI', Arial, sans-serif;
  background: linear-gradient(135deg, #f7faff 0%, #f4f8fb 100%);
  border-radius: 20px;
  box-shadow: 0 6px 28px rgba(44, 62, 80, 0.1);
  overflow-x: auto;
}

.tabela-cats-container h3 {
  font-size: 24px;
  font-weight: 700;
  color: #2e4760;
  margin-bottom: 20px;
  padding-bottom: 8px;
  border-bottom: 2px solid #d6e0f5;
}

.filtros {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 28px;
  padding: 18px 22px;
  background: #ffffff;
  border: 1.5px solid #d6e0f5;
  border-radius: 14px;
  box-shadow: 0 2px 10px rgba(52, 152, 219, 0.05);
  align-items: flex-end;
}

.filtros select,
.filtros input {
  padding: 12px 16px;
  border: 2px solid #d6e0f5;
  border-radius: 10px;
  font-size: 15px;
  background: #fff;
  transition: all 0.3s ease;
  min-width: 180px;
}

.filtros select:focus,
.filtros input:focus {
  border-color: #2e4760;
  outline: none;
  box-shadow: 0 0 0 4px rgba(25, 118, 210, 0.12);
  background: #f0f7ff;
}

.filtros button {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 12px 20px;
 background: linear-gradient(135deg, #0b3067, #0c0b47);
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.25s ease;
}

.filtros button:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 14px rgba(25, 118, 210, 0.15);
}

.btn-limpar-filtros {
  background: linear-gradient(90deg, #e74c3c, #ff7675);
}

.btn-limpar-filtros:hover {
  background: linear-gradient(90deg, #c0392b, #e74c3c);
}


.tabela-cats {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  margin-top: 20px;
  background: #fff;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 3px 14px rgba(44, 62, 80, 0.08);
}

.tabela-cats th {
  background: #f0f4fb;
  color: #2e4760;
  font-size: 15px;
  font-weight: 700;
  padding: 14px;
  border-bottom: 2px solid #cfd9e8;
  position: sticky;
  top: 0;
  z-index: 2;
}

.tabela-cats td {
  padding: 14px;
  border-bottom: 1px solid #e6ecf5;
  font-size: 14px;
  color: #2e4760;
}

.tabela-cats tbody tr:nth-child(even) {
  background: #fafbfd;
}

.tabela-cats tbody tr:hover {
  background: #eef4fb;
  transition: background 0.3s ease;
}

.itens-container {
  margin-top: 12px;
  display: grid;
  gap: 12px;
}

.item-linha {
  background: #ffffff;
  border: 1px solid #d6e0f5;
  border-radius: 10px;
  padding: 12px 14px;
  box-shadow: 0 2px 6px rgba(44, 62, 80, 0.06);
  font-size: 14px;
  transition: all 0.25s ease;
}

.item-linha:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(44, 62, 80, 0.08);
}


.valor-total {
  margin-top: 26px;
  font-size: 18px;
  font-weight: 600;
  color: #2e4760;
  display: flex;
  align-items: center;
  gap: 16px;
    justify-content: center;
    width: 100%;
}

.valor-total strong {
  background: #2e4760;
  color: #fff;
  padding: 8px 14px;
  border-radius: 8px;
}

.btn-comprovante {
background: linear-gradient(135deg, #0b3067, #0c0b47);
  border-radius: 10px;
  padding: 10px 20px;
  font-size: 14px;
  font-weight: 700;
  color: white;
  cursor: pointer;
  transition: all 0.25s ease;
    border: none;
}

.btn-comprovante:hover {
  background: linear-gradient(135deg, #0b3067, #0c0b47);
  transform: scale(1.05);
}

.itens-container {
  margin-top: 12px;
  display: grid;
  gap: 12px;
  max-height: 300px;   
  overflow-y: auto;  
  padding-right: 6px; 
}


.itens-container::-webkit-scrollbar {
  width: 8px;
}

.itens-container::-webkit-scrollbar-thumb {
  background: #cfd9e8;
  border-radius: 6px;
}

.itens-container::-webkit-scrollbar-thumb:hover {
  background: #aab8d8;
}

.itens-container::-webkit-scrollbar-track {
  background: transparent;
}
.insercao-itens {
  margin-top: 30px;
  background: #fff;
  border: 1.5px solid #d6e0f5;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(44,62,80,0.08);
}

.btn-toggle {
background: linear-gradient(135deg, #0b3067, #0c0b47);
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 10px 16px;
  font-weight: 600;
  cursor: pointer;
  margin-bottom: 12px;
}

.tabela-insercao {
  width: 100%;
  border-collapse: collapse;
}

.tabela-insercao th, .tabela-insercao td {
  border: 1px solid #ffffff;
  padding: 10px;
  font-size: 14px;
  text-align: center;
}

.tabela-insercao th {
  background: #37495d;
  font-weight: 700;
  color: #ffffff;
}
input,
select {

  padding: 10px 12px;
  margin: 6px 0;
  font-size: 14px;
  border: 1px solid #d1d5db; 
  border-radius: 8px;
  outline: none;
  background-color: #f9fafb; 
  transition: all 0.2s ease-in-out;
}


input:focus,
select:focus {
  border-color: #3b82f6; 
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.25);
  background-color: #ffffff;
}


input::placeholder {
  color: #9ca3af;
  font-size: 13px;
}


select {
  appearance: none; 
  background-image: url("data:image/svg+xml;charset=UTF-8,%3Csvg fill='gray' viewBox='0 0 20 20' xmlns='http://www.w3.org/2000/svg'%3E<path d='M5.25 7.5L10 12.25L14.75 7.5H5.25Z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 12px center;
  background-size: 14px;
  cursor: pointer;
}


input:hover,
select:hover {
  border-color: #9ca3af;
}


label {
  font-size: 13px;
  font-weight: 600;
  color: #374151;
  display: block;
  margin-bottom: 4px;
}


.filtros-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 12px;
  margin-bottom: 16px;
}
.selecionada {
  background-color: #e0f2fe !important;
}
.selecionada { background-color: #e8f2ff; }
.atingido { background-color: #e6fbeb !important; border-left: 4px solid #27ae60; }

.toggle-items-btn {
  background: linear-gradient(135deg, #ffffff, #ffffff);
  border: 0.2px solid  #070707;
  border-radius: 8px;
  padding: 8px 12px;
  color: rgb(0, 0, 0);
  font-size: 14px;
  font-weight: 00;
  cursor: pointer;
  transition: all 0.3s ease;
 
  min-width: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.toggle-items-btn:hover {
  background: linear-gradient(135deg, #accade, #fdfeff);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(52, 152, 219, 0.3);
}

.toggle-items-btn:active {
  transform: translateY(0);
  box-shadow: 0 2px 6px rgba(52, 152, 219, 0.2);
}


.toggle-items-btn {
  position: relative;
  overflow: hidden;
}

.toggle-items-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
  transition: left 0.5s;
}

.toggle-items-btn:hover::before {
  left: 100%;
}
</style>
