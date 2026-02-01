<template>
  <transition name="modal-fade">
    <div class="modal-overlay" v-if="visible" @click.self="fechar">
      <div class="modal-card" role="dialog" aria-modal="true">
        <header class="modal-header">
          <h3>{{ isEdit ? 'Editar Participação' : 'Cadastrar Nova Participação' }}</h3>
          <button class="close-btn" @click="fechar" aria-label="Fechar">✕</button>
        </header>

        <form @submit.prevent="emitSave" class="modal-form">
          <div class="grid">
            <div class="input-group">
              <label for="orgao">Órgão *</label>
              <input id="orgao" v-model="local.orgao" required />
            </div>

            <div class="input-group">
              <label for="estado">Estado *</label>
              <select id="estado" v-model="local.estado" required>
                <option value="">Selecione o Estado</option>
                <option v-for="s in estados" :key="s" :value="s">{{ s }}</option>
              </select>
            </div>

            <div class="input-group">
              <label for="numeroProcesso">Nº Processo *</label>
              <input id="numeroProcesso" v-model="local.numeroProcesso" required />
            </div>

            <div class="input-group">
              <label for="valorReferencia">Valor de Referência (R$) *</label>
              <input
                id="valorReferencia"
                inputmode="numeric"
                v-model="valorReferenciaRaw"
                @input="onValorReferenciaInput"
                placeholder="Ex: 20000 (digite apenas números)"
                required
              />
              <small class="hint">Digite apenas números (ex: 20000 → R$ 20.000,00)</small>
            </div>

            <div class="input-group full">
              <label for="objeto">Objeto *</label>
              <textarea id="objeto" rows="3" v-model="local.objeto" required></textarea>
            </div>

            <div class="input-group full">
              <label for="resumoObjeto">Resumo (opcional)</label>
              <input id="resumoObjeto" v-model="local.resumoObjeto" />
            </div>

            <div class="input-group full licitantes-block">
              <label>Licitantes e Propostas *</label>
              <div
                class="licitante-row"
                v-for="(l, idx) in local.licitantes"
                :key="l._uid || idx"
              >
                <select v-model="l.nome" @change="onSelectLicitante(idx)">
                  <option value="">Selecione o licitante</option>
                  <option v-for="nome in licitantesUnicos" :key="nome" :value="nome">{{ nome }}</option>
                  <option value="__outro__">Outro licitante...</option>
                </select>

                <input
                  v-if="l.nome === '__outro__'"
                  type="text"
                  v-model="l.novoNome"
                  placeholder="Digite o nome do licitante"
                  @blur="applyNovoNome(idx)"
                />

                <input
                  type="text"
                  inputmode="numeric"
                  v-model="l.valorRaw"
                  placeholder="Valor da proposta"
                  @input="onLicitanteValorInput(idx)"
                />

                <button type="button" class="btn-remove" @click="removerLicitante(idx)" v-if="local.licitantes.length > 1">🗑️</button>
              </div>

              <button type="button" class="btn-add" @click="adicionarLicitante">Adicionar Licitante</button>
            </div>
          </div>

          <footer class="modal-footer">
            <button type="button" class="btn cancel" @click="fechar">Cancelar</button>
            <button type="submit" class="btn primary" :disabled="!formIsValid">{{ isEdit ? 'Salvar Alterações' : 'Cadastrar' }}</button>
          </footer>
        </form>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { reactive, toRefs, watch, computed } from 'vue'

/**
 * Props:
 * - visible: boolean (controla exibição)
 * - initial: objeto opcional para edição
 * - licitantesUnicos: array de nomes existentes (para select)
 *
 * Emits:
 * - save (processo) -> envia objeto completo para o pai
 * - close
 */
const props = defineProps({
  visible: { type: Boolean, default: false },
  initial: { type: Object, default: null },
  licitantesUnicos: { type: Array, default: () => [] }
})
const emit = defineEmits(['save', 'close'])

const estados = [
  'AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG',
  'PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'
]

const defaultProcesso = () => ({
  orgao: '',
  estado: '',
  numeroProcesso: '',
  objeto: '',
  resumoObjeto: '',
  valorReferencia: 0, // number
  licitantes: [
    { nome: '', novoNome: '', valor: 0, valorRaw: '' }
  ]
})

const local = reactive(props.initial ? normalizeIncoming(props.initial) : defaultProcesso())

