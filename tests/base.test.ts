import {test,expect} from 'vitest'
import original from '../originais/genero.json'
import telas from '../conteudo/palco.json'
import falas from '../conteudo/falas.json'
import quadros from '../conteudo/quadros.json'
import {readFileSync} from 'node:fs'

test('a publicação cobre a mesma sequência e as cinco falas sem expor as notas',()=>{
 const html=readFileSync('originais/genero.html','utf8')
 expect(JSON.parse(html.split('const data=')[1].split(';\nconst el=')[0])).toEqual(original)
 expect(telas.map(t=>t.id)).toEqual(Array.from({length:152},(_,i)=>i+1))
 expect(telas.map(t=>t.speaker)).toEqual(original.map(t=>t.speaker))
 expect(falas.map(t=>t.original)).toEqual(original.map(t=>t.notes))
 expect(quadros.map(t=>t.id)).toEqual(telas.map(t=>t.id))
 expect(new Set(quadros.map(t=>t.cena)).size).toBe(16)
 expect(telas.some(t=>'notes' in t||'direction' in t)).toBe(false)
})
