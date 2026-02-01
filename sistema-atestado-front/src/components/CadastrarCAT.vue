<template>
  <div class="cadastrar-cat-container">
    <h2 class="titulo">Cadastrar CAT</h2>

    <!-- Bloco principal de campos -->
    <div class="form-bloco">
      <div class="campo">
        <label>Nome da Obra</label>
        <input v-model="form.nomeObra" placeholder="Nome da obra" class="input" />
      </div>

      
      <div class="campo">
        <label>Empresa</label>
        <select v-model="form.empresa" @change="verificarOutraEmpresa" class="select">
          <option disabled value="">Selecione a Empresa</option>
          <option v-for="e in empresas" :key="e" :value="e">{{ e }}</option>
          <option value="Outra">Adicionar nova empresa</option>
        </select>
        <input
          v-if="mostrarOutraEmpresa"
          v-model="novaEmpresa"
          placeholder="Digite o nome da nova empresa"
          class="input"
        />
      </div>
      <div class="campo">
        <label>Segmento</label>
        <select v-model="form.segmento" class="select">
          <option disabled value="">Selecionar Segmento</option>
          <option>Escolar</option>
          <option>Hoteleiro</option>
          <option>Hospitalar</option>
          <option>Presídio / Case</option>
          <option>Industrial</option>
          <option>Infraestrutura</option>
          <option>Igreja</option>
        </select>
      </div>
      <div class="campo">
        <label>Área Total</label>
        <input v-model="form.areaTotal" type="number" class="input" />
      </div>
    </div>

    <!-- Bloco do proprietário -->
    <div class="form-bloco">
      <div class="campo">
        <label>Proprietário(s)</label>
        <div style="display:flex; gap:8px; align-items:center;">
          <select v-model="selectedProprietario" class="select">
            <option value="">Selecione Proprietário</option>
            <option v-for="p in proprietariosOptions" :key="p.nome" :value="p.nome">{{ p.nome }}<span v-if="p.profissao"> — {{ p.profissao }}</span></option>
            <option value="Outra">Cadastrar novo proprietário</option>
          </select>
          <button type="button" class="btn-funcao" @click="adicionarProprietario(selectedProprietario)">Adicionar</button>
        </div>
        <div v-if="selectedProprietario === 'Outra'" style="margin-top:8px;">
          <input v-model="novoProprietario" placeholder="Nome do novo proprietário" class="input" />
          <input v-model="novoProfissao" placeholder="Profissão do novo proprietário" class="input" style="margin-top:6px;" />
          <div style="margin-top:6px;"><button type="button" class="btn-funcao" @click="adicionarProprietario('Outra')">Inserir</button></div>
        </div>
        <div v-if="form.proprietarios && form.proprietarios.length" style="margin-top:8px;">
          <ul class="proprietarios-list">
            <li v-for="(p, idx) in form.proprietarios" :key="p.nome" class="proprietario-item">
                <div class="proprietario-info">
                  <span class="proprietario-nome">{{ p.nome }}</span>
                  <small v-if="p.profissao" class="proprietario-prof">— {{ p.profissao }}</small>
                </div>
                <div class="proprietario-funcoes">
                  <button
                    v-for="f in funcoes"
                    :key="f"
                    type="button"
                    class="prop-func-btn"
                    :class="{ ativo: Array.isArray(p.funcoes) ? p.funcoes.includes(f) : false }"
                    @click="toggleProprietarioFunc(idx, f)"
                    :title="f"
                  >
                    {{ f }}
                  </button>
                </div>
                <button type="button" @click="removerProprietario(idx)" class="btn-trash" title="Remover proprietário">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                  <path d="M3 6h18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  <path d="M8 6v12a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  <path d="M10 11v6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  <path d="M14 11v6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </button>
            </li>
          </ul>
        </div>
      </div>
      <div class="campo">
        
      </div>
    </div>

    <!-- Botões de função -->
   

    <!-- Área de upload -->
    <div class="form-bloco upload-bloco">
      <div class="upload-header">
        <label>Itens do Atestado</label>
      </div>
      <div
        class="upload-area"
        @dragover.prevent
        @drop.prevent="handleDrop"
      >
        <label class="upload-label">
          <input type="file" @change="importarExcel" accept=".xlsx,.xls" hidden />
          Escolher Arquivo
        </label>
    
        <!-- Preview inserido dentro da caixa de upload -->
        <div v-if="itens_parsed && itens_parsed.length" class="preview-bloco">
          <h4>Pré-visualização dos itens (primeiras 10 linhas)</h4>
          <div class="preview-table">
            <table>
              <thead>
                <tr>
                  <th>Descrição</th>
                  <th>Tipo</th>
                  <th>Quantidade</th>
                  <th>Subtópico</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(it, idx) in itens_parsed.slice(0,10)" :key="idx">
                  <td>{{ it.descricao }}</td>
                  <td>{{ it.tipo }}</td>
                  <td>{{ it.quantidade }}</td>
                  <td>{{ it.subtopico }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Botão informativo -->
      <div class="info-icon-container" @click.stop="toggleInfo">
        <div class="info-icon">!</div>
        <div v-if="mostrarInfo" class="info-tooltip" @click.stop>
          A estrutura da planilha precisa estar conforme informado.
        </div>
      </div>
    </div>

    <!-- Botão cadastrar -->
    <div class="cadastrar-container">
      <button @click="cadastrar" class="btn-cadastrar">Adicionar</button>
    </div>
  </div>
</template>

<script>
import * as XLSX from "xlsx";
import axios from "axios";

export default {
  name: "CadastrarCAT",
  data() {
    return {
      empresas: [],
      novaEmpresa: "",
      // opções de proprietários extraídas dos registros já cadastrados
      proprietariosOptions: [],
      selectedProprietario: '',
      novoProprietario: '',
      novoProfissao: '',
      mostrarOutraEmpresa: false,
      mostrarInfo: false,
      funcoes: ["Execução", "Coordenação", "Supervisão", "Projeto", "Elaboração"],
      form: {
        nomeObra: "",
        empresa: "",
        segmento: "",
        areaTotal: "",
        // manter proprietario e profissao para compatibilidade com backend
        proprietario: "",
        profissao: "",
        // lista de proprietarios selecionados no formulário
        proprietarios: [],
        funcoes: [],
      },
      itens_parsed: [],
    };
  },
  methods: {
    toggleFuncao(func) {
      const i = this.form.funcoes.indexOf(func);
      if (i >= 0) this.form.funcoes.splice(i, 1);
      else this.form.funcoes.push(func);
    },
    toggleInfo() {
      this.mostrarInfo = !this.mostrarInfo;
    },
    handleDrop(e) {
      const file = e.dataTransfer.files[0];
      if (file) this.importarExcel({ target: { files: [file] } });
    },
    importarExcel(e) {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (evt) => {
        try {
          const data = new Uint8Array(evt.target.result);
          const workbook = XLSX.read(data, { type: "array" });
          const sheet = workbook.Sheets[workbook.SheetNames[0]];
          const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, raw: true });

          if (!rows || rows.length === 0) {
            alert('Planilha vazia. Verifique o arquivo.')
            return
          }

          const items = []
          const normalizeUnit = (s) => {
            if (s === null || s === undefined) return ''
            let t = String(s).trim().toLowerCase()
            if (!t) return ''
            // normalizar expoentes e multiplicação
            t = t.replace(/\u00B2/g, '2').replace(/\u00B3/g, '3').replace(/\u00D7/g, 'x')

            // remover acentos/cedilha
            try {
              t = t.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            } catch (e) {
              // ignore
            }

            // compactar e remover pontuações (mantendo letras/números e 'x')
            t = t.replace(/\s+/g, '')
            t = t.replace(/[^a-z0-9x]/g, '')

            // aliases/sinônimos
            if (t === 'und') return 'un'
            if (t === 'unidade' || t === 'unidades') return 'un'
            if (t === 'conjunto' || t === 'conj') return 'cj'
            if (t === 'cj') return 'cj'
            if (t === 'm2') return 'm2'
            if (t === 'm3') return 'm3'
            if (t === 'mes' || t === 'meses') return 'mes'
            if (t === 'dia' || t === 'dias') return 'dia'
            if (t === 'pca' || t === 'pc') return 'pc'
            if (t === 'peca' || t === 'pecas') return 'pc'

            // tipos compostos comuns (ex: UNXMES, MXMES, M3XKM, UNDCHP)
            if (t === 'unxmes') return 'unxmes'
            if (t === 'mxmes') return 'mxmes'
            if (t === 'm3xkm') return 'm3xkm'
            if (t === 'dm3') return 'dm3'
            if (t === 'chp') return 'chp'
            if (t === 'undchp' || (t.includes('und') && t.includes('chp'))) return 'undchp'

            // unidades básicas
            if (t === 'm') return 'm'
            if (t === 'kg' || t === 'g' || t === 'mg') return t
            if (t === 'ml' || t === 'l') return t

            return t
          }
          const allowedUnits = new Set([
            'cj','un','m','m2','m3','kg','g','mg','ml','l','par','pt','t',
            'mes','dia','pc','chp','dm3','m3xkm','mxmes','unxmes','undchp'
          ])
          let currentTopico = null
          let currentSubtopico = null
          let lastItem = null

          // Debug: acompanhar unidades/tipos realmente lidos do Excel
          const tiposRawSet = new Set()
          const tiposNormSet = new Set()
          const itensComTipoNA = []

          const parseNumber = (v) => {
            if (v === null || v === undefined || v === '') return ''
            if (typeof v === 'number') return v
            let s = String(v).trim()
            if (s === '') return ''
            // tratar formatos como 1,00 ou 1.234,56
            if (s.includes(',') && s.includes('.')) s = s.replace(/\./g, '').replace(',', '.')
            else if (s.includes(',') && !s.includes('.')) s = s.replace(',', '.')
            s = s.replace(/[^0-9.-]/g, '')
            const n = parseFloat(s)
            return isNaN(n) ? s : n
          }

          const numberingRegex = /^\s*\d+(?:[\.\d]*)\s*$/

          for (let i = 0; i < rows.length; i++) {
            const r = rows[i]
            if (!r || r.every(c => c === null || c === undefined || String(c).trim() === '')) continue

            const col0 = r[0] !== undefined ? String(r[0]).trim() : ''
            const col1 = r[1] !== undefined ? String(r[1]).trim() : ''
            const col2 = r[2] !== undefined ? String(r[2]).trim() : ''
            const col3 = r[3] !== undefined ? r[3] : ''

            // Se a primeira coluna tem numeração do tipo 1, 1.1, 1.1.1 => tratar como topico/subtopico/item
            if (col0 && numberingRegex.test(col0)) {
              const nivel = col0.split('.').filter(Boolean).length
              if (nivel === 1) {
                currentTopico = (col0 + ' ' + col1).trim()
                currentSubtopico = null
                lastItem = null
              } else if (nivel === 2) {
                currentSubtopico = (col0 + ' ' + col1).trim()
                lastItem = null
              } else {
                // item
                const codigo = col0
                const descricao = col1 || ''
                // tipo/unidade: se vier na coluna C, é fonte de verdade (não filtrar por whitelist)
                // fallback (apenas se coluna C vazia): tentar último token da descrição, mas aí sim usando whitelist
                const tipoRaw = (col2 || '').toString().trim()
                let tipoNorm = normalizeUnit(tipoRaw)
                let tipoDisplay = ''

                // Se veio na coluna C, preservar como o usuário vê no Excel (acentos/pontuações)
                if (tipoRaw) {
                  tipoDisplay = tipoRaw
                }

                if (!tipoDisplay) {
                  const lastToken = String(descricao).split(/\s+/).slice(-1)[0] || ''
                  const lastNorm = normalizeUnit(lastToken)
                  if (lastNorm && allowedUnits.has(lastNorm)) {
                    tipoNorm = lastNorm
                    // como veio da descrição, usar o token original (pode ter acento/pontuação)
                    tipoDisplay = String(lastToken).trim()
                  }
                }

                if (tipoRaw) tiposRawSet.add(tipoRaw)
                if (tipoNorm) tiposNormSet.add(tipoNorm)
                // quantidade: prefer numeric in col3; if not numeric, try to extract number from description
                let quantidade = parseNumber(col3)
                if (quantidade === '' || quantidade === null || (typeof quantidade === 'string' && isNaN(Number(quantidade)))) {
                  const m = String(descricao).match(/([\d\.\,\s]+)\s*$/)
                  if (m && m[1]) quantidade = parseNumber(m[1])
                }
                const itemObj = {
                  codigo,
                  nivel: nivel,
                  topico: currentTopico,
                  subtopico: currentSubtopico,
                  descricao,
                  tipo: 'n/a',
                  quantidade: '',
                  selecionado: false
                }
                if (quantidade !== '' && !isNaN(Number(quantidade))) itemObj.quantidade = Number(quantidade)
                else itemObj.quantidade = ''
                // Se veio da coluna C, sempre salvar. Se veio do fallback, já foi filtrado por whitelist.
                itemObj.tipo = tipoDisplay || 'n/a'
                if (itemObj.tipo === 'n/a') {
                  if (itensComTipoNA.length < 25) {
                    itensComTipoNA.push({ codigo, descricao: String(descricao).slice(0, 80), col2: tipoRaw, col3 })
                  }
                }
                items.push(itemObj)
                lastItem = itemObj
              }
            } else {
              // linha sem numeração: pode ser continuação da descrição do último item
              if (col1 && lastItem) {
                lastItem.descricao = (String(lastItem.descricao || '') + ' ' + col1).trim()
                // se tiver mais informação em col2/col3, anexar se vazio (normalizando unidade e quantidade)
                if ((!lastItem.tipo || lastItem.tipo === '') && col2) {
                  const norm = normalizeUnit(col2)
                  if (norm && allowedUnits.has(norm)) lastItem.tipo = norm
                }
                if ((!lastItem.quantidade || lastItem.quantidade === '') && col3) {
                  const q = parseNumber(col3)
                  lastItem.quantidade = (q !== '' && !isNaN(Number(q))) ? Number(q) : lastItem.quantidade
                }
              } else {
                // Possível caso de linhas que representam tópico/subtópico sem numeração explícita
                // tentar inferir pelo conteúdo: se coluna1 estiver em maiúsculas e curtas, assumir tópico
                if (col1 && col1 === col1.toUpperCase() && col1.length < 60) {
                  currentTopico = col1
                  currentSubtopico = null
                }
              }
            }
          }

          this.itens_parsed = items
          this.form.itens_selecionados = items
          // Se o usuário importou um arquivo, usar o nome do arquivo como nome da obra (atestado)
          try {
            if (file && file.name && (!this.form.nomeObra || this.form.nomeObra.trim() === '')) {
              const nameOnly = String(file.name).replace(/\.[^.]+$/, '')
              this.form.nomeObra = nameOnly
            }
          } catch (e) {
            // ignore
          }
          console.log('[IMPORT EXCEL] Itens lidos (hierárquicos):', items.length, items.slice(0,8))
          console.log('[IMPORT EXCEL] Tipos/Unidades brutos (coluna C) únicos:', Array.from(tiposRawSet.values()))
          console.log('[IMPORT EXCEL] Tipos/Unidades normalizados únicos:', Array.from(tiposNormSet.values()))
          console.log('[IMPORT EXCEL] Itens com tipo = n/a (amostra):', itensComTipoNA)
          if (!items.length) alert('Nenhum item válido encontrado na planilha. Verifique a numeração ou colunas.')
        } catch (err) {
          console.error('Erro ao processar excel:', err)
          alert('Erro ao processar o arquivo Excel. Verifique o console.')
        }
      };
      reader.onerror = (err) => {
        console.error('FileReader error:', err)
        alert('Não foi possível ler o arquivo selecionado.')
      }
      reader.readAsArrayBuffer(file);
    },
    verificarOutraEmpresa() {
      this.mostrarOutraEmpresa = this.form.empresa === "Outra";
    },
    async buscarProprietariosEempresa() {
      try {
        const token = localStorage.getItem('token')
        // buscar registros cadastrados para extrair proprietários e profissões
        const res = await axios.get('http://localhost:3001/api/cadastrar-cat', { headers: { Authorization: token ? `Bearer ${token}` : '' }})
        const rows = Array.isArray(res.data) ? res.data : (res.data && res.data.rows ? res.data.rows : [])
        // Extrair nomes individuais quando o campo armazenado traz múltiplos nomes concatenados
        const map = new Map()
        rows.forEach(r => {
          const nomesRaw = r.proprietario || ''
          const profsRaw = r.profissao || ''
          // separar por vírgula, ponto-e-vírgula ou barra, mantendo ordem
          const nomes = String(nomesRaw).split(/[,;\/]+/).map(s => s.trim()).filter(Boolean)
          const profs = String(profsRaw).split(/[,;\/]+/).map(s => s.trim()).filter(Boolean)
          nomes.forEach((nm, idx) => {
            if (!nm) return
            const prof = profs[idx] || profs[0] || ''
            if (!map.has(nm)) map.set(nm, prof)
          })
        })
        this.proprietariosOptions = Array.from(map.entries()).map(([nome, profissao]) => ({ nome, profissao }))
      } catch (err) {
        console.warn('Erro ao buscar proprietarios existentes:', err && err.message)
        this.proprietariosOptions = []
      }

      try {
        const token = localStorage.getItem('token')
        const r2 = await axios.get('http://localhost:3001/api/empresa-info', { headers: { Authorization: token ? `Bearer ${token}` : '' }})
        if (r2 && r2.data && r2.data.empresa) {
          const nomeEmp = r2.data.empresa.nome || r2.data.empresa.name || ''
          if (nomeEmp) {
            this.empresas = [nomeEmp, ...this.empresas.filter(e => e !== nomeEmp)]
            if (!this.form.empresa) this.form.empresa = nomeEmp
          }
        }
      } catch (err) {
        // ignore
      }
    },

    adicionarProprietario(obj) {
      let nome = ''
      let profissao = ''
      if (obj === 'Outra') {
        nome = (this.novoProprietario || '').trim()
        profissao = (this.novoProfissao || '').trim()
        if (!nome) return alert('Informe o nome do proprietário para adicionar.')
      } else if (typeof obj === 'object' && obj !== null) {
        nome = obj.nome
        profissao = obj.profissao || ''
      } else {
        // procurar na lista
        const found = this.proprietariosOptions.find(p => p.nome === obj)
        if (found) { nome = found.nome; profissao = found.profissao }
        else { nome = obj }
      }

      // evitar duplicados
      if (this.form.proprietarios.some(p => p.nome === nome)) return
      // cada proprietário guarda sua própria lista de funções
      this.form.proprietarios.push({ nome, profissao, funcoes: [] })
      // atualizar campos legados para compatibilidade com backend
      this.form.proprietario = this.form.proprietarios.map(p => p.nome).join(', ')
      this.form.profissao = Array.from(new Set(this.form.proprietarios.map(p => p.profissao).filter(Boolean))).join(', ')
      // limpar campos temporários
      this.selectedProprietario = ''
      this.novoProprietario = ''
      this.novoProfissao = ''
    },

    removerProprietario(idx) {
      this.form.proprietarios.splice(idx, 1)
      this.form.proprietario = this.form.proprietarios.map(p => p.nome).join(', ')
      this.form.profissao = Array.from(new Set(this.form.proprietarios.map(p => p.profissao).filter(Boolean))).join(', ')
    },
    toggleProprietarioFunc(idx, func) {
      const p = this.form.proprietarios[idx]
      if (!p) return
      if (!Array.isArray(p.funcoes)) p.funcoes = []
      const i = p.funcoes.indexOf(func)
      if (i >= 0) p.funcoes.splice(i, 1)
      else p.funcoes.push(func)
      // atualizar campos legados caso queira refletir alguma lógica global (não necessário)
      this.form.proprietario = this.form.proprietarios.map(p => p.nome).join(', ')
      this.form.profissao = Array.from(new Set(this.form.proprietarios.map(p => p.profissao).filter(Boolean))).join(', ')
    },
    async cadastrar() {
      const token = localStorage.getItem("token");
      if (!token) {
        alert("Sessão expirada. Faça login novamente.");
        this.$router.push({ name: "Login" });
        return;
      }

      // Garantir que um proprietário selecionado no dropdown seja incluído no cadastro
      // (muitos usuários selecionam e esquecem de clicar em "Adicionar")
      try {
        const hasProps = Array.isArray(this.form.proprietarios) && this.form.proprietarios.length > 0
        if (!hasProps && this.selectedProprietario && this.selectedProprietario !== 'Outra') {
          this.adicionarProprietario(this.selectedProprietario)
        }
        if (!hasProps && this.selectedProprietario === 'Outra' && (this.novoProprietario || '').trim()) {
          this.adicionarProprietario('Outra')
        }
      } catch (e) {
        // ignore
      }
      // Se o usuário escolheu 'Outra' e digitou uma nova empresa, usar esse nome
      let empresaFinal = this.form.empresa || ''
      if (String(this.form.empresa) === 'Outra' && this.novaEmpresa && String(this.novaEmpresa).trim()) {
        empresaFinal = String(this.novaEmpresa).trim()
        // adicionar à lista local de empresas para reutilização imediata
        if (!this.empresas.includes(empresaFinal)) this.empresas.unshift(empresaFinal)
        // refletir no form para consistência
        this.form.empresa = empresaFinal
        this.mostrarOutraEmpresa = false
      }

      // Montar payload com as chaves que o backend espera (snake_case)
      const payload = {
        nome_obra: this.form.nomeObra || this.form.nome_obra || '',
        empresa: empresaFinal || '',
        segmento: this.form.segmento || '',
        area_total: (this.form.areaTotal !== undefined && this.form.areaTotal !== null && this.form.areaTotal !== '') ? Number(this.form.areaTotal) : (this.form.area_total || 0),
        proprietario: this.form.proprietario || '',
        profissao: this.form.profissao || '',
        funcoes: Array.isArray(this.form.funcoes) ? this.form.funcoes : (this.form.funcoes ? String(this.form.funcoes).split(',').map(s=>s.trim()) : []),
        itens_selecionados: this.form.itens_selecionados || this.itens_parsed || [],
        // enviar estrutura de proprietarios para uso futuro (backend atual pode ignorar)
        proprietarios: this.form.proprietarios || []
      };

      console.log('[CadastrarCAT] payload enviado:', payload)
      try {
        const res = await axios.post("http://localhost:3001/api/cadastrar-cat", payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        console.log('[CadastrarCAT] resposta:', res && res.data)
        alert("CAT cadastrada com sucesso!");
        // Notificar outros componentes (ex: tabela) para recarregar registros/tipos
        try { window.dispatchEvent(new Event('cats-updated')) } catch(e) { /* ignore */ }
      } catch (err) {
        console.error('[CadastrarCAT] erro ao cadastrar:', err && err.response ? err.response.data : err)
        alert('Erro ao cadastrar CAT. Verifique o console do navegador e o servidor.')
      }
    },
  },
  mounted() {
    document.addEventListener("click", (e) => {
      if (this.mostrarInfo) this.mostrarInfo = false;
    });
    // buscar proprietarios existentes e empresa do tenant ao montar
    this.buscarProprietariosEempresa();
  },
};
</script>

