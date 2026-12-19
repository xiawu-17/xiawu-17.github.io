// Frame the original SVGs for the gallery. Data layers keep their source coordinates.
(() => {
 const [metro,water]=projects;
 const key='<span class="station-key">'+[
   ['#d55e00','Heat-constrained',76],['#169c83','Climate-compatible',59],
   ['#2878b5','TOD-deficient',76],['#b86aa6','Dual-disadvantaged',59]
 ].map(([c,n,k])=>'<span><i style="background:'+c+'"></i>'+n+' <em>'+k+'</em></span>').join('')+'</span>';
 const cache=new Map();
 function render(project,i) {
   const [source,caption]=project.images[i];
   if(!cache.has(source)) cache.set(source,layout(source,caption,project===metro,i)
     .catch(()=>{cache.delete(source);return figure(project.images[i],'high')}));
   return cache.get(source);
 }
 metro.layoutFigure=i=>render(metro,i);
 water.layoutFigure=i=>render(water,i);
 async function layout(source,caption,metroMap,i) {
   const response=await fetch(source);
   if(!response.ok) throw Error('SVG unavailable');
   const root=new DOMParser().parseFromString(await response.text(),'image/svg+xml').documentElement;
   if (root.localName!=='svg') throw Error('Expected SVG');
   const frame=document.createElement('span');
   const group=metroMap?['network','relationship'][i]:['priority','components'][i];
   frame.className='figure-frame '+group;
   frame.setAttribute('role','img');
   frame.setAttribute('aria-label',caption);
   const pending=[];
   // Each panel is an isolated image so repeated Matplotlib IDs never collide.
   function view(box,style='',cls=''){
     const [x,y,w,h]=box;
     root.setAttribute('viewBox',box.join(' '));
     root.setAttribute('width',w);root.setAttribute('height',h);
     const css=document.createElementNS(root.namespaceURI,'style');
     css.textContent=style;root.append(css);
     const data=new XMLSerializer().serializeToString(root);
     css.remove();
     const url=URL.createObjectURL(new Blob([data],{type:'image/svg+xml'}));
     pending.push(loadImage(url,''));
     return '<span class="view '+cls+'" style="aspect-ratio:'+w+'/'+h+';background-image:url('+url+')"></span>';
   }
   const labels='text{font-family:Arial,sans-serif!important}';
   const dots='#PathCollection_1 use{fill-opacity:.68!important;stroke-opacity:.68!important;stroke-width:1.5px}';
   const bar=(label,box)=>'<span class="score"><strong>'+label+'</strong><span class="range"><span>0</span><span class="ramp">'+view(box)+'</span><span>100</span></span></span>';
   if(group==='network'){
     frame.innerHTML=view([152,65,425,452],labels+'#text_1 text,#text_2 text{font-size:11px!important;paint-order:stroke;stroke:white;stroke-width:2px}','network-map')+key;
   } else if(group==='relationship'){
     frame.innerHTML=view([27,6,692,434],labels+'#legend_1,#text_17{display:none} #text_22 text,#text_23 text{font-size:11.8px!important;paint-order:stroke;stroke:white;stroke-width:2px} #matplotlib\\.axis_1 text,#matplotlib\\.axis_2 text{font-size:12px!important}','scatter')+key;
   } else if(group==='priority'){
     frame.innerHTML=view([92,26,444,397],labels+dots+'#legend_1,#axes_2{display:none} #text_5{transform:translate(20px,1px)} #text_5 text{font-size:11.5px!important} #patch_3{transform:translate(379.258px,296.42px) scaleX(1.78) translate(-379.258px,-296.42px)}','priority-map')+
       '<span class="water-key">'+bar('Field-check priority',[574,104,9.5,245])+
       '<span><i class="box-mark"></i>Top 10 cells</span><span><i class="line-mark"></i>Scenario boundary</span><span><i class="point-mark"></i>Historical WPdx records</span></span>';
   } else {
     const css=dots+'#text_1,#text_2,#patch_2,#patch_3{display:none}';
     frame.innerHTML='<span class="pair"><span><strong>Flood exposure</strong>'+view([33,76,317,283],css)+'</span><span><strong>Distance to a recorded water point</strong>'+view([400,76,317,283],css)+'</span></span>'+bar('Percentile',[754,118,10,191]);
   }
   await Promise.all(pending);
   return frame;
 }
 const trigger=document.getElementById('expand'), full=document.getElementById('zoom');
 trigger.addEventListener('click',event=>{
   const src=trigger.querySelector('.figure-frame');
   if(!src) return;
   event.stopImmediatePropagation();
   const panel=src.cloneNode(true);
   const holder=full.querySelector('div');
   holder.classList.remove('big');
   holder.append(panel);
   full.showModal();
   panel.onclick=()=>{
     holder.classList.toggle('big');
     holder.scrollLeft=(holder.scrollWidth-holder.clientWidth)/2;
     holder.scrollTop=(holder.scrollHeight-holder.clientHeight)/2;
   };
   full.addEventListener('close',()=>panel.remove(),{once:true});
 },true);
})();

