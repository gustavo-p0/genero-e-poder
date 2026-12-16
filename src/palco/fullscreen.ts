export async function telaCheia(elemento:HTMLElement=document.documentElement){
 try{
  if(document.fullscreenElement===elemento)await document.exitFullscreen()
  else await elemento.requestFullscreen()
 }catch{
   const aviso=document.createElement('p')
   aviso.className='aviso';aviso.setAttribute('role','status')
   aviso.textContent='Tela cheia indisponível. Use o menu do navegador.'
   document.body.append(aviso);setTimeout(()=>aviso.remove(),3500)
 }
}