<style scoped>
/* === Layout principal === */
.cadastrar-cat-container {
  font-family: 'Segoe UI', Roboto, Arial, sans-serif;
  background: #eaf1fb;
  padding: 30px 40px;
  border-radius: 12px;
  max-width: 1100px;
  margin: 20px auto;
}

.titulo {
  font-size: 26px;
  font-weight: 700;
  color: #1e3d59;
  border-bottom: 3px solid #1e3d59;
  padding-bottom: 10px;
  margin-bottom: 25px;
}

/* === Blocos === */
.form-bloco {
  background: #fff;
  border-radius: 10px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.05);
  padding: 18px;
  margin-bottom: 18px;
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.campo {
  display: flex;
  flex-direction: column;
  flex: 1 1 220px;
}

.campo label {
  font-size: 14px;
  font-weight: 600;
  color: #1e3d59;
  margin-bottom: 5px;
}

.input, .select {
  padding: 10px;
  border-radius: 8px;
  border: 1px solid #cfd7e3;
  background: #f7f9fc;
  font-size: 15px;
}
.input:focus, .select:focus {
  border-color: #007bff;
  background: #fff;
  outline: none;
}

/* === Botões de função === */
.funcoes {
  justify-content: center;
}
.btn-funcao {
  padding: 10px 22px;
  border-radius: 25px;
  font-weight: 600;
  border: 2px solid #007bff;
  color: #007bff;
  background: white;
  cursor: pointer;
  transition: all 0.25s ease;
}
.btn-funcao:hover {
  background: #e9f1ff;
}
.btn-funcao.ativo {
  background: linear-gradient(135deg, #00b4ff, #004cff);
  color: white;
  border: none;
  box-shadow: 0 2px 6px rgba(0,0,0,0.15);
}

/* === Área de upload === */
.upload-bloco {
  position: relative;
}
.upload-area {
  flex: 1;
  border: 2px dashed #b8c6d9;
  border-radius: 10px;
  background: #f9fbff;
  text-align: center;
  padding: 30px;
  transition: border-color 0.3s ease;
}
.upload-area:hover {
  border-color: #007bff;
}
.upload-label {
  background: #0b3067;
  color: white;
  padding: 10px 20px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
}
.upload-text {
  color: #8a9ab3;
  font-size: 15px;
  margin-top: 10px;
  font-weight: 500;
}

.upload-area .preview-bloco {
  margin-top: 12px;
  max-height: 220px;
  overflow: auto;
  background: rgba(255,255,255,0.9);
  border-radius: 8px;
  padding: 10px;
  box-shadow: inset 0 1px 0 rgba(0,0,0,0.02);
}
.upload-area .preview-bloco h4 {
  margin: 0 0 8px 0;
  font-size: 14px;
}
.upload-area .preview-table table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}
.upload-area .preview-table th,
.upload-area .preview-table td {
  text-align: left;
  padding: 6px 8px;
  border-bottom: 1px solid #eef3fb;
}

