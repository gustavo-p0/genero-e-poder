import midias from '../../conteudo/midias.json'
import {criarVideo} from './local'
import type {EstadoMidia} from './tipos'
import {criarYoutube, observarRepeticao} from './youtube'

export interface MidiaRegistro {
  id: number
  tipo: string
  titulo: string
  fonte: string
  url?: string
  videoId?: string
  arquivo?: string
  arquivoWebm?: string
  vtt?: string
  segundos?: number | null
  idioma?: string
  legenda?: string
  direitos?: string
  proporcao?: string
  internet?: boolean
  player?: string
  estado?: string
  cartaz?: string
  sintese?: string
}

export const inventario = midias as MidiaRegistro[]

export type OrigemMidia = 'imagem local' | 'síntese local' | 'vídeo local' | 'YouTube oficial'

export interface Classificacao {
  origem: OrigemMidia
  dependenciaRede: boolean
  contingencia: boolean
  observacoes: string[]
}

export function classificar(m: MidiaRegistro): Classificacao {
  if (m.tipo === 'imagem') {
    return {
      origem: 'imagem local',
      dependenciaRede: false,
      contingencia: false,
      observacoes: [`imagem de arquivo local (${m.arquivo ?? 'arquivo'})`, `crédito: ${m.direitos ?? 'ver créditos'}`, 'sem rede; exige apenas leitura visual'],
    }
  }
  if (m.tipo === 'sintese') {
    return {
      origem: 'síntese local',
      dependenciaRede: false,
      contingencia: true,
      observacoes: [
        'original Globoplay recusado para incorporação (X-Frame-Options: SAMEORIGIN)',
        'síntese local em cartaz + texto; disponível sem rede e não conta como reprodução do original',
      ],
    }
  }
  if (m.tipo === 'video') {
    return {
      origem: 'vídeo local',
      dependenciaRede: false,
      contingencia: true,
      observacoes: [
        `duração declarada: ${m.segundos ?? '?'} s; arquivos MP4/WebM locais`,
        m.vtt ? 'legendas VTT em português' : 'sem arquivo de legendas separado',
        'sem anúncios; som e legibilidade das legendas exigem observação humana',
      ],
    }
  }
  if (m.tipo === 'youtube') {
    return {
      origem: 'YouTube oficial',
      dependenciaRede: true,
      contingencia: true,
      observacoes: [
        `idioma: ${m.idioma ?? '?'} · ${m.legenda ?? 'legendas não declaradas'}`,
        'depende de internet e do domínio youtube.com; incorporação oficial via IFrame Player API',
        'autoplay, anúncios, região, som e legendas exigem observação no teste manual',
      ],
    }
  }
  return {origem: 'imagem local', dependenciaRede: false, contingencia: false, observacoes: ['tipo não previsto no manifesto']}
}

export type EstadoChecagem = 'aguardando' | 'testando' | 'reproduzindo' | 'validado' | 'observacao-humana' | 'falhou'

const rotuloEstado: Record<EstadoChecagem, string> = {
  aguardando: 'Aguardando',
  testando: 'Testando…',
  reproduzindo: 'Reproduzindo',
  validado: 'Reprodução observada',
  'observacao-humana': 'Observação humana',
  falhou: 'Falhou / contingência',
}

function recursosExternos() {
  const origem = location.origin
  const mapa = new Map<string, number>()
  for (const r of performance.getEntriesByType('resource') as PerformanceResourceTiming[]) {
    try {
      const h = new URL(r.name).host
      if (new URL(r.name).origin !== origem) mapa.set(h, (mapa.get(h) ?? 0) + 1)
    } catch {
      /* entrada inválida */
    }
  }
  return mapa
}

function externasDesde(antes: Map<string, number>) {
  const depois = recursosExternos()
  const saida: string[] = []
  for (const [host, n] of depois) {
    const dif = n - (antes.get(host) ?? 0)
    if (dif > 0) saida.push(`${host} (${dif})`)
  }
  return saida.length ? saida.join(', ') : 'nenhuma'
}

