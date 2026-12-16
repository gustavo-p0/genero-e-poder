import {readFileSync,writeFileSync} from 'node:fs'
const ler = nome => JSON.parse(readFileSync(new URL(`../conteudo/${nome}.json`,import.meta.url),'utf8'))
const telas=ler('palco'), acervo=ler('acervo')
const rotulos=[['Aprender','Como aprendemos papéis de gênero?'],['Hierarquizar','Quando a diferença vira subordinação?'],['Conquistar','Como a exclusão política foi contestada?'],['Investigar','O que os direitos garantem na prática?'],['Transformar','O que torna uma escolha realmente livre?']]
const capitulos=rotulos.map(([rotulo,pergunta],i)=>{
 const grupo=telas.filter(t=>t.speaker===i+1)
 if(!grupo.length)throw Error(`Capítulo ${i+1} ausente`)
 return {rotulo,pergunta,inicio:grupo[0].id,fim:grupo.at(-1).id,titulo:grupo[0].chapter}
})
const dados={capitulos,telas:telas.map(t=>t.scene),acervo:acervo.slice(0,12)}
writeFileSync(new URL('../public/narrativa/dados.js',import.meta.url),`export const dados = ${JSON.stringify(dados,null,2)};\n`)