/* === Botão informativo === */
.info-icon-container {
  position: absolute;
  right: -55px;
  top: 50%;
  transform: translateY(-50%);
}
.info-icon {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #e5efff;
  border: 2px solid #4a7bd0;
  color: #1e3d59;
  font-weight: bold;
  font-size: 20px;
  text-align: center;
  line-height: 32px;
  cursor: pointer;
  transition: 0.2s;
}
.info-icon:hover {
  background: #d9e8ff;
}
.info-tooltip {
  position: absolute;
  top: 50%;
  left: 45px;
  transform: translateY(-50%);
  background: white;
  border: 1px solid #c7d4ea;
  padding: 10px 14px;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  width: 240px;
  font-size: 14px;
  color: #333;
}

/* === Botão final === */
.cadastrar-container {
  text-align: right;
}
.btn-cadastrar {
  background: #0b3067;
  color: #fff;
  font-weight: 600;
  padding: 10px 24px;
  border-radius: 10px;
  border: none;
  cursor: pointer;
  transition: 0.2s;
}
.btn-cadastrar:hover {
  background: #0c2255;
}

/* Estilos para a lista de proprietários */
.proprietarios-list {
  padding-left: 14px;
  margin: 6px 0;
  list-style: none;
}
.proprietario-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
  padding: 8px 10px;
  background: #f7fafc;
  border: 1px solid #e6eef8;
  border-radius: 8px;
}
.proprietario-info { display:flex; gap:8px; align-items:center; }
.proprietario-nome { font-weight:600; color:#11314b }
.proprietario-prof { color:#6b7a8a; font-size:12px }
.btn-trash {
  background: transparent;
  border: none;
  color: #6b7a8a;
  cursor: pointer;
  padding: 6px;
  border-radius: 6px;
  transition: all 0.15s ease;
}
.btn-trash:hover { color: #d43f3a; background: rgba(212,63,58,0.06); transform: translateY(-1px); }
.btn-trash svg { display:block }

.proprietario-funcoes { display:flex; gap:6px; margin-right:8px; }
.prop-func-btn {
  padding: 6px 8px;
  font-size: 12px;
  border-radius: 8px;
  border: 1px solid #d6e0f5;
  background: #fff;
  cursor: pointer;
  color: #27425a;
}
.prop-func-btn.ativo {
  background: linear-gradient(90deg,#0b3067,#0c0b47);
  color: #fff;
  border-color: transparent;
}
</style>