// WUPENiCity report, pp. 6 and 9. Show the supplied layers intact with live type.
(() => {
  const study=projects.find(p=>p.id==='breaks');
  const pages=[];
  async function draw(i){
    const [url,caption]=study.images[i];
    const asset=await loadImage(url,'','high');
    const panel=document.createElement('span');
    panel.className='figure-frame field-'+(i?'time':'space');
    panel.setAttribute('role','img');
    panel.setAttribute('aria-label',caption+'. '+(i?
      'Cleaning tasks, standby, commuting and transitions, and personal needs over 24 hours at a university, office building, shopping centre, metro station and hospital.':
      'Observed resting places highlighted on floor plans of a hospital, a shopping centre and a metro station.'));
    function viewport(x,y,w,h){
      const sx=asset.naturalWidth,sy=asset.naturalHeight;
      return '<span class="field-view" style="aspect-ratio:'+w+'/'+h+';background-image:url('+url+');background-size:'+100*sx/w+'% '+100*sy/h+'%;background-position:'+100*x/(sx-w)+'% '+100*y/(sy-h)+'%"></span>';
    }
    if(!i){
      // Separate the three plans only at transparent gutters.
      const plan=(name,...rect)=>'<span class="field-plan"><strong>'+name+'</strong>'+viewport(...rect)+'</span>';
      panel.innerHTML='<span class="field-plans">'+plan('Hospital',0,0,485,595)+
        '<span class="field-pair">'+plan('Shopping centre',500,0,887,284)+plan('Metro station',500,285,887,289)+'</span></span>';
    }else{
      const labels=['University','Office building','Shopping centre','Metro station','Hospital'];
      const key=[['#acbdca','Cleaning tasks'],['#ecd178','On standby'],['#bbd8ef','Commuting and transitions'],['#a4cac4','Personal needs']];
      const ticks=[0,4,8,12,16,20,24].map(n=>'<span>'+String(n).padStart(2,'0')+':00</span>').join('');
      panel.innerHTML='<span class="field-chart"><span class="field-series"><span class="field-rows">'+
        labels.map(s=>'<span>'+s+'</span>').join('')+'</span><span class="field-plot">'+viewport(218,49,1768,877)+
        '<span class="field-hours">'+ticks+'</span></span></span><span class="field-key">'+
        key.map(([c,n])=>'<span><i style="background:'+c+'"></i>'+n+'</span>').join('')+'</span></span>';
    }
    return panel;
  }
  study.layoutFigure=i=>pages[i]??(pages[i]=draw(i).catch(e=>{delete pages[i];throw e}));
})();

