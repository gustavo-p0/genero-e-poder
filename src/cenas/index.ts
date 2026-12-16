import {acervo} from '../conteudo/compilar'
import {esc} from './comum'
import {cena as horas} from './horas'
import {cena as mundo} from './mundo'
import {cena as plenario} from './plenario'
import type {Entrada} from './tipos'

// Um corte troca a fotografia; sobre a mesma foto, aproximações preservam o ponto de vista.
type Plano = [foto: number, composicao?: string, escala?: number, legenda?: string]
const sequencias: Plano[][] = [
  [ // 01–08 · as mãos e a fita
    [37,'capa recorte',1,'PUC Minas  /  Antropologia e Ética'],[45,'baixo'],[42],[15,'recorte'],[15,'recorte frio',1.16],
    [43,'baixo'],[16,'direita'],[17,'centro'],
  ],
  [ // 09–19 · do gesto ao conceito
    [43],[41,'baixo'],[41,'direita',1.24],[40,'recorte'],[16,'baixo'],[16,'direita',1.15],
    [23,'baixo'],[23,'direita',1.2],[35,'papel',1,'Ensaio  /  1949'],[40,'recorte',1.06,'O segundo sexo  /  Paráfrase'],[20,'centro'],
  ],
  [ // 20–30 · quem entra na assembleia?
    [13,'baixo capitulo'],[13,'direita',1.19],[22],[30,'centro'],[35,'papel',1,'Revolução Francesa'],
    [13,'baixo',1.06,'Ideais da Revolução'],[13,'direita',1.34],[35,'papel',1,'França  /  1748–1793'],
    [35,'papel',1,'França  /  1791'],[13,'baixo rubro',1.3,'Paris  /  1793'],[30,'direita',1.2],
  ],
  [ // 31–39 · o lugar de cada um
    [40,'recorte',1.16,'Costa et al.  /  17º REDOR, 2012'],[47,'recorte',1,'Gênero e história  /  1995'],
    [38,'baixo'],[38,'baixo',1.18],[34,'recorte'],[30,'direita'],[30,'baixo',1.16],[34,'recorte',1.25],[14,'centro'],
  ],
  [ // 40–48 · campanha pelo voto
    [31,'baixo capitulo'],[33,'direita'],[31,'baixo',1.14],[35,'papel',1,'Reino Unido  /  Petições'],
    [35,'papel',1,'Reino Unido  /  Ação direta'],[35,'papel',1,'Impressos de campanha'],[31,'',1,'Cinema  /  Dramatização'],
    [14,'baixo',1,'Emmeline Pankhurst  /  Nova York, 1913'],[30,'centro'],
  ],
  [ // 49–60 · arquivo brasileiro
    [32,'baixo'],[35,'papel',1,'1910'],[35,'papel',1,'1922'],[33,'baixo',1,'1927'],
    [33,'direita',1.18,'1932'],[35,'papel',1,'1933'],[35,'papel',1,'1934'],[32],
    [33,'baixo'],[32,'direita'],[12,'baixo'],[12,'centro',1.12],
  ],
  [ // 61–70 · das cadeiras à contagem
    [32,'baixo capitulo'],[32,'direita',1.16],[12,'baixo'],[12,'dados'],[12,'dados'],[12,'dados'],
    [12,'dados'],[12,'dados'],[12,'dados'],[30,'baixo'],
  ],
  [ // 71–76 · recorte mundial
    [36,'baixo'],[36,'',1.06],[36,'dados',1.12],[36,'dados',1.12],[36,'dados',1.12],[34,'recorte'],
  ],
  [ // 77–89 · da cidade à escola vazia
    [19,'baixo panorama'],[19,'baixo panorama',1.18],[19,'direita',1.32],[21,'baixo'],[21,'escuro',1.17],
    [21,'escuro',1.3],[20,'baixo'],[20,'direita',1.22],[21],[34,'recorte'],[21,'escuro',1.12,'Afeganistão  /  2021–2026'],
    [21,'escuro',1.24,'UNICEF  /  Estimativa acumulada'],[21,'centro'],
  ],
  [ // 90–102 · o que muda em Poá
    [21,'baixo',1,'Poá  /  São Paulo'],[21],[18,'baixo'],[18,'baixo luz',1.1],
    [19,'direita'],[20,'baixo'],[20,'direita',1.15],[19,'baixo'],[19,'baixo',1.12],[19,'centro',1.16],
    [18,'baixo'],[18,'direita',1.08],[44,'centro'],
  ],
  [ // 103–112 · conflito na agenda
    [44,'baixo capitulo'],[44,'',1.18,'Um exemplo  /  19h'],[44,'direita',1.08],[28,'baixo'],[30,'direita'],
    [44,'baixo',1.16],[44,'',1,'Duas matrículas  /  19h'],[23,'baixo'],[22,'direita'],[22,'',1.08],
  ],
  [ // 113–118 · o tempo do cuidado
    [22,'dados'],[22,'dados'],[22,'dados'],[25,'recorte',1,'9h36 por semana'],
    [44,'baixo',1,'9h36 por semana'],[25,'recorte',1.15,'9h36 por semana'],
  ],
  [ // 119–127 · trabalho
    [28,'baixo',1,'Cadernos de Pesquisa  /  2007'],[28,'direita',1.13],[24,'baixo'],[24,'direita',1.2],
    [46,'recorte'],[39,'baixo'],[24,'direita'],[28,'baixo',1.14],[28,'centro'],
  ],
  [ // 128–136 · dentro e fora da moldura
    [39,'vertical',1.36,'Vida doméstica nas redes'],[39,'vertical',1],[39],[39],[39,'baixo'],[39,'direita',1.18],
    [40,'recorte'],[44,'baixo'],[39,'centro'],
  ],
  [ // 137–148 · as frases que ficam
    [26,'recorte'],[26,'recorte frase',1.1],[26,'recorte frase',1.18],[26,'recorte frase',1.26],
    [29,'recorte'],[43,'baixo'],[40,'recorte',1,'Costa et al.  /  2012'],[23,'direita'],[27,'baixo'],[30,'direita'],
    [29,'recorte'],[42,'centro resposta'],
  ],
  [ // 149–152 · mesmo enquadramento, outra leitura
    [37,'capa recorte'],[37,'recorte',1.1],[37,'recorte',1.17],[42,'centro'],
  ],
]

