import chamadas from '../../conteudo/palco.json'
import ementa from '../../conteudo/ementa.json'
import teoria from '../../conteudo/fontes/teoria.json'
import historia from '../../conteudo/fontes/historia.json'
import numeros from '../../conteudo/dados.json'
import reportagens from '../../curadoria/originais.json'
export {default as acervo} from '../../conteudo/acervo.json'
export const fontes=[
 ...teoria,...historia,
 ...Object.entries(numeros).map(([key,v])=>({key,label:v.fonte,url:v.url})),
 {key:'camara22',label:'Agência Câmara · Eleições de 2022 · 90 de 513 cadeiras',url:numeros.camara.anterior},
 ...reportagens.map(({key,label,url})=>({key,label,url}))
]
export type Tela=typeof chamadas[number]
export function validar(base:Tela[]){
 if(base.length!==152)throw Error('O roteiro deve cobrir 152 telas.')
 return base.map(({id,speaker,chapter,title,sub,scene,motif,concept,sources,seats},index)=>{
   if(id!==index+1||speaker!==1+[19,39,60,102].filter(n=>id>n).length||!title.trim()||
    !sources.length||sources.some(k=>!fontes.some(f=>f.key===k)))throw Error(`Conferir tela ${index+1}`)
   return {id,speaker,chapter,title,sub,scene,motif,concept,sources,seats}
 })
}
export const telas=[...validar(chamadas),ementa.tela]
export const ordem=[1,153,...Array.from({length:151},(_,i)=>i+2)]
export const numeroTela=(id:number)=>ordem.indexOf(id)+1
export const pad=(id:number)=>String(numeroTela(id)).padStart(3,'0')
export const inicio=(id:number)=>telas.find(t=>t.scene===telas[id-1].scene)?.id??1