// Original infrared.city exports. Each retains its own scale. The lower row
// magnifies the same portion of the railway edge within each source map.
(() => {
  const vienna=projects.find(p=>p.id==='vienna');
  const cache=[];
  const bounds=[[[38,39,1332],[54,50,1330]],[[48,50,1333],[50,57,1331]]];
  async function display(i){
    const [before,title,after]=vienna.images[i];
    const maps=await Promise.all([before,after].map(url=>loadImage(url,'','high')));
    const ranges=i?['37.00–44.56 °C','37.00–44.63 °C']:['0–13.58 m/s','0–15.00 m/s'];
    const pair=document.createElement('span');
    pair.className='figure-frame rail';
    pair.setAttribute('role','img');
    pair.setAttribute('aria-label',title+'. Existing and proposed layouts, with enlarged views along the tracks. Colour scales run from '+ranges[0]+' and '+ranges[1]+', respectively.');
    const names=['Existing layout','Proposed layout'];
    const views=maps.map((m,j)=>{
      const [left,top,side]=bounds[i][j];
      const w=side*.54,h=side*.225,x=left+side*.13,y=top+side*.35;
      const style='background-image:url('+m.getAttribute('src')+');background-size:'+m.naturalWidth/w*100+'% '+m.naturalHeight/h*100+'%;background-position:'+100*x/(m.naturalWidth-w)+'% '+100*y/(m.naturalHeight-h)+'%';
      return '<span class="rail-detail" style="'+style+'"></span>';
    });
    pair.innerHTML='<span class="rail-pair">'+maps.map((m,j)=>
      '<span class="rail-layout"><strong>'+names[j]+'</strong><span class="rail-full" style="background-image:url('+m.getAttribute('src')+')"></span><span class="rail-range">'+ranges[j]+'</span></span>'
    ).join('')+'<span class="rail-sub">Railway edge detail</span>'+views.join('')+'</span>';
    return pair;
  }
  vienna.layoutFigure=i=>cache[i]??(cache[i]=display(i).catch(e=>{delete cache[i];throw e}));
})();

// Xiaochang studio maps. The area figures belong to the proposed boundaries
// (studio presentation, slide 6), not to the wider planning zones.
(() => {
  const county=projects.find(p=>p.id==='xiaochang');
  const cache=[];
  const limits=[
    ['#4c9757','Ecological protection','58.02'],
    ['#fefe61','Permanent farmland','490.72'],
    ['#e48b8b','Urban development','42.37']
  ];
  const zones=[
    ['#4c9757','Ecological protection'],['#82c5af','Ecological control'],['#feffc4','Farmland protection'],
    [null,'Urban development'],['#e48b8b','Concentrated growth'],['#e7e7e7','Flexible expansion'],['#8dcc6e','Special uses'],
    [null,'Rural development'],['#f4b2c1','Village construction'],['#f0efbe','General agriculture'],['#bde8b3','Forestry']
  ];
  async function display(i) {
    const [url,caption]=county.images[i];
    await loadImage(url,'','high');
    const frame=document.createElement('span');
    const rows=i?zones:limits;
    frame.className='figure-frame county '+(i?'zoning':'limits');
    frame.setAttribute('role','img');
    frame.setAttribute('aria-label',caption+'. '+(i?'Farmland dominates the west and ecological zones the east. ':'The largest urban area surrounds the county seat. ')+rows.map(([,name,a])=>name+(a?' '+a+' km²':'')).join(', '));
    const key=rows.map(([c,name,a])=>c?
      '<span><i style="background:'+c+'"></i><span>'+name+(a?'<small>'+a+' km²</small>':'')+'</span></span>':
      '<strong>'+name+'</strong>').join('');
    frame.innerHTML='<span class="county-map" style="background-image:url('+url+')"></span><span class="county-key">'+key+'</span>';
    if(!i){
      const base='images/xiaochang/terrain.webp';
      // Preserve the control map if the background cannot load.
      try {
        await loadImage(base,'','high');
        const map=frame.querySelector('.county-map');
        map.style.backgroundImage='url('+url+'),url('+base+')';
        map.classList.add('with-relief');
      } catch { /* Base map is optional. */ }
    }
    return frame;
  }
  county.layoutFigure=i=>cache[i]??(cache[i]=display(i).catch(e=>{delete cache[i];throw e}));
})();

