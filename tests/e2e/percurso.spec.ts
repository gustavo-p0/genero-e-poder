import {test,expect} from '@playwright/test'
import telas from '../../conteudo/palco.json' with {type:'json'}
import notas from '../../conteudo/falas.json' with {type:'json'}
test('o servidor local limita arquivos e responde a intervalos de bytes',async({request})=>{
 const r=await request.get('/arte/2.jpg',{headers:{range:'bytes=80-119'}})
 expect(r.status()).toBe(206)
 expect((await r.body()).length).toBe(40)
 expect((await request.get('/originais/genero.json')).status()).toBe(404)
})
test('interromper cinco avanços e voltar resulta em 64; foco não sequestra teclas',async({page})=>{
 await page.goto('/#60')
 const palco=page.locator('main')
 await expect(palco).toHaveAttribute('data-id','60')
 for(let n=0;n<5;n++)await page.keyboard.press('PageDown')
 await page.keyboard.press('PageUp')
 await expect(palco).toHaveAttribute('data-estavel','64')
 await page.keyboard.press('g')
 await page.keyboard.type('91')
 await page.keyboard.press('ArrowLeft')
 await expect(palco).toHaveAttribute('data-id','64')
 await page.keyboard.press('Enter')
 await page.reload()
 await expect(palco).toHaveAttribute('data-id','91')
 await page.keyboard.press('f')
 await expect.poll(()=>page.evaluate(()=>!!document.fullscreenElement)).toBe(true)
 await page.keyboard.press('f')
 await expect.poll(()=>page.evaluate(()=>!!document.fullscreenElement)).toBe(false)
})
test('percurso reversível, saltos, créditos e privacidade',async({page})=>{
 const erros:string[]=[]
 page.on('pageerror',e=>erros.push(e.message))
 page.on('console',msg=>{if(msg.type()==='error')erros.push(msg.text())})
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.goto('/?grafico=svg#1')
 const palco=page.locator('main')
 await expect(palco).toHaveAttribute('data-id','1')
 const amostras:string[]=[]
 for(const t of telas){
   if(t.id!==1)await page.keyboard.press('ArrowRight')
   await expect(palco).toHaveAttribute('data-estavel',String(t.id))
   expect((await palco.innerText()).toLowerCase()).not.toContain(notas[t.id-1].notes.toLowerCase())
   amostras.push(await palco.innerHTML())
 }
 await page.keyboard.press('Enter')
 await expect(page.locator('dialog[open]')).toContainText('Silvera')
 await page.keyboard.press('Escape')
 for(let i=151;i>=1;i--){
   await page.keyboard.press('ArrowLeft')
   expect(await palco.innerHTML()).toBe(amostras[i-1])
 }
 for(let i=1;i<=152;i++){
   await page.evaluate(n=>{location.hash=String(n)},i)
   await expect(palco).toHaveAttribute('data-estavel',String(i))
   expect(await palco.innerHTML()).toBe(amostras[i-1])
 }
 expect(erros).toEqual([])
})
