import {inicio,telas,ordem} from '../conteudo/compilar'
export type Acao=number|'avancar'|'voltar'|'reiniciar'|'inicio'|'fim'
export function destino(id:number,acao:Acao):number{
 switch(acao){
 case 'avancar':return ordem[Math.min(ordem.indexOf(id)+1,ordem.length-1)]
 case 'voltar':return ordem[Math.max(ordem.indexOf(id)-1,0)]
 case 'reiniciar':return inicio(id)
 case 'fim':return ordem[ordem.length-1]
 case 'inicio':return 1
 default:return Number.isInteger(acao)&&acao>=1&&acao<=telas.length?acao:id
 }
}
export function posicao(){
 let memoria=1
 try{memoria=destino(1,Number(localStorage.getItem('genero:posicao')))}catch{}
 return destino(memoria,Number(location.hash.slice(1)))
}
export function salvar(id:number){
 history.replaceState(null,'',`#${id}`)
 try{localStorage.setItem('genero:posicao',String(id))}catch{}
}
