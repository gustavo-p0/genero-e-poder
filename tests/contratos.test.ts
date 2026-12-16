import {expect,test} from 'vitest'
import publico from '../conteudo/palco.json'
const modulos=import.meta.glob('../src/**/*.ts',{eager:false})
async function ler(path:string){
 const abrir=modulos[`../src/${path}.ts`]
 expect(abrir,`contrato de ${path}`).toBeDefined()
 return abrir()
}
test('rejeita bases com lacuna, duplicata ou fonte órfã',async()=>{
 const {validar}=await ler('conteudo/compilar') as typeof import('../src/conteudo/compilar')
 expect(()=>validar(publico)).not.toThrow()
 expect(()=>validar(publico.slice(1))).toThrow()
 expect(()=>validar([publico[1],...publico.slice(1)])).toThrow()
 expect(()=>validar([{...publico[0],sources:['xxx']},...publico.slice(1)])).toThrow()
})
test('saltos inválidos não destroem a posição e os extremos são estáveis',async()=>{
 const {destino}=await ler('navegacao/estado') as typeof import('../src/navegacao/estado')
 for(const bad of [0,1.4,154,NaN])expect(destino(91,bad)).toBe(91)
 expect(destino(91,149)).toBe(149)
 expect(destino(1,'voltar')).toBe(1)
 expect(destino(1,'avancar')).toBe(153)
 expect(destino(153,'avancar')).toBe(2)
 expect(destino(2,'voltar')).toBe(153)
 expect(destino(152,'avancar')).toBe(152)
 expect(destino(41,'reiniciar')).toBe(40)
})
test('distingue participação, variação, ângulo e minutos',async()=>{
 const {dados}=await ler('palco/dados') as typeof import('../src/palco/dados')
 expect(dados.lugares.length).toBe(513)
 expect(dados.lugares[512]).toEqual([26,18])
 expect(dados.parcela).toBe(21.2)
 expect(dados.diferenca).toBe(19)
 expect(dados.graus).toBeCloseTo(99)
 expect(dados.minutos).toBe(576)
 expect(dados.barras[0]).toBeCloseTo(.8875)
})
test('mídias sem duração, autorização ou acima de cinco minutos são recusadas',async()=>{
 const {aceita}=await ler('midia/contrato') as typeof import('../src/midia/contrato')
 expect(aceita(300,true)).toBe(true)
 for(const n of [301,0,NaN,Infinity,-7]) expect(aceita(n,true)).toBe(false)
 expect(aceita(144,false)).toBe(false)
})
