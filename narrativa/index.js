import { dados } from './dados.js';
const {capitulos,telas,acervo}=dados;
const palco=document.querySelector('#palco');
const numero=n=>String(n).padStart(2,'0');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rodape=document.createElement('footer');
rodape.className='fio-narrativo';rodape.setAttribute('aria-label','Percurso narrativo');
rodape.innerHTML=`<nav aria-label="Capítulos" class="fio-trilha">${capitulos.map((c,i)=>`<button type="button" data-ir="${c.inicio}" data-capitulo="${i}" aria-label="Capítulo ${i+1}: ${esc(c.titulo)}"><span class="fio-linha"><span></span></span><span class="fio-rotulo">${numero(i+1)} <b>${esc(c.rotulo)}</b></span></button>`).join('')}</nav>`;
document.body.append(rodape);
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-ir]');if(!b||!b.closest('.fio-narrativo,.ementa-capa,.galeria-narrativa'))return;const id=Number(b.dataset.ir);if(id!==Number(palco.dataset.id))location.hash=String(id);});
const galerias={42:[[7,'Petições','Millicent Fawcett','Organização e negociação pela via constitucional.',43],[8,'Ação direta','Emmeline Pankhurst','Confronto político para dar visibilidade à exclusão.',44],[5,'Mobilização','Votes for Women','Campanhas e impressos ocupam o espaço público.',45],[6,'Resistência','Panfleto sufragista','A disputa pela legitimidade das leis.',48]],49:[[4,'Organizar','Leolinda Daltro','1910 · Partido Republicano Feminino.',50],[2,'Articular','Bertha Lutz','1922 · Federação Brasileira pelo Progresso Feminino.',51],[3,'Legislar','Carlota Pereira de Queirós','1933 · Primeira deputada federal do Brasil.',54],[1,'Representar','Antonieta de Barros','1934 · Deputada estadual em Santa Catarina.',55]]};
const degraus=[['Diferença','Tarefas distintas não determinam quem manda.'],['Hierarquia','Uma tarefa recebe maior valor e autoridade.'],['Subordinação','A diferença de valor se converte em dependência.'],['Patriarcado','A autoridade desigual se perpetua nas instituições.']];
const pontes={9:'Dos brinquedos às expectativas: como se aprende um papel?',20:'Da expectativa individual à regra coletiva.',31:'Da exclusão histórica ao conceito de poder.',40:'Da subordinação à resistência organizada.',49:'Da mobilização britânica à conquista brasileira.',61:'Do direito conquistado à representação efetiva.',71:'Do Brasil a uma perspectiva mundial.',77:'Da representação política às condições de acesso.',90:'Da proibição ao acesso: o que muda quando muda o contexto?',103:'Da garantia legal à possibilidade concreta de exercer um direito.',113:'Da desigualdade de oportunidades à desigualdade de tempo.',119:'Da medida do tempo à organização social do trabalho.',128:'Da divisão do trabalho à autonomia de escolher.',137:'Dos papéis femininos às expectativas impostas aos homens.',149:'Das instituições à infância: retorno à pergunta inicial.'};
let cicloGaleria;
let galeriaAtual;
function pararGaleria(){clearTimeout(cicloGaleria);cicloGaleria=undefined;galeriaAtual=undefined;}
function montarGaleria(conteudo,id){
 pararGaleria();
 const el=document.createElement('div');el.className='galeria-narrativa';el.setAttribute('role','group');el.setAttribute('aria-label','Arquivo histórico interativo');
 el.innerHTML=galerias[id].map(([foto,titulo,nome,texto,alvo],i)=>`<article class="galeria-painel${i===0?' ativo':''}"><img src="${acervo[foto].file}" alt="${esc(acervo[foto].label)}"><button class="galeria-selecionar" type="button" aria-pressed="${i===0}" aria-label="${esc(titulo)}: ${esc(nome)}"><span>${esc(titulo)}</span></button><div class="galeria-detalhe"><h2>${esc(titulo)}</h2><strong>${esc(nome)}</strong><p>${esc(texto)}</p></div></article>`).join('');
 const paineis=[...el.querySelectorAll('.galeria-painel')];
 let indice=0;
 const agendar=()=>{clearTimeout(cicloGaleria);cicloGaleria=setTimeout(()=>{if(!el.isConnected||galeriaAtual!==el){return;}if(!document.hidden)selecionar((indice+1)%paineis.length);else agendar();},4000);};
 const selecionar=n=>{indice=n;paineis.forEach((p,i)=>{p.classList.toggle('ativo',i===n);p.querySelector('.galeria-selecionar').setAttribute('aria-pressed',String(i===n));});agendar();};
 paineis.forEach((p,i)=>{p.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')selecionar(i);});const b=p.querySelector('.galeria-selecionar');b.addEventListener('focus',()=>selecionar(i));b.addEventListener('click',()=>selecionar(i));});
 galeriaAtual=el;agendar();
 conteudo.classList.add('com-galeria-narrativa');conteudo.append(el);
}
function garantirContagem(id){
 const c=palco.querySelector('#conteudo');if(!c)return;
 let el=c.querySelector('.contagem-slide');
 if(!el){el=document.createElement('div');el.className='contagem-slide';c.append(el);}
 const label=`${String(id===153?2:id===1?1:id+1).padStart(3,'0')} / ${telas.length+1}`;if(el.textContent!==label)el.textContent=label;
}
function substituirVideo(c){
 const figura=c.querySelector('.midia-imagem');
 if(!figura||figura.querySelector('video'))return;
 const quadro=figura.querySelector('.midia-quadro');
 if(!quadro)return;
 const video=document.createElement('video');
 video.src='./arte/cha-revelacao.mp4';video.autoplay=true;video.muted=true;video.defaultMuted=true;video.loop=true;video.playsInline=true;video.controls=false;
 video.setAttribute('muted','');video.setAttribute('playsinline','');video.setAttribute('aria-label','Vídeo de chá de revelação, sem áudio');
 quadro.replaceChildren(video);figura.classList.add('midia-revelacao');
 const legenda=figura.querySelector('figcaption');if(legenda)legenda.innerHTML='<span class="midia-tipo">SHORTS</span> Kamylinha Santos';
 const fonte=c.querySelector('.rodape .fonte');if(fonte)fonte.textContent='BBC News, 2019';
 video.play().catch(()=>{});
}
function enriquecer(id){
 const c=palco.querySelector('#conteudo');if(!c)return;
 if(galeriaAtual&&!galeriaAtual.isConnected)pararGaleria();
 if(id===3)substituirVideo(c);
 if(galerias[id]&&!c.querySelector('.galeria-narrativa'))montarGaleria(c,id);
 if(id>=33&&id<=36&&!c.querySelector('.degraus-narrativos')){c.classList.add('com-degraus-narrativos');const el=document.createElement('ol');el.className='degraus-narrativos';el.setAttribute('aria-label','Da diferença ao patriarcado');el.innerHTML=degraus.map(([t,d],i)=>`<li class="${i===id-33?'atual':i<id-33?'anterior':'posterior'}" style="--degrau:${i}"><span>${numero(i+1)}</span><strong>${t}</strong>${i<=id-33?`<p>${d}</p>`:''}</li>`).join('');c.append(el);}
 if(pontes[id]&&!c.querySelector('.ponte-narrativa')){const el=document.createElement('p');el.className='ponte-narrativa';el.textContent=pontes[id];c.querySelector('.texto')?.prepend(el);}
 garantirContagem(id);
}
let ultimoSlide;
function atualizar(){const id=Number(palco.dataset.id);if(id!==ultimoSlide){ultimoSlide=id;const c=palco.querySelector('#conteudo');if(c)c.scrollTop=0;}const atual=capitulos.findIndex(c=>(id===153?1:id)>=c.inicio&&(id===153?1:id)<=c.fim);if(atual<0)return;rodape.querySelectorAll('[data-capitulo]').forEach((b,i)=>{const c=capitulos[i];const p=Math.max(0,Math.min(1,(i===0?(id===153?2:id===1?1:id+1)/20:((id===153?1:id)-c.inicio+1)/(c.fim-c.inicio+1))));b.style.setProperty('--progresso',`${p*100}%`);b.classList.toggle('concluido',i<atual);b.classList.toggle('atual',i===atual);if(i===atual)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});enriquecer(id);}
new MutationObserver(atualizar).observe(palco,{attributes:true,attributeFilter:['data-id'],childList:true,subtree:true});atualizar();
// Um gesto contínuo de rolagem equivale a uma tela; não interfere em players ou diálogos.
let acumulado=0,ultimo=0,consumido=false;
window.addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey||document.querySelector('dialog[open]')||e.target.closest?.('.midia,video,iframe,input,select,textarea')||Math.abs(e.deltaX)>Math.abs(e.deltaY)||!e.deltaY)return;const c=palco.querySelector('#conteudo');if(c&&matchMedia('(max-width: 820px) and (max-aspect-ratio: 5/4)').matches&&c.scrollHeight>c.clientHeight+2&&e.target.closest?.('#conteudo'))return;e.preventDefault();const agora=performance.now();if(agora-ultimo>240){acumulado=0;consumido=false;}ultimo=agora;if(consumido)return;acumulado+=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);if(Math.abs(acumulado)<65)return;consumido=true;document.body.dispatchEvent(new KeyboardEvent('keydown',{key:acumulado>0?'ArrowRight':'ArrowLeft',bubbles:true,cancelable:true}));},{passive:false});


