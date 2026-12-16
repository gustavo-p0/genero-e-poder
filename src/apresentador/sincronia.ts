import midias from '../../conteudo/midias.json'
import type {EstadoMidia} from '../midia/tipos'

export interface MidiaSincronizada {
  id: number
  tipo: string
  estado: EstadoMidia
}

export interface EstadoProjecao {
  id: number
  sessao: string
  revisao: number
  midia: MidiaSincronizada
}

export interface ComandoRemoto {
  acao: string
  id?: number
}

type Mensagem =
  | ({tipo: 'estado'} & EstadoProjecao)
  | {tipo: 'comando'; sessao: string; comandoId: string; acao: string; id?: number}
  | {tipo: 'pedido'}

const CANAL = 'genero-poder'

const novoId = () => {
  const c = globalThis.crypto as Crypto & {randomUUID?: () => string}
  return c.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export interface OpcoesSincronia {
  papel: 'projecao' | 'apresentador'
  /** Projeção: estado atual do palco (ID absoluto e estado da mídia; nunca notas). */
  obterEstado?: () => {id: number; estado: EstadoMidia}
  /** Projeção: executar comando vindo do apresentador. */
  aoComando?: (comando: ComandoRemoto) => void
  /** Apresentador: novo estado publicado pela projeção. */
  aoEstado?: (estado: EstadoProjecao) => void
}

export type SincroniaProjecao = {
  papel: 'projecao'
  sessao: string
  publicar: () => void
  fechar: () => void
}

export type SincroniaApresentador = {
  papel: 'apresentador'
  enviar: (comando: ComandoRemoto) => void
  pedir: () => void
  ultimo: () => EstadoProjecao | null
  fechar: () => void
}

/**
 * A projeção é a autoridade da posição. Ela publica o ID absoluto e o estado da
 * mídia (nunca notas) e ignora comandos repetidos pelo mesmo `comandoId`,
 * mesmo que o apresentador reenvie após recarregar.
 */
export function criarSincronia(opcoes: OpcoesSincronia & {papel: 'projecao'}): SincroniaProjecao
export function criarSincronia(opcoes: OpcoesSincronia & {papel: 'apresentador'}): SincroniaApresentador
export function criarSincronia(opcoes: OpcoesSincronia): SincroniaProjecao | SincroniaApresentador {
  if (typeof BroadcastChannel === 'undefined') {
    const sessao = novoId()
    if (opcoes.papel === 'projecao') return {papel: 'projecao', sessao, publicar: () => {}, fechar: () => {}}
    return {papel: 'apresentador', enviar: () => {}, pedir: () => {}, ultimo: () => null, fechar: () => {}}
  }
  const canal = new BroadcastChannel(CANAL)

  if (opcoes.papel === 'projecao') {
    const sessao = novoId()
    let revisao = 0
    const vistos = new Set<string>()
    const postarEstado = () => {
      const atual = opcoes.obterEstado?.()
      if (!atual) return
      const m = midias.find(x => x.id === atual.id)
      const msg: Mensagem = {
        tipo: 'estado',
        sessao,
        revisao: ++revisao,
        id: atual.id,
        midia: {id: atual.id, tipo: m?.tipo ?? 'nenhuma', estado: atual.estado},
      }
      canal.postMessage(msg)
    }
    canal.addEventListener('message', ev => {
      const m = ev.data as Mensagem | null
      if (!m || typeof m !== 'object') return
      if (m.tipo === 'pedido') {
        postarEstado()
        return
      }
      if (m.tipo !== 'comando') return
      const cid = String(m.comandoId ?? '')
      if (cid) {
        if (vistos.has(cid)) {
          postarEstado()
          return
        }
        vistos.add(cid)
        if (vistos.size > 120) {
          const primeiro = vistos.values().next()
          if (!primeiro.done) vistos.delete(primeiro.value)
        }
      }
      if (m.acao === 'ir') {
        const n = Number(m.id)
        if (Number.isInteger(n) && n >= 1 && n <= 153) opcoes.aoComando?.({acao: 'ir', id: n})
      } else if (m.acao) {
        opcoes.aoComando?.({acao: m.acao, ...(m.id === undefined ? {} : {id: Number(m.id)})})
      }
      postarEstado()
    })
    const timer = window.setInterval(postarEstado, 3000)
    return {
      papel: 'projecao',
      sessao,
      publicar: postarEstado,
      fechar: () => {
        window.clearInterval(timer)
        canal.close()
      },
    }
  }

  const cliente = novoId().slice(0, 8)
  let sequencia = 0
  let ultimo: EstadoProjecao | null = null
  canal.addEventListener('message', ev => {
    const m = ev.data as Mensagem | null
    if (!m || typeof m !== 'object' || m.tipo !== 'estado') return
    ultimo = {id: m.id, sessao: m.sessao, revisao: m.revisao, midia: m.midia}
    opcoes.aoEstado?.(ultimo)
  })
  const pedir = () => {
    try {
      canal.postMessage({tipo: 'pedido'} satisfies Mensagem)
    } catch {
      /* canal fechado */
    }
  }
  const enviar = (comando: ComandoRemoto) => {
    const msg: Mensagem = {
      tipo: 'comando',
      sessao: ultimo?.sessao ?? '',
      comandoId: `${cliente}:${++sequencia}`,
      acao: comando.acao,
      ...(comando.id === undefined ? {} : {id: comando.id}),
    }
    try {
      canal.postMessage(msg)
    } catch {
      /* canal fechado */
    }
  }
  window.addEventListener('focus', pedir)
  window.addEventListener('pageshow', pedir)
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) pedir()
  })
  pedir()
  return {
    papel: 'apresentador',
    enviar,
    pedir,
    ultimo: () => ultimo,
    fechar: () => {
      window.removeEventListener('focus', pedir)
      window.removeEventListener('pageshow', pedir)
      canal.close()
    },
  }
}