// ICC: keep the supplied cell paths, rank positions, ticks and colour scale.
// Only layout text and keys are separated for small screens.
(() => {
  const tree=projects.find(p=>p.id==='trees'), cache=[];
  async function source(url){
    const response=await fetch(url);
    if(!response.ok) throw Error('Map unavailable');
    const svg=new DOMParser().parseFromString(await response.text(),'image/svg+xml').documentElement;
    if(svg.localName!=='svg') throw Error('Missing SVG');
    return svg;
  }
  async function viewport(svg,style,box){
    const rules=document.createElementNS(svg.namespaceURI,'style');
    rules.textContent=style;
    svg.append(rules);
    if(box){
      svg.setAttribute('viewBox',box.join(' '));
      svg.setAttribute('width',box[2]); svg.setAttribute('height',box[3]);
    }
    const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml'}));
    await loadImage(url,'');
    return url;
  }
  // On the project card, omit annotations too small to read at thumbnail size.
  const cover=document.querySelector('#trees-cover img');
  async function card(){
    const svg=await source(tree.cover);
    cover.src=await viewport(svg,'[id^="scale_bar"],[id="north_arrow"],#patch_2,#patch_3{display:none}');
  }
  const observer=new IntersectionObserver(entries=>{
    if(entries.some(entry=>entry.isIntersecting)){observer.disconnect();card().catch(()=>{});}
  },{rootMargin:'450px'});
  observer.observe(cover);
  async function display(i) {
    const [url,title]=tree.images[i];
    const svg=await source(url);
    const frame=document.createElement('span');
    frame.className='figure-frame icc '+(i?'rank':'share');
    frame.setAttribute('role','img');
    frame.setAttribute('aria-label',title+'. '+(i?
      'Spearman’s rho is 0.759. Of the 479 points, 69 made both bottom-quintile lists, 44 each made only one and 322 made neither.':
      'Two maps of the same six-kilometre square in Wuhan. Darker green indicates a larger share of valid land classified as trees. Grey marks excluded cells.'));
    if(!i){
      const bar=svg.querySelector('#colourbar image').getAttributeNS('http://www.w3.org/1999/xlink','href').replace(/\s/g,'');
      const names=['Dynamic World','ESA WorldCover'];
      const urls=await Promise.all(['dynamic_world_annual_mode','worldcover_tree_share'].map(async id=>{
        const map=await source('images/icc/icc_01_'+id+'.svg');
        return viewport(map,'#scale_bar_label text,#north_arrow text{font-size:15px!important} #patch_2{transform:translateY(-17px)} @media(max-width:210px){#scale_bar_label text,#north_arrow text{font-size:23px!important} #patch_2{transform:translateY(-23px)}}');
      }));
      frame.innerHTML='<span class="icc-pair">'+urls.map((img,j)=>
        '<span><strong>'+names[j]+(j?'':' <span>(annual mode)</span>')+'</strong><span class="icc-grid" style="background-image:url('+img+')"></span></span>').join('')+'</span>'+
        '<span class="icc-scale"><span>Tree-class area (% of valid land)</span><span class="icc-strip" style="background-image:url('+bar+')"></span>'+
        '<span class="icc-ticks">'+[0,20,40,60,80,100].map(t=>'<span>'+t+'</span>').join('')+'</span></span>'+
        '<span class="icc-excluded"><i></i>Excluded</span>';
    }else{
      const groups=['both','dw_mean_probability_only','worldcover_only','neither'];
      const labels=['Both','Dynamic World only','WorldCover only','Neither'];
      const key=groups.map((id,j)=>{
        const marks=svg.querySelectorAll('#scatter_'+id+' use');
        return '<span><i style="background:'+marks[0].style.fill+'"></i>'+labels[j]+' ('+marks.length+')</span>';
      }).join('');
      const rho=svg.querySelector('#spearman_annotation text').textContent.replace('Spearman ','');
      const plot=await viewport(svg,'#legend,#x_axis_label,#y_axis_label,#spearman_annotation{display:none}text{font-size:12px!important} [id^="xtick_"] text{transform:translateY(4px)} @media(max-width:425px){text{font-size:18px!important} [id^="xtick_"] text{transform:translateY(7px)}}',[2,-9,554,373]);
      frame.innerHTML='<span class="icc-plot"><span class="icc-y">WorldCover tree-area rank</span><span class="icc-cloud" style="background-image:url('+plot+')"><span>'+rho+'</span></span>'+
        '<span class="icc-x">Dynamic World mean tree probability rank</span></span>'+
        '<span class="icc-sets"><strong>Lowest 20% of all 565 cells</strong><span>'+key+'</span></span>';
    }
    return frame;
  }
  tree.layoutFigure=i=>cache[i]??(cache[i]=display(i).catch(()=>figure(tree.images[i],'high')));
})();
