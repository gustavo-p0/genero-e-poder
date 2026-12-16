import type {Tela} from '../conteudo/compilar'
import type quadros from '../../conteudo/quadros.json'

export type Quadro = (typeof quadros)[number]

export interface Entrada {
  tela: Tela
  quadro: Quadro
  passo: number
  total: number
}

export interface Cena {
  nome: string
  classe: string
  visual: (e: Entrada) => string
}
