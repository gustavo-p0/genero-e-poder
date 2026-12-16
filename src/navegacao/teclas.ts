import type {Acao} from './estado'
export type Comando=Acao|'midia'|'mapa'|'apresentador'|'tela'|'saltar'|'espaco'|'creditos'|'retorno'|'movimento'|'fechar'
export function teclado(enviar:(acao:Comando)=>void){
 const atalhos:Record<string,Comando>={arrowright:'avancar',pagedown:'avancar',arrowleft:'voltar',pageup:'voltar',' ':'espaco',f:'tela',p:'apresentador',v:'midia',g:'saltar',m:'mapa',r:'reiniciar',home:'inicio',end:'fim',enter:'creditos',backspace:'retorno',a:'movimento',escape:'fechar'}
 document.addEventListener('keydown',e=>{
   if(e.isComposing||e.metaKey||e.altKey||e.ctrlKey||e.defaultPrevented||document.querySelector('dialog[open]'))return
   const alvo=e.target as HTMLElement
   if(alvo.isContentEditable||alvo.closest('input,textarea,select'))return
   if(alvo.closest('button,a')&&[' ','Enter'].includes(e.key))return
   if(alvo.closest('video,audio')&&[' ','Enter','ArrowRight','ArrowLeft'].includes(e.key))return
   const acao=atalhos[e.key.toLowerCase()]
   if(!acao)return
   e.preventDefault()
   if(!e.repeat)enviar(acao)
 })
}