/* Keep raw inputs for numeric fields so user types digits and we parse to number */
let valorReferenciaRaw = local.valorReferencia ? String(Math.round(local.valorReferencia)) : ''

watch(() => props.initial, (v) => {
  if (v) {
    Object.assign(local, normalizeIncoming(v))
    valorReferenciaRaw = local.valorReferencia ? String(Math.round(local.valorReferencia)) : ''
  } else {
    Object.assign(local, defaultProcesso())
    valorReferenciaRaw = ''
  }
})

watch(() => props.visible, (v) => {
  if (!v) {
    // Limpar campos temporários quando a modal fechar.
    // Isso garante que ao reabrir o formulário para um novo cadastro ele esteja vazio.
    Object.assign(local, defaultProcesso())
    valorReferenciaRaw = ''
  }
})

function normalizeIncoming(p) {
  // ensure shape: licitantes with valorRaw
  const clone = {
    orgao: p.orgao || '',
    estado: p.estado || '',
    numeroProcesso: p.numeroProcesso || p.numero_processo || '',
    objeto: p.objeto || '',
    resumoObjeto: p.resumoObjeto || p.resumo_objeto || '',
    valorReferencia: Number(p.valorReferencia ?? p.valor_referencia ?? 0),
    licitantes: (p.licitantes || (p.licitante ? [{ nome: p.licitante, valor: Number(p.valorProposta ?? p.valor_proposta ?? 0) }] : [])).map(l => ({
      nome: l.nome || '',
      novoNome: '',
      valor: Number(l.valorProposta ?? l.valor ?? 0),
      valorRaw: String(Math.round(Number(l.valorProposta ?? l.valor ?? 0))) || ''
    }))
  }
  if (clone.licitantes.length === 0) clone.licitantes = [{ nome: '', novoNome: '', valor: 0, valorRaw: '' }]
  return clone
}

const isEdit = computed(() => !!props.initial)

/* Licitantes unicos para select */
const licitantesUnicos = computed(() => {
  // combine parent's list with current ones (avoids dupes)
  const fromProps = props.licitantesUnicos || []
  const fromLocal = local.licitantes.map(l => (l.nome === '__outro__' ? (l.novoNome || '') : l.nome)).filter(Boolean)
  return Array.from(new Set([...fromProps, ...fromLocal])).filter(Boolean)
})

/* Form helpers */
function adicionarLicitante() {
  local.licitantes.push({ nome: '', novoNome: '', valor: 0, valorRaw: '' })
}

function removerLicitante(idx) {
  if (local.licitantes.length === 1) return
  local.licitantes.splice(idx, 1)
}

function onSelectLicitante(idx) {
  const l = local.licitantes[idx]
  if (l.nome !== '__outro__') {
    l.novoNome = ''
  } else {
    // leave novoNome empty so user can type
    l.novoNome = ''
  }
}

function applyNovoNome(idx) {
  const l = local.licitantes[idx]
  if (l.nome === '__outro__' && l.novoNome && l.novoNome.trim()) {
    l.nome = l.novoNome.trim()
    l.novoNome = ''
  }
}

/* Numeric input parsing */
function onValorReferenciaInput(e) {
  const v = String(e.target.value || '').replace(/\D/g, '')
  valorReferenciaRaw = v
  local.valorReferencia = v ? Number(v) : 0
}

function onLicitanteValorInput(idx) {
  const v = String(local.licitantes[idx].valorRaw || '').replace(/\D/g, '')
  local.licitantes[idx].valorRaw = v
  local.licitantes[idx].valor = v ? Number(v) : 0
}

/* Validation */
const formIsValid = computed(() => {
  if (!local.orgao || !local.estado || !local.numeroProcesso || !local.objeto) return false
  if (!local.valorReferencia || Number(local.valorReferencia) <= 0) return false
  if (!local.licitantes || local.licitantes.length === 0) return false
  for (const l of local.licitantes) {
    const nome = (l.nome === '__outro__' ? (l.novoNome || '') : l.nome) || ''
    if (!nome.trim()) return false
    if (!l.valor || Number(l.valor) <= 0) return false
  }
  return true
})

