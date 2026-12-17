(() => {
 const root=document.querySelector('#estrutura'); if(!root)return;
 const data={"pilares": ["Pilares", "Recebem esforços das vigas e os transmitem aos apoios e à fundação."], "ligacoes": ["Ligações", "Conexões soldadas ou parafusadas, definidas pelo dimensionamento estrutural."], "bases": ["Chapas de base", "Transmitem esforços à fundação em conjunto com o sistema de ancoragem."], "principais": ["Vigas principais", "Recebem cargas das vigas secundárias e do sistema de piso e as transferem aos apoios."], "secundarias": ["Vigas secundárias", "Distribuem as cargas do sistema de piso para as vigas principais."], "deck": ["Steel Deck", "A chapa corrugada não aparece no modelo. A área verde indica apenas a região de instalação do sistema de laje, conforme projeto."]};
 const buttons=[...root.querySelectorAll('[data-parte]')];
 const geometry=[...root.querySelectorAll('[data-geometria]')];
 const model=root.querySelector('.estrutura__modelo');
 const title=root.querySelector('[data-titulo]');
 const description=root.querySelector('[data-descricao]');
 const reset=root.querySelector('.estrutura__reset');
 let selected=null;
 function render(key){
   const entry=data[key]; model?.classList.toggle('is-selected',!!entry);
   buttons.forEach(b=>{b.classList.toggle('is-active',b.dataset.parte===key);b.setAttribute('aria-pressed',String(b.dataset.parte===selected));});
   geometry.forEach(g=>g.classList.toggle('is-active',g.dataset.geometria===key));
   if(title) title.textContent=entry?entry[0]:'Uma estrutura. Seis componentes.';
   if(description) description.textContent=entry?entry[1]:'Selecione um componente para conhecer sua função.';
 }
 buttons.forEach(b=>{
   b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')render(b.dataset.parte);});
   b.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')render(selected);});
   b.addEventListener('click',()=>{selected=selected===b.dataset.parte?null:b.dataset.parte;render(selected);});
 });
 reset?.addEventListener('click',()=>{selected=null;render(null);});
 root.addEventListener('keydown',e=>{if(e.key==='Escape'){selected=null;render(null);}});
 render(null);
})();
