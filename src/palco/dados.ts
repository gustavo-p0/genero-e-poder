import base from '../../conteudo/dados.json'
const {camara:c,ipu,ibge}=base
export const dados={
 lugares:Array.from({length:c.total},(_,n)=>[n%c.colunas,Math.floor(n/c.colunas)]),
 parcela:Number((100*c.eleitas2026/c.total).toFixed(c.decimais)),
 diferenca:c.eleitas2026-c.eleitas2022,
 graus:ipu.percentualPublicado*3.6,
 minutos:Math.round(60*(ibge.mulheres-ibge.homens)),
 barras:[ibge.mulheres/ibge.maximo,ibge.homens/ibge.maximo]
}
export function credito(id:number){
 if(id>=61&&id<=70)return `${c.fonte} · ${id===67?'2022':id>=68?'2022 e 2026':'2026'}`
 if(id>=71&&id<=76)return ipu.fonte
 if(id>=87&&id<=89)return base.unicef.fonte
 if(id>=113&&id<=118)return ibge.fonte
 if(id===18)return 'Paráfrase · O segundo sexo, vol. 2, 1949'
 if(id===31)return '17º REDOR, 2012 · p. 222–224 e 236–238'
 if(id===32)return 'Educação & Realidade, 1995 · p. 86–88'
 if(id>=119&&id<=127)return 'Hirata e Kergoat · Cadernos de Pesquisa, 2007 · p. 595–609'
 if(id>=78&&id<=84)return 'ONU Mulheres · Perfil de gênero do Afeganistão, 2024'
 return ''
}