/* Emit save payload (normalize) */
function emitSave() {
  if (!formIsValid.value) return
  const payload = {
    orgao: local.orgao.trim(),
    estado: local.estado,
    numeroProcesso: local.numeroProcesso.trim(),
    objeto: local.objeto.trim(),
    resumoObjeto: local.resumoObjeto ? local.resumoObjeto.trim() : '',
    valorReferencia: Number(local.valorReferencia) || 0,
    licitantes: local.licitantes.map(l => ({
      nome: l.nome === '__outro__' ? (l.novoNome || '').trim() : (l.nome || '').trim(),
      valorProposta: Number(l.valor) || 0
    }))
  }
  emit('save', payload)
}

/* Close modal */
function fechar() {
  emit('close')
}
</script>

<style scoped>
/* Modal + form styles — refinados para melhor legibilidade e responsividade */
.modal-fade-enter-active, .modal-fade-leave-active { transition: opacity .18s ease; }
.modal-fade-enter-from, .modal-fade-leave-to { opacity: 0; }

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(6,20,40,0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 24px;
  -webkit-backdrop-filter: blur(4px);
  backdrop-filter: blur(4px);
}

.modal-card {
  width: 100%;
  max-width: 880px;
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 12px 40px rgba(12,28,60,0.28);
  overflow: hidden;
  max-height: calc(100vh - 64px);
  display: flex;
  flex-direction: column;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 18px 22px;
  border-bottom: 1px solid rgba(15,30,50,0.06);
  background: linear-gradient(90deg,#f8fbff, #ffffff);
}

.modal-header h3 { margin: 0; color: #0f3a67; font-size: 1.125rem; font-weight: 800; }
.close-btn {
  width: 36px; height: 36px; border-radius: 50%;
  border: none; background: transparent; font-size: 16px; cursor: pointer; color: #1d3e63;
  display: inline-flex; align-items: center; justify-content: center;
}

.modal-form {
  padding: 18px 22px;
  overflow: auto;
  flex: 1 1 auto;
}
.grid { grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px; }

@media (max-width: 720px) {
  .modal-card { max-width: 100%; border-radius: 10px; }
  .modal-form { padding: 12px; }
  .modal-header { padding: 12px; }
  .grid { gap: 10px; }
}

.input-group { display: flex; flex-direction: column; gap: 6px; }
.input-group.full { grid-column: 1 / -1; }

.input-group label { font-size: 12px; font-weight: 700; color: #185eaa; text-transform: uppercase; letter-spacing: .4px; padding: 8px;}
.input-group input,
.input-group select,
.input-group textarea {
  padding: 10px 12px; border-radius: 8px; border: 1px solid #e6eef8; font-size: 14px;
  background: #fbfdff; color: #0f2130; transition: box-shadow .12s, border-color .12s;
}
.input-group input:focus,
.input-group select:focus,
.input-group textarea:focus {
  outline: none; box-shadow: 0 6px 18px rgba(11,58,103,0.08); border-color: #94c0ff;
}
.input-group textarea { min-height: 84px; resize: vertical; }

.hint { font-size: 12px; color: #607d8b; }

.licitantes-block .licitante-row {
  display: flex; gap: 10px; align-items: center; margin-bottom: 8px; flex-wrap: wrap;
}
.licitantes-block select, .licitantes-block input { flex: 1 1 200px; min-width: 0; }
.btn-remove { border: none; background: transparent; cursor: pointer; font-size: 18px; color: #bf1e2e; }

.btn-add {
  display: inline-flex; align-items: center; gap: 8px; margin-top: 8px; border-radius: 10px; border: none; cursor: pointer;
  background: linear-gradient(135deg, #0b3067, #0c0b47); color: white; width:80px ; padding: 8px 10px;
}

.modal-footer { display: flex; justify-content: flex-end; gap: 10px; padding: 14px 22px; border-top: 1px solid rgba(15,30,50,0.04); }
.btn { padding: 10px 14px; border-radius: 10px; border: none; cursor: pointer; font-weight: 700; }
.btn.primary { background: linear-gradient(135deg,#0b67b7,#0b845e); color: white; box-shadow: 0 8px 18px rgba(11,58,103,0.08); }
.btn.primary:disabled { opacity: 0.6; cursor: not-allowed; box-shadow: none; }
.btn.cancel { background: #f3f6fb; color: #12374f; }

/* Smaller adjustments */
.process-note { font-size: 12px; color: #6b7b8a; }

/* Make add/remove buttons friendlier on mobile */
@media (max-width: 520px) {
  .licitantes-block .licitante-row { gap: 8px; }
  .btn-add { width: 100%; justify-content: center; }
  .modal-footer { padding: 12px; }
}
</style>
