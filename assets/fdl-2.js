/* FDL Premium 2.0 — presentation layer; existing commercial flows remain intact. */
(function(){
"use strict";
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const norm=v=>String(v??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
const access=k=>!!(S.access[k]||S.access.admin);
const products=[
 {key:"base",view:"auto",name:"Fábrica da Limpeza",sub:"200 fórmulas de limpeza profissionais",icon:"🧴",price:"37,00",db:AF,cat:AC,action:"auto-form",theme:"clean"},
 {key:"limp",view:"limpeza",name:"Ouro Automotivo",sub:"Dobre seu catálogo. 30 fórmulas automotivas de alto lucro — shampoo, cera, pretinho e mais.",icon:"🥇",price:"9,90",db:LF,cat:LC,action:"limp-form",theme:"auto"},
 {key:"leg",view:"legal",name:"Guia de Legalização",sub:"Venda sem medo. Tudo o que você precisa para estar na lei.",icon:"⚖️",price:"13,90",theme:"legal"},
 {key:"form",view:"exclusiva",name:"Fórmula Exclusiva",sub:"Um Engenheiro Químico desenvolvendo sua fórmula. Exclusiva. Só sua.",icon:"⚗️",price:"19,90",theme:"exclusive"},
 {key:"perf",view:"perfumes",name:"Perfumes de Casa de Rico",sub:"30 receitas de fragrâncias de ambiente de alta fixação.",icon:"🌸",price:"6,90",db:PF,cat:PC,action:"perf-form",theme:"perfume"}
];
const catalogs=products.filter(p=>p.db);
const currentProduct=()=>products.find(p=>p.view===S.view||p.action===S.view||({auto:"auto-cat",limpeza:"limp-cat",perfumes:"perf-cat"})[p.view]===S.view);
const findFormula=id=>{for(const p of catalogs){const f=p.db.find(x=>x.id===id);if(f)return {p,f};}return null};
const canRead=(p,f)=>access(p.key)||(p.key==="base"&&S.preview&&PREVIEW_IDS.includes(f.id));
const profile=()=>String(localStorage.getItem("fap_email")||"").trim().toLowerCase();
const storeKey=k=>"fdl2:"+profile()+":"+k;
function get(k,d){try{return profile()?JSON.parse(localStorage.getItem(storeKey(k))||"null")??d:d}catch{return d}}
function put(k,v){if(profile())try{localStorage.setItem(storeKey(k),JSON.stringify(v))}catch{}}
const btn=(label,action,attrs="",cls="fdl-secondary")=>'<button type="button" class="'+cls+'" data-fdl="'+action+'" '+attrs+'>'+esc(label)+'</button>';
const pageHead=(title,sub)=>'<div class="fdl-page-head">'+btn("← Início","home")+'<h1>'+esc(title)+'</h1><p>'+esc(sub)+'</p></div>';
const cards=(list)=>list.map(({p,f})=>'<button type="button" class="fdl-result" data-fdl="formula" data-id="'+esc(f.id)+'"><span class="fdl-small">'+esc(p.name)+' · '+esc(f.catName||"")+'</span><strong>'+esc(f.title)+'</strong><span>'+esc(f.desc)+'</span><span class="fdl-tag">'+(canRead(p,f)?(isFav(f.id)?"♥ Salva · ":"")+"Acessar fórmula":"🔒 Desbloquear conteúdo")+'</span></button>').join("");
function productCard(p){const unlocked=access(p.key),preview=p.key==="base"&&S.preview&&!unlocked;return '<article class="fdl-product fdl-'+p.theme+' '+(unlocked?"fdl-owned":"fdl-locked")+'"><div class="fdl-product-top"><div class="fdl-icon">'+p.icon+'</div><div><span class="fdl-tag">'+(unlocked?"✓ ACESSO LIBERADO":preview?"PRÉVIA GRÁTIS":"🔒 CONTEÚDO ADICIONAL")+'</span><h3>'+esc(p.name)+'</h3><p>'+esc(p.sub)+'</p></div></div><button type="button" class="fdl-primary '+(!unlocked&&!preview?"fdl-buy":"")+'" data-action="'+(unlocked||preview?"go":"upsell")+'" data-v="'+p.view+'" data-key="'+p.key+'">'+(unlocked?(p.key==="form"?"Acompanhar e solicitar":"Acessar conteúdo"):preview?"Explorar prévia": "Desbloquear por R$ "+p.price)+'</button></article>'}
function tools(){return '<div class="fdl-tools">'+[["📚","Glossário", "gloss"],["📍","Fornecedores","supp"],["🧮","Custo do lote","cost"],["📝","Caderno de produção","journal"],["🛒","Lista de compras","shopping"],["☀","Aparência","theme"]].map(([i,n,v])=>'<button type="button" class="fdl-tool" data-fdl="'+v+'"><span>'+i+'</span><strong>'+n+'</strong></button>').join("")+BO.map(b=>'<a class="fdl-tool" href="'+esc(b.url)+'" target="_blank" rel="noopener"><span>'+esc(b.icon)+'</span><strong>'+esc(b.name)+'</strong><small>'+esc(b.desc)+' ↗</small></a>').join("")+'</div>'}
function home(){
 const owned=products.filter(p=>access(p.key)||(p.key==="base"&&S.preview));const locked=products.filter(p=>!owned.includes(p));
 const recent=get("recent",[]).map(findFormula).filter(x=>x&&canRead(x.p,x.f)).slice(0,3);
 return '<section class="wb fdl-welcome"><span class="fdl-eyebrow">FÁBRICA DA LIMPEZA PREMIUM</span><h1>O que vamos produzir hoje?</h1><p>Seu guia de consulta, fabricação e desenvolvimento do negócio.</p><div class="fdl-welcome-actions">'+btn("Comece aqui","start","","fdl-primary")+btn("Buscar fórmulas","search")+'</div></section>'+
 '<div class="fdl-section-title"><h2>Minha biblioteca</h2><span>'+owned.length+' produto(s)</span></div><div class="fdl-library">'+(owned.map(productCard).join("")||'<p class="fdl-note">Escolha seu conteúdo abaixo ou entre com seu e-mail da compra.</p>')+'</div>'+
 (recent.length?'<div class="fdl-section-title"><h2>Continue de onde parou</h2></div><div class="fdl-list">'+cards(recent)+'</div>':"")+
 (locked.length?'<div class="fdl-section-title"><h2>Amplie seu negócio</h2><span>Produtos opcionais</span></div><div class="fdl-library">'+locked.map(productCard).join("")+'</div>':"")+
 '<div class="fdl-section-title"><h2>Ferramentas e bônus</h2></div>'+tools()+
 '<div class="fdl-support-card"><h3>Precisa de ajuda?</h3><p>João Silva · Engenheiro Químico</p><a href="https://wa.me/'+WA+'" target="_blank" rel="noopener" class="fdl-secondary">Falar com o suporte</a>'+btn("Instalar aplicativo","install")+ (S.preview?btn("Já comprei · entrar","login"):"")+'</div>';
}
function searchShell(){return pageHead("Buscar fórmulas","Encontre por nome, ingrediente, categoria ou aplicação.")+'<div class="fdl-search"><label for="search-inp">O que você procura?</label><input id="search-inp" type="search" autocomplete="off" placeholder="Ex.: detergente, lavanderia, lauril"><label for="fdl-scope">Pesquisar em</label><select id="fdl-scope"><option value="owned">Meus produtos</option><option value="all">Todos os catálogos</option>'+catalogs.map(p=>'<option value="'+p.key+'">'+esc(p.name)+'</option>').join("")+'</select></div><div id="search-results" class="fdl-list"></div>'}
function search(q){
 const el=$("search-results");if(!el)return;
 const tokens=norm(q).split(/\s+/).filter(Boolean),scope=$("fdl-scope")?.value||"owned";
 const list=[];
 for(const p of catalogs){
 if(scope==="owned"&&!access(p.key)&&!(p.key==="base"&&S.preview))continue;if(scope!=="all"&&scope!=="owned"&&p.key!==scope)continue;
 for(const f of p.db){const allowed=canRead(p,f);const source=norm([f.title,f.desc,f.catName,...(f.uses||[]),...(allowed?(f.formula||[]).map(x=>x[0]):[])].join(" "));if(tokens.every(t=>source.includes(t)))list.push({p,f});}
 }
 const allowed=list.filter(x=>canRead(x.p,x.f)),locked=list.filter(x=>!canRead(x.p,x.f));const sorted=[...allowed,...locked];
 el.innerHTML=tokens.length?'<p class="fdl-note">'+sorted.length+' resultado(s)'+(sorted.length>80?" · refine para ver outros":"")+'</p>'+(sorted.length?cards(sorted.slice(0,80)):'<div class="fdl-empty">Nenhuma fórmula encontrada. Tente outra palavra ou categoria.</div>'):'<div class="fdl-empty">Digite o nome de um produto ou ingrediente.</div>';
}
function bindSearch2(){const inp=$("search-inp");if(!inp)return;inp.value=S.searchQ||"";let timer;inp.addEventListener("input",()=>{S.searchQ=inp.value;clearTimeout(timer);timer=setTimeout(()=>search(inp.value),120)});$("fdl-scope").addEventListener("change",()=>search(inp.value));search(inp.value)}
function saved(){const fs=catalogs.flatMap(p=>p.db.filter(f=>isFav(f.id)&&canRead(p,f)).map(f=>({p,f})));return pageHead("Minhas fórmulas salvas","Sua seleção de consulta rápida.")+'<div class="fdl-list">'+(fs.length?cards(fs):'<div class="fdl-empty">Ainda não há fórmulas salvas. Abra uma fórmula e toque em salvar.</div>'+btn("Explorar fórmulas","search"))+'</div>'}
function start(){return pageHead("Comece aqui","Organize sua primeira consulta antes de iniciar a fabricação.")+'<div class="fdl-list">'+[
 ["1","Escolha uma fórmula do seu catálogo","Leia a composição, o modo de preparo e todos os cuidados antes de decidir produzir."],
 ["2","Organize insumos e equipamentos","Confira nomes, especificações e disponibilidade no glossário e nos fornecedores."],
 ["3","Planeje a fabricação com segurança","Confirme escala, condições, proteção e adequação com o responsável técnico. Não faça adaptações por conta própria."],
 ["4","Calcule e registre","Use suas cotações reais de materiais, anote os custos e resultados no caderno de produção."],
 ["5","Planeje a comercialização","Consulte o guia de legalização, quando adquirido, e confirme as exigências aplicáveis antes de vender."]
 ].map(x=>'<article class="fdl-panel"><span class="fdl-tag">ETAPA '+x[0]+'</span><h3>'+x[1]+'</h3><p>'+x[2]+'</p></article>').join("")+btn("Acessar meus produtos","home","","fdl-primary")+'</div>'}
function cost(){return pageHead("Custo do lote","Informe seus custos reais. Não altera quantidades nem composições.")+'<div class="fdl-list"><form id="fdl-cost" class="fdl-panel fdl-form"><label>Volume produzido (litros)<input name="vol" type="number" min="0.01" step="any" required></label><label>Total de matérias-primas (R$)<input name="raw" type="number" min="0" step="any" required></label><label>Embalagens (R$)<input name="pack" type="number" min="0" step="any" value="0"></label><label>Outros custos do lote (R$)<input name="other" type="number" min="0" step="any" value="0"></label><button class="fdl-primary" type="submit">Calcular custo</button><output id="fdl-cost-out" aria-live="polite"></output><p class="fdl-note">Estimativa com os valores que você informa. Consulte a ferramenta de precificação para definir preço de venda.</p></form></div>'}
function journal(){const records=get("journal",[]);return pageHead("Caderno de produção","Anotações privadas neste navegador. Não são laudos técnicos.")+'<div class="fdl-list"><form id="fdl-journal" class="fdl-panel fdl-form"><label>Produto ou lote<input name="name" maxlength="120" required></label><label>Observações<textarea name="note" rows="4" maxlength="2000" required></textarea></label><button class="fdl-primary" type="submit">Salvar anotação</button><p class="fdl-note">As anotações ficam neste aparelho e não são sincronizadas.</p></form>'+records.map((r,i)=>'<article class="fdl-panel"><span class="fdl-tag">'+esc(r.date)+'</span><h3>'+esc(r.name)+'</h3><p class="fdl-pre">'+esc(r.note)+'</p>'+btn("Excluir","journal-delete",'data-index="'+i+'"')+'</article>').join("")+'</div>'}
function shopping(){const items=get("shopping",[]);return pageHead("Lista de compras","Organize os insumos; confirme especificações antes de adquirir.")+'<div class="fdl-list"><form id="fdl-shopping" class="fdl-panel fdl-form"><label>Adicionar item<input name="item" maxlength="200" required></label><button class="fdl-primary">Adicionar</button></form>'+items.map((x,i)=>'<div class="fdl-panel fdl-shopping-row"><label><input type="checkbox" data-fdl-check="shopping" data-index="'+i+'" '+(x.done?"checked":"")+'> '+esc(x.name)+'</label>'+btn("Remover","shopping-delete",'data-index="'+i+'"')+'</div>').join("")+'</div>'}
function toolPage(){return pageHead("Ferramentas e bônus","Tudo para consultar, organizar e administrar seu negócio.")+tools()}
const oldRender=render,oldForm=rForm,oldGo=go,oldLegal=rLegal,oldCap=rLegalCap,oldLocked=rLocked,oldSupp=rSupp;
rSupp=function(){return oldSupp().replace("</div></div></div>","</div></div></div>")+'<div class="fdl-list"><p class="fdl-note">Confirme disponibilidade, preços e especificações diretamente com os fornecedores.</p></div>'};rHome=home;rSearchShell=searchShell;bindSearch=bindSearch2;doSearch=search;rFavs=saved;
rForm=function(db,id,backView,backCat,parentView){
 const p=products.find(x=>x.view===parentView),f=db.find(x=>x.id===id);
 if(!p||!f)return home();
 if(!canRead(p,f)){if(p.key==="base"&&S.preview)return oldForm(db,id,backView,backCat,parentView);return oldLocked(p.icon,p.name,CHECKOUT_URLS[p.key],"R$ "+p.price,p.key)}
 const history=get("recent",[]);put("recent",[id,...history.filter(x=>x!==id)].slice(0,20));
 return oldForm(db,id,backView,backCat,parentView);
};
rLegalCap=function(){if(!access("leg"))return oldLocked("⚖️","Guia de Legalização",CHECKOUT_URLS.leg,"R$ 13,90","leg");return oldCap()};
rLegal=function(){if(!access("leg"))return oldLegal();const complete=get("legal",[]);return oldLegal().replace('9 capítulos — venda do jeito certo',complete.length+' de '+LG.length+' capítulos concluídos')};
rLocked=function(icon,name,url,price,key){const p=products.find(x=>x.key===key);return p?pageHead(p.name,p.sub)+'<div class="fdl-library">'+productCard(p)+'</div>':oldLocked(icon,name,url,price,key)};
const stateFor=()=>({view:S.view,autoCat:S.autoCat,autoForm:S.autoForm,limpCat:S.limpCat,limpForm:S.limpForm,perfCat:S.perfCat,perfForm:S.perfForm,legCap:S.legCap});
go=function(view,extra={}){if(view!==S.view||Object.keys(extra).length){try{history.replaceState({fdl:stateFor()},"");}catch{}}oldGo(view,extra);try{history.pushState({fdl:stateFor()},"")}catch{}};
window.addEventListener("popstate",e=>{if(e.state?.fdl){Object.assign(S,e.state.fdl);render();updNav();window.scrollTo(0,0)}});
function openFormula(id){const x=findFormula(id);if(!x)return;const {p,f}=x;if(!canRead(p,f)&&p.key!=="base"){go(p.view);return}if(p.key==="base")go("auto-form",{autoCat:f.cat,autoForm:f.id});if(p.key==="limp")go("limp-form",{limpCat:f.cat,limpForm:f.id});if(p.key==="perf")go("perf-form",{perfCat:f.cat,perfForm:f.id})}
function enhance(){
 const root=M(),p=currentProduct();root.dataset.product=p?.theme||"clean";
 if(["auto-form","limp-form","perf-form"].includes(S.view)){
 const id=S.view==="auto-form"?S.autoForm:S.view==="limp-form"?S.limpForm:S.perfForm;
 const x=findFormula(id);if(x&&canRead(x.p,x.f)){
 const sections=[...root.querySelectorAll(".sb")],header=root.querySelector(".fh");
 const caut=sections.find(el=>el.querySelector(".bt")?.textContent==="Cuidados");
 if(caut&&header){caut.classList.add("fdl-safety");header.after(caut)}
 if(header){
 const panel=document.createElement("div");panel.className="fdl-form-actions";
 panel.innerHTML=btn("Ingredientes","jump",'data-target="ingredients"')+btn("Modo de preparo","jump",'data-target="prep"')+btn("Cuidados","jump",'data-target="safety"')+btn("Lista de compras","add-ingredients",'data-id="'+esc(id)+'"')+btn("Custo do lote","cost");
 header.after(panel);
 }
 for(const section of sections){const title=section.querySelector(".bt")?.textContent||"";if(title.startsWith("Fórmula para")){section.id="fdl-ingredients";const note=document.createElement("p");note.className="fdl-note";note.textContent="Quantidades conforme material original. Para outros volumes, confirme com o responsável técnico.";section.prepend(note)}
 if(title==="Cuidados")section.id="fdl-safety";
 if(title==="Modo de Preparo"){section.id="fdl-prep";const checked=get("steps:"+id,[]);section.querySelectorAll(".ps").forEach((row,i)=>{const cb=document.createElement("input");cb.type="checkbox";cb.checked=checked.includes(i);cb.dataset.fdlCheck="step";cb.dataset.id=id;cb.dataset.index=String(i);cb.setAttribute("aria-label","Marcar etapa "+(i+1)+" como conferida");row.append(cb)});const note=document.createElement("p");note.className="fdl-note";note.textContent="Checklist de consulta, não substitui a leitura de todos os cuidados.";section.prepend(note);section.append(Object.assign(document.createElement("div"),{innerHTML:btn("Reiniciar checklist","reset-steps",'data-id="'+esc(id)+'"')}))}
 if(title==="Diluição"&&!(x.f.dil||[]).length){section.innerHTML='<div class="bt">Diluição</div><p class="fdl-note">Informação não indicada neste material. Confirme com o suporte técnico antes de diluir.</p>'}
 }
 }
 }
 if(S.view==="supp"){const field=document.createElement("div");field.className="fdl-search";field.innerHTML='<label for="fdl-sup">Filtrar fornecedores</label><input id="fdl-sup" type="search" placeholder="Nome, região ou insumo">';root.querySelector(".sah")?.after(field);const inp=field.querySelector("input");inp.addEventListener("input",()=>{const q=norm(inp.value);let region="";root.querySelectorAll(".sr,.sc").forEach(el=>{if(el.classList.contains("sr")){region=el.textContent;el.hidden=!!q&&!norm(region).includes(q)}else{el.hidden=!!q&&!norm(region+" "+el.textContent).includes(q)}})})}
 if(S.view==="legal"&&access("leg")){const complete=get("legal",[]);root.querySelectorAll("[data-action=leg-cap]").forEach(el=>{if(complete.includes(el.dataset.id)){const label=document.createElement("span");label.className="fdl-tag";label.textContent="✓ Concluído";el.querySelector(".lg-body")?.append(label)}})}
 if(S.view==="legal-cap"&&access("leg")){const cap=LG.find(x=>x.id===S.legCap)||LG[0];const c=get("legal",[]);const el=document.createElement("div");el.className="fdl-list";el.innerHTML=btn(c.includes(cap.id)?"✓ Capítulo concluído · desmarcar":"Marcar capítulo como concluído","legal-done",'data-id="'+esc(cap.id)+'"',"fdl-primary")+btn("Voltar aos capítulos","legal");root.append(el)}
 if(S.view==="exclusiva"&&access("form")){const el=root.querySelector(".ex-box");if(el)el.classList.add("fdl-exclusive-intro")}
 root.querySelectorAll("[data-action]").forEach(el=>{if(!/^(BUTTON|A|INPUT)$/.test(el.tagName)){el.tabIndex=0;el.setAttribute("role","button");el.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();el.click()}})}});
}
const pages={start,cost,journal,shopping,tools:toolPage};
render=function(){if(pages[S.view]){M().innerHTML=rPreviewBar()+pages[S.view]();bindCommon();updProg()}else oldRender();enhance()};
updProg=function(){const owned=catalogs.filter(p=>access(p.key)).flatMap(p=>p.db);const n=owned.filter(f=>isVd(f.id)).length;const pf=$("pf");if(pf)pf.style.width=(owned.length?100*n/owned.length:0)+"%"};
const origNav=updNav;updNav=function(){origNav();document.querySelectorAll(".ni").forEach(el=>el.setAttribute("aria-current",el.classList.contains("on")?"page":"false"))};
document.addEventListener("click",e=>{const b=e.target.closest?.("[data-fdl]");if(!b)return;const a=b.dataset.fdl,id=b.dataset.id,i=Number(b.dataset.index);
 if(a==="formula"){openFormula(id);return}
 if(a==="theme"){const t=document.documentElement.dataset.theme==="light"?"dark":"light";document.documentElement.dataset.theme=t;localStorage.setItem("fdl2:theme",t);return}
 if(a==="install"){openInst();return}if(a==="login"){_fapExitPreviewToLogin();return}
 if(a==="jump"){$("fdl-"+b.dataset.target)?.scrollIntoView({block:"start",behavior:"smooth"});return}
 if(a==="add-ingredients"){const x=findFormula(id);if(!x||!canRead(x.p,x.f)||!profile())return;const list=get("shopping",[]);for(const q of x.f.formula||[]){const name=String(q[0]);if(!list.some(y=>y.name===name))list.push({name,done:false})}put("shopping",list.slice(0,300));go("shopping");return}
 if(a==="reset-steps"){put("steps:"+id,[]);render();return}
 if(a==="legal-done"){if(!access("leg"))return;const c=get("legal",[]);put("legal",c.includes(id)?c.filter(x=>x!==id):[...c,id]);render();return}
 if(a==="journal-delete"||a==="shopping-delete"){const key=a==="journal-delete"?"journal":"shopping";put(key,get(key,[]).filter((_,j)=>j!==i));render();return}
 if(["home","search","start","cost","journal","shopping","tools","gloss","supp","legal"].includes(a))go(a);
});
document.addEventListener("change",e=>{const b=e.target;if(b.dataset.fdlCheck==="step"){const x=findFormula(b.dataset.id);if(!x||!canRead(x.p,x.f))return;const k="steps:"+b.dataset.id,i=Number(b.dataset.index),c=get(k,[]);put(k,b.checked?[...new Set([...c,i])]:c.filter(n=>n!==i))}else if(b.dataset.fdlCheck==="shopping"){const list=get("shopping",[]);if(list[Number(b.dataset.index)]){list[Number(b.dataset.index)].done=b.checked;put("shopping",list)}}});
document.addEventListener("submit",e=>{const f=e.target;if(!["fdl-cost","fdl-journal","fdl-shopping"].includes(f.id))return;e.preventDefault();const d=new FormData(f);
 if(f.id==="fdl-cost"){const v=Number(d.get("vol")),total=["raw","pack","other"].reduce((n,k)=>n+Number(d.get(k)),0);if(!(v>0)||!Number.isFinite(total))return;const brl=x=>x.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});$("fdl-cost-out").textContent="Custo total: "+brl(total)+" · Por litro: "+brl(total/v);return}
 if(!profile()){alert("Entre com seu e-mail de compra para salvar.");return}
 if(f.id==="fdl-journal"){const name=String(d.get("name")).trim(),note=String(d.get("note")).trim();if(!name||!note)return;put("journal",[{name,note,date:new Date().toLocaleDateString("pt-BR")},...get("journal",[])].slice(0,100))}
 else{const name=String(d.get("item")).trim();if(!name)return;put("shopping",[...get("shopping",[]),{name,done:false}].slice(0,300))}
 render();
});
try{document.documentElement.dataset.theme=localStorage.getItem("fdl2:theme")||"dark"}catch{}
})();