const documentos: Record<number,[number,string]> = {
  17:[10,'Simone de Beauvoir · Moshe Milner'],24:[9,'Declaração de 1789 · Le Barbier'],
  27:[0,'Olympe de Gouges · A. Kucharsky'],28:[0,'Olympe de Gouges · A. Kucharsky'],
  43:[7,'Millicent Fawcett'],44:[8,'Emmeline Pankhurst'],45:[5,'Votes for Women · Hilda Dallas'],
  50:[4,'Leolinda Daltro'],51:[2,'Bertha Lutz'],54:[3,'Carlota Pereira de Queirós'],55:[1,'Antonieta de Barros'],
}

function visual(e: Entrada) {
  const id = e.tela.id
  const doc = documentos[id]
  if (doc) {
    const [n, legenda] = doc
    const folha = id === 45 ? 6 : id === 28 ? 9 : null
    return `<div class="visual arquivo">
      ${folha === null ? '' : `<img class="segundo" src="${acervo[folha].file}" alt="${esc(acervo[folha].label)}">`}
      <figure><img src="${acervo[n].file}" alt="${esc(legenda)}"><figcaption>${esc(legenda)}</figcaption></figure>
    </div>`
  }
  if (id >= 64 && id <= 69) return plenario.visual(e)
  if (id >= 73 && id <= 75) return mundo.visual(e)
  if (id >= 113 && id <= 115) return horas.visual(e)
  if (id === 1 || id >= 149 && id <= 151) {
    return `<div class="visual retorno ${id === 151 ? 'descolorida' : ''}">
      <svg class="fita-svg" viewBox="0 0 500 200" fill="none" aria-hidden="true">
        <path class="fita-a" d="M0 147C180 142 380 112 341 59S169 147 498 38"/>
        <path class="fita-b" d="M0 153C150 149 395 96 357 54S200 156 498 43"/>
      </svg>${id === 149 ? '<span class="retorno-rotulo">a mesma festa</span>' : ''}
    </div>`
  }
  return ''
}

export function enquadrar(e: Entrada) {
  const [foto, classe = '', escala = 1, legenda = ''] = sequencias[e.quadro.cena-1][e.quadro.passo]
  return {foto: acervo[foto], classe, escala, legenda, visual: visual(e)}
}