// Navegação por toque: utiliza os mesmos comandos do teclado e do motor de slides.
const navegacaoMobile=document.createElement('nav');
navegacaoMobile.className='navegacao-mobile';
navegacaoMobile.setAttribute('aria-label','Navegação entre slides');
navegacaoMobile.innerHTML='<button type="button" data-comando="ArrowLeft" aria-label="Slide anterior"><span aria-hidden="true">‹</span> Anterior</button><button type="button" data-comando="m" aria-label="Abrir mapa de slides">Mapa</button><button type="button" data-comando="ArrowRight" aria-label="Próximo slide">Próximo <span aria-hidden="true">›</span></button>';
rodape.prepend(navegacaoMobile);
const anteriorMobile=navegacaoMobile.querySelector('[data-comando="ArrowLeft"]');
const proximoMobile=navegacaoMobile.querySelector('[data-comando="ArrowRight"]');
function atualizarNavegacaoMobile(){
 const id=Number(palco.dataset.id);
 anteriorMobile.disabled=!id||id===1;
 proximoMobile.disabled=!id||id===152;
}
navegacaoMobile.addEventListener('click',e=>{
 const botao=e.target.closest('button[data-comando]');
 if(!botao||botao.disabled)return;
 document.body.dispatchEvent(new KeyboardEvent('keydown',{key:botao.dataset.comando,bubbles:true,cancelable:true}));
});
new MutationObserver(atualizarNavegacaoMobile).observe(palco,{attributes:true,attributeFilter:['data-id']});
atualizarNavegacaoMobile();