function iniciar() {
  const raiz = document.getElementById('checagem')
  if (!raiz) return
  const lista = document.getElementById('lista') as HTMLElement
  const palco = document.getElementById('palco-teste-midia') as HTMLElement
  const relatorio = document.getElementById('relatorio') as HTMLElement
  const atual = document.getElementById('teste-atual') as HTMLElement
  const origemInfo = document.getElementById('origem-info') as HTMLElement
  const linhas = new Map<number, HTMLElement>()
  let pararAtivo: (() => void) | null = null
  let seq = 0

  const log = (linha: string) => {
    relatorio.textContent += `${linha}\n`
  }

  const marcar = (id: number, estado: EstadoChecagem, texto: string) => {
    const linha = linhas.get(id)
    if (!linha) return
    const chip = linha.querySelector<HTMLElement>('.chip') as HTMLElement
    chip.textContent = rotuloEstado[estado]
    chip.dataset.estado = estado
    const det = linha.querySelector<HTMLElement>('.detalhe') as HTMLElement
    det.textContent = texto
  }

  const parar = () => {
    pararAtivo?.()
    pararAtivo = null
    palco.replaceChildren()
  }

  async function testar(m: MidiaRegistro) {
    parar()
    const meu = ++seq
    const antes = recursosExternos()
    const cls = classificar(m)
    atual.textContent = `· tela ${m.id} — ${m.titulo} (${cls.origem})`
    relatorio.textContent = ''
    log(`# ${m.id} · ${m.titulo} · ${cls.origem} · ${m.fonte}`)
    for (const obs of cls.observacoes) log(`· ${obs}`)
    log(`dependência de rede: ${cls.dependenciaRede ? 'sim' : 'não'} · contingência disponível: ${cls.contingencia ? 'sim' : 'não'}`)
    marcar(m.id, 'testando', 'Teste em andamento…')

    if (m.tipo === 'imagem' || m.tipo === 'sintese') {
      const img = new Image()
      const src = m.arquivo ?? m.cartaz ?? ''
      const ok = await new Promise<boolean>(resolve => {
        const t = window.setTimeout(() => resolve(false), 8000)
        img.onload = () => {
          window.clearTimeout(t)
          resolve(true)
        }
        img.onerror = () => {
          window.clearTimeout(t)
          resolve(false)
        }
        img.src = src
      })
      if (meu !== seq) return
      img.alt = m.titulo
      img.style.maxWidth = '100%'
      img.style.maxHeight = '46vh'
      img.style.borderRadius = '8px'
      palco.append(img)
      log(`imagem ${src}: ${ok ? `carregada (${img.naturalWidth}×${img.naturalHeight})` : 'falhou ao carregar'}`)
      log(`requisições externas neste teste: ${externasDesde(antes)}`)
      if (ok) {
        marcar(
          m.id,
          'validado',
          m.tipo === 'sintese'
            ? 'Síntese local disponível; original bloqueado, não conta como reprodução.'
            : 'Imagem local carregada; conferir crédito e adequação visual.',
        )
      } else marcar(m.id, 'falhou', 'Arquivo local ausente ou inválido.')
      return
    }

    if (m.tipo === 'video') {
      const alvo = document.createElement('div')
      alvo.className = 'player-teste'
      palco.append(alvo)
      let viuTocando = false
      let viuFim = false
      let video: HTMLVideoElement | null = null
      const aoEstado = (e: EstadoMidia) => {
        if (meu !== seq) return
        log(`evento do player: ${e}`)
        if (e === 'tocando' && !viuTocando) {
          viuTocando = true
          marcar(m.id, 'reproduzindo', 'Reprodução iniciada; aguardando o fim para confirmar o arquivo inteiro.')
        }
        if (e === 'fim') {
          viuFim = true
          marcar(m.id, 'validado', 'Arquivo local reproduzido do início ao fim.')
        }
        if (e === 'erro') marcar(m.id, 'falhou', 'Erro no arquivo de vídeo local; use a síntese/cartaz.')
      }
      try {
        video = criarVideo(alvo, {mp4: m.arquivo ?? '', webm: m.arquivoWebm, vtt: m.vtt, titulo: m.titulo}, aoEstado)
      } catch {
        marcar(m.id, 'falhou', 'Não foi possível criar o player local.')
        return
      }
      const v = video
      v.addEventListener('loadedmetadata', () => {
        if (meu !== seq) return
        log(`metadados: duração ${Number.isFinite(v.duration) ? v.duration.toFixed(2) : '?'} s · ${v.videoWidth}×${v.videoHeight} · som ${v.muted ? 'mudo' : 'ligado'} · controles ${v.controls ? 'sim' : 'não'}`)
        if (v.duration > 300) {
          log('ATENÇÃO: acima de 300 s.')
          marcar(m.id, 'falhou', 'Duração acima de 300 s.')
        }
        if (m.vtt) {
          fetch(m.vtt)
            .then(r => r.text())
            .then(t => {
              if (meu !== seq) return
              const blocos = t.split(/\n\s*\n/).filter(b => b.includes('-->')).length
              log(`legendas ${m.vtt}: ${t.startsWith('WEBVTT') ? 'VTT válido' : 'formato inesperado'} · ${blocos} blocos`)
            })
            .catch(() => log(`legendas ${m.vtt}: falhou ao carregar`))
        }
        log(`requisições externas neste teste: ${externasDesde(antes)}`)
      })
      pararAtivo = () => {
        v.pause()
        v.removeAttribute('src')
        for (const s of v.querySelectorAll('source')) s.remove()
        v.load()
      }
      if (viuFim) marcar(m.id, 'validado', 'Arquivo local reproduzido do início ao fim.')
      return
    }

    if (m.tipo === 'youtube') {
      const alvo = document.createElement('div')
      alvo.className = 'player-teste'
      palco.append(alvo)
      let viuTocando = false
      let player: YT.Player | null = null
      const aoEstado = (e: EstadoMidia) => {
        if (meu !== seq) return
        log(`evento do player: ${e}`)
        if (e === 'tocando') {
          viuTocando = true
          marcar(m.id, 'reproduzindo', 'Player oficial respondeu; assistir até o fim e conferir som, legendas e anúncios.')
        }
        if (e === 'fim') marcar(m.id, 'validado', 'Fim observado no player oficial; conferir som/legendas/anúncios no ensaio.')
        if (e === 'erro') marcar(m.id, 'falhou', 'Player oficial recusou o vídeo (indisponível, bloqueado ou sem rede).')
      }
      const limite = window.setTimeout(() => {
        if (meu !== seq || viuTocando) return
        marcar(m.id, 'observacao-humana', 'Player carregado, mas a reprodução não foi observada automaticamente: clique em Reproduzir no player.')
        log('sem evento "tocando" em 8 s: autoplay bloqueado, anúncio ou carregamento lento. Clique no player e observe som, legendas e anúncios.')
      }, 8000)
      try {
        player = await criarYoutube(alvo, m.videoId ?? '', aoEstado)
        if (meu !== seq) {
          player.destroy()
          return
        }
        log('player oficial do YouTube pronto (iframe youtube.com).')
        log(`requisições externas neste teste: ${externasDesde(antes)}`)
        player.playVideo()
        const repeticao = m.proporcao === '9:16' ? observarRepeticao(player, () => aoEstado('fim')) : null
        pararAtivo = () => {
          repeticao?.parar()
          window.clearTimeout(limite)
          try {
            player?.pauseVideo()
            player?.destroy()
          } catch {
            /* já removido */
          }
        }
      } catch {
        window.clearTimeout(limite)
        if (meu !== seq) return
        log(`requisições externas neste teste: ${externasDesde(antes)}`)
        marcar(m.id, 'falhou', 'Player oficial indisponível agora (sem internet, bloqueio ou erro). A síntese local continua disponível.')
      }
    }
  }

  const fetchCabecalhos = async () => {
    try {
      const r = await fetch(`${location.origin}/`, {method: 'HEAD'})
      const xfo = r.headers.get('x-frame-options') ?? 'ausente'
      const csp = r.headers.get('content-security-policy') ?? 'ausente'
      const nosniff = r.headers.get('x-content-type-options') ?? 'ausente'
      origemInfo.textContent = `Servidor da sala (${location.origin}): X-Frame-Options: ${xfo} · X-Content-Type-Options: ${nosniff} · CSP: ${csp} · estado HTTP ${r.status}. Cabeçalhos de domínios externos (Globoplay, YouTube) não são legíveis pelo navegador por CORS; registre-os por inspeção HTTP separada.`
    } catch {
      origemInfo.textContent = 'Não foi possível ler os cabeçalhos do servidor local.'
    }
  }
  void fetchCabecalhos()

  for (const m of inventario) {
    const cls = classificar(m)
    const linha = document.createElement('article')
    linha.className = 'linha'
    linha.innerHTML = `<header>
        <span class="midia-id">${String(m.id).padStart(3, '0')}</span>
        <h3>${m.titulo}</h3>
        <span class="chip" data-estado="aguardando">${rotuloEstado.aguardando}</span>
      </header>
      <p class="midia-fonte">${m.fonte} · ${cls.origem} · ${m.segundos ? `${m.segundos} s` : 'sem duração'} · ${cls.dependenciaRede ? 'depende de internet' : 'funciona sem rede'}</p>
      <p class="detalhe">${cls.observacoes[0]}.</p>
      <button type="button" class="testar" data-id="${m.id}">Testar esta fonte</button>`
    linha.querySelector('button')?.addEventListener('click', () => void testar(m))
    linhas.set(m.id, linha)
    lista.append(linha)
  }
  lista.addEventListener('click', ev => {
    const b = (ev.target as HTMLElement).closest('[data-parar]')
    if (b) {
      seq++
      parar()
      atual.textContent = ''
      relatorio.textContent = ''
      log('Teste interrompido.')
    }
  })
  const pararBtn = document.getElementById('parar-teste')
  pararBtn?.addEventListener('click', () => {
    seq++
    parar()
    atual.textContent = ''
    relatorio.textContent = ''
    log('Teste interrompido.')
  })
}

if (typeof document !== 'undefined') iniciar()
