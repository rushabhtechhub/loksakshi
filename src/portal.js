// Original newsroom homepage and accessible, independently linkable reading views.
let mediaMode='';
function renderPublic(){
  renderPublicBase();
  const list=allNews(),home=!activeCat&&!activeScope&&!activeDistrict&&!query&&!mediaMode;
  const ad= a=>!a?'':'<div class="ad-placement"><span class="ad-caption">जाहिरात</span>'+(a.url?'<a href="'+esc(a.url)+'" target="_blank" rel="noopener noreferrer">':'')+(a.image?'<img src="'+asset(a.image)+'" alt="'+esc(a.title)+'">':'<strong>'+esc(a.title)+'</strong>')+(a.url?'</a>':'')+'</div>';
  $('frontBanner').innerHTML=home?(ad(data.ads[0])||'<div class="paper-promo"><div><span>लोकसाक्षी</span><h2>आपल्या जिल्ह्याच्या बातम्या<br>आता डिजिटल ई-पेपरमध्ये</h2></div><button class="primary" data-page="epaper">ई-पेपर वाचा</button></div>'):'';
  $('adWingLeft').innerHTML=home?ad(data.ads[1]):'';$('adWingRight').innerHTML=home?ad(data.ads[2]):'';$('frontRightAd').innerHTML=home?ad(data.ads[3]):'';$('adSlots').innerHTML=(home?data.ads.slice(4):data.ads).map(ad).join('');

  $('quickDistricts').innerHTML=['पुणे','मुंबई शहर','ठाणे','नाशिक','नागपूर','छत्रपती संभाजीनगर','कोल्हापूर','सातारा','सोलापूर','धाराशिव'].map(d=>'<button class="'+(activeDistrict===d?'selected':'')+'" data-district="'+esc(d)+'">'+esc(d)+'</button>').join('')+'<button id="allCities" class="all-cities">सर्व ३६ जिल्हे</button>';
  $('allCities').onclick=()=>{$('district').focus();if($('district').showPicker)try{$('district').showPicker()}catch{}};
  const priority=['राजकारण','स्थानिक','शेती','क्रीडा','मनोरंजन','अर्थविश्व','शिक्षण'],other=data.cats.filter(c=>c!=='महाराष्ट्र'&&!priority.includes(c));
  $('nav').innerHTML='<button data-cat="" class="'+(home&&screen==='home'?'active':'')+'">मुख्यपृष्ठ</button>'+data.scopes.map(c=>'<button data-scope="'+esc(c)+'" class="'+(activeScope===c?'active':'')+'">'+esc(c)+'</button>').join('')+priority.filter(c=>data.cats.includes(c)).map(c=>'<button data-cat="'+esc(c)+'" class="'+(activeCat===c?'active':'')+'">'+esc(c)+'</button>').join('')+'<button data-page="epaper" class="'+(screen==='epaper'?'active':'')+'">ई-पेपर</button><button data-media="photos" class="'+(mediaMode==='photos'?'active':'')+'">फोटो</button><button data-media="videos" class="'+(mediaMode==='videos'?'active':'')+'">व्हिडिओ</button><select id="categoryMore" aria-label="अधिक बातमी विभाग"><option value="">अधिक</option>'+other.map(c=>'<option value="'+esc(c)+'" '+(activeCat===c?'selected':'')+'>'+esc(c)+'</option>').join('')+'</select>';
  $('categoryMore').onchange=e=>{const c=e.target.value;if(c){mediaMode='';activeCat=c;activeScope='';activeDistrict='';query='';$('search').value='';setScreen('home')}};
  $('highlights').classList.toggle('hidden',!home||!list.length);
  $('headlineRail').innerHTML=list.slice(4,12).map(a=>'<button class="rail-story" data-article="'+esc(a.id)+'"><span class="rail-meta">'+esc(a.category)+' <i>·</i> '+esc(a.district)+'</span><strong>'+esc(a.title)+'</strong><small>'+dateText(a.published_at)+'</small></button>').join('')||'<p class="subtle">बातम्या लवकरच.</p>';
  const lead=list[0];
  if(lead)$('featured').innerHTML='<button class="lead" data-article="'+esc(lead.id)+'"><div class="lead-body"><span class="category">'+esc(lead.category)+'</span><h3>'+esc(lead.title)+'</h3></div>'+photo(lead)+'<div class="lead-summary"><p>'+esc(lead.summary)+'</p><span class="meta">'+esc(lead.district)+' · '+dateText(lead.published_at)+'</span></div></button>';
  $('featurePair').innerHTML=list.slice(1,4).map(a=>'<button class="stacked-story" data-article="'+esc(a.id)+'"><div><span class="category">'+esc(a.category)+'</span><h3>'+esc(a.title)+'</h3><span class="meta">'+esc(a.district)+' · '+dateText(a.published_at)+'</span></div>'+photo(a)+'</button>').join('');
  $('sideStories').innerHTML=list.slice(1,5).map(a=>'<button class="side-story" data-article="'+esc(a.id)+'">'+photo(a)+'<div><span class="category">'+esc(a.category)+'</span><h3>'+esc(a.title)+'</h3></div></button>').join('')||'<p class="subtle">इतर बातम्या लवकरच.</p>';
  const issue=data.issues[0];
  $('homeIssue').innerHTML='<div class="issue-mini-icon" aria-hidden="true">ई</div><div><strong>ई-पेपर</strong><p>'+esc(issue?issue.title:'डिजिटल आवृत्त्या')+'</p><button class="more-news" '+(issue?'data-issue="'+esc(issue.id)+'"':'data-page="epaper"')+'>अंक वाचा</button></div>';
  const popular=[...data.articles].sort((a,b)=>(b.views||0)-(a.views||0)).slice(0,5);
  $('popularBox').classList.toggle('hidden',!popular.length);
  $('popularNews').innerHTML=popular.map(a=>'<button class="popular-story" data-article="'+esc(a.id)+'">'+esc(a.title)+'<small>'+Number(a.views||0).toLocaleString('mr-IN')+' वाचन</small></button>').join('');
  const photos=list.filter(a=>a.sample||a.media_mime?.startsWith('image/')),videos=list.filter(a=>a.media_mime?.startsWith('video/'));
  if(mediaMode){const items=mediaMode==='photos'?photos:videos;$('latestTitle').textContent=mediaMode==='photos'?'फोटो बातम्या':'व्हिडिओ बातम्या';$('count').textContent=items.length.toLocaleString('mr-IN')+' बातम्या';$('newsGrid').innerHTML=items.length?items.map(smallCard).join(''):'<div class="empty">या विभागात अजून बातम्या प्रकाशित झालेल्या नाहीत.</div>'}
  $('multimediaSections').innerHTML=home?[[photos,'फोटो गॅलरी','photos'],[videos,'व्हिडिओ न्यूज','videos']].filter(([a])=>a.length).map(([a,title,mode])=>'<section class="media-panel"><div class="section-header"><h2>'+title+'</h2><button data-media="'+mode+'" class="more-news">सर्व पहा</button></div><div class="topic-grid">'+a.slice(0,4).map(smallCard).join('')+'</div></section>').join(''):'';
  const sections=[...data.scopes.map(scope=>({label:scope,attr:'scope',items:list.filter(a=>a.scope===scope)})),...data.cats.filter(c=>c!=='महाराष्ट्र').map(category=>({label:category,attr:'cat',items:list.filter(a=>a.category===category)}))].filter(x=>x.items.length);
  $('topicSections').innerHTML=home?sections.map(g=>'<section class="topic-panel"><div class="section-header"><h2>'+esc(g.label)+'</h2><button class="more-news" data-'+g.attr+'="'+esc(g.label)+'">सर्व बातम्या</button></div><div class="topic-grid">'+g.items.slice(0,4).map(smallCard).join('')+'</div></section>').join(''):'';
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.media){mediaMode=d.media;activeCat='';activeScope='';activeDistrict='';query='';$('search').value='';setScreen('home',false);history.pushState({},'','/media/'+mediaMode)}else if('cat'in d||d.scope||d.district||d.page||b.id==='home'||b.id==='adminTop'||b.id==='epaperTop'){if(mediaMode){mediaMode='';renderPublic()}}},true);

function showDetail(kind,path,write=true){
  if($('dialog').open)$('dialog').close();
  screen=kind;
  ['publicMain','epaperMain','adminMain'].forEach(id=>$(id).classList.add('hidden'));
  $('detailMain').classList.remove('hidden');
  if(write&&location.pathname+location.search!==path)history.pushState({},'',path);
  window.scrollTo({top:0,behavior:'instant'});
}
function shareTools(title,url,copyId='copyDetail'){return '<div class="sharebar"><button class="secondary" id="'+copyId+'">लिंक कॉपी करा</button><a class="secondary" href="https://wa.me/?text='+encodeURIComponent(title+' '+url)+'" target="_blank" rel="noopener">WhatsApp शेअर</a><button class="secondary" onclick="window.print()">प्रिंट</button></div>'}
function bindCopy(id,url,message){$(id).onclick=async()=>{try{await navigator.clipboard.writeText(url);$(message).textContent='लिंक कॉपी झाली.'}catch{$(message).textContent='लिंक: '+url}}}
function openArticle(id,write=true){
  const a=allNews().find(x=>x.id===id),path='/news/'+encodeURIComponent(id);
  showDetail('article',path,write);
  if(!a){$('detailMain').innerHTML='<div class="empty">बातमी उपलब्ध नाही. <button class="secondary" data-page="home">मुख्यपृष्ठ</button></div>';return}
  if(!a.sample)api('/api/view','POST',{id}).catch(()=>{});
  document.title=a.title+' | '+data.settings.name;
  const media=a.media_mime?.startsWith('video/')?'<video class="article-media" controls src="'+asset(a.media)+'"></video>':a.media?'<img class="article-media" src="'+asset(a.media)+'" alt="बातमीचे छायाचित्र">':a.sample?photo(a):'';
  const related=allNews().filter(x=>x.id!==id&&x.category===a.category).slice(0,4),url=location.origin+path;
  $('detailMain').innerHTML='<div class="detail-crumb"><button data-page="home">मुख्यपृष्ठ</button><span>/</span><button data-cat="'+esc(a.category)+'">'+esc(a.category)+'</button></div><div class="article-layout"><article class="article-body detail-paper"><span class="category">'+esc(a.sample?'नमुना बातमी':a.category)+'</span><h2>'+esc(a.title)+'</h2><div class="meta">'+esc(a.district)+' · '+dateText(a.published_at)+'</div><p class="article-intro">'+esc(a.summary)+'</p>'+shareTools(a.title,url)+media+'<p class="readable">'+esc(a.body)+'</p><button class="primary" data-save="'+esc(id)+'">'+(saved.includes(id)?'✓ जतन केले':'बातमी जतन करा')+'</button><p id="detailMessage" class="formnote"></p></article><aside class="sidebar-box"><h3>संबंधित बातम्या</h3>'+(related.length?related.map(smallCard).join(''):'<p class="subtle">इतर बातम्या पहा.</p><button data-page="home" class="secondary">मुख्यपृष्ठ</button>')+'</aside></div>';
  bindCopy('copyDetail',url,'detailMessage');
}
let previewClips=[],readerPreview=false;
async function loadPreviewClips(wanted){if(!wanted||!['owner','editor'].includes(data.user.role))return [];try{return (await api('/api/admin')).clips||[]}catch{return []}}
async function openInteractiveIssue(id,page=1,write=true){
  const i=data.issues.find(x=>x.id===id);
  const want=new URLSearchParams(location.search).get('preview')==='1'&&['owner','editor'].includes(data.user.role);
  const path='/epaper/'+encodeURIComponent(id)+'/'+page+(want?'?preview=1':'');
  showDetail('reader',path,write);
  if(!i){$('detailMain').innerHTML='<div class="empty">ई-पेपर अंक उपलब्ध नाही.</div>';return}
  readerIssue=i;readerPage=page;readerZoom=1;readerPDF=null;readerPreview=!!want;
  const token=++readerRender;
  $('detailMain').innerHTML='<div class="detail-crumb"><button data-page="epaper">ई-पेपर</button><span>/</span>'+esc(i.district)+'</div><div class="epaper-reader detail-paper"><div class="reader-heading"><div><h2>'+esc(i.title)+'</h2><div class="meta">'+esc(i.district)+' · '+dateText(i.date)+'</div></div><div class="actions">'+(['owner','editor'].includes(data.user.role)?'<a class="secondary" href="/epaper/'+encodeURIComponent(id)+'/'+page+(want?'':'?preview=1')+'">'+(want?'प्रकाशित क्लिप पहा':'मसुदे तपासा')+'</a>':'')+'<a class="secondary" href="'+asset(i.pdf)+'?download=1">PDF डाउनलोड</a></div></div>'+(want?'<div class="notice">खाजगी पूर्वावलोकन · अप्रकाशित क्लिप फक्त संपादकांना दिसतात.</div>':'')+'<div class="reader-toolbar"><button class="secondary" id="readPrev">मागील</button><label>पान <select id="readPageSelect" aria-label="पान निवडा"></select></label><span id="readPage"></span><button class="secondary" id="readNext">पुढील</button><button class="secondary" id="zoomOut" aria-label="झूम कमी करा">−</button><button class="secondary" id="zoomIn" aria-label="झूम वाढवा">+</button></div><p id="readStatus" class="formnote">ई-पेपर लोड होत आहे…</p><div class="reader-layout"><div class="paper-scroll"><div class="paper-stage" id="readStage"><canvas id="readCanvas" aria-label="वृत्तपत्राचे पान"></canvas><div id="readHotspots" class="hotspots"></div></div></div><aside id="readClipList" class="reader-links"></aside></div></div>';
  try{const [doc,cs]=await Promise.all([loadPDF(i),loadPreviewClips(want)]);if(token!==readerRender||screen!=='reader')return;previewClips=cs;readerPDF=doc.pdf;readerPage=Math.max(1,Math.min(page,readerPDF.numPages));$('readPageSelect').innerHTML=Array.from({length:readerPDF.numPages},(_,i)=>'<option value="'+(i+1)+'">'+(i+1)+'</option>').join('');
  const go=n=>{readerPage=Math.max(1,Math.min(n,readerPDF.numPages));history.replaceState({},'','/epaper/'+encodeURIComponent(id)+'/'+readerPage+(want?'?preview=1':''));renderReaderPage()};
  $('readPrev').onclick=()=>go(readerPage-1);$('readNext').onclick=()=>go(readerPage+1);$('readPageSelect').onchange=e=>go(Number(e.target.value));$('zoomOut').onclick=()=>{$('readStage').style.width=(readerZoom=Math.max(1,readerZoom-.25))*100+'%'};$('zoomIn').onclick=()=>{$('readStage').style.width=(readerZoom=Math.min(3,readerZoom+.25))*100+'%'};renderReaderPage()}catch(e){if($('readStatus'))$('readStatus').textContent='PDF उघडता आला नाही: '+e.message}
}
async function renderReaderPage(){
  if(!readerPDF||!$('readCanvas'))return;const token=++readerRender,n=readerPage,can=$('readCanvas');
  $('readStatus').textContent='पान लोड होत आहे…';$('readHotspots').innerHTML='';$('readPrev').disabled=n===1;$('readNext').disabled=n===readerPDF.numPages;$('readPage').textContent='/ '+readerPDF.numPages;$('readPageSelect').value=n;
  try{const tmp=document.createElement('canvas');await pageCanvas(readerPDF,n,tmp,2600);if(token!==readerRender||screen!=='reader')return;can.width=tmp.width;can.height=tmp.height;can.getContext('2d').drawImage(tmp,0,0);
  const clips=(readerPreview?previewClips:data.clips).filter(c=>c.issue_id===readerIssue.id&&c.page===n);
  const link=c=>'/clip/'+encodeURIComponent(c.id)+(readerPreview?'?preview=1':'');
  $('readHotspots').innerHTML=clips.map(c=>clipRegions(c).map(r=>'<a class="news-hotspot" data-group="'+esc(c.id)+'" href="'+link(c)+'" target="_blank" rel="noopener" aria-label="'+esc(c.title)+'" title="'+esc(c.title)+'" style="left:'+r.x*100+'%;top:'+r.y*100+'%;width:'+r.w*100+'%;height:'+r.h*100+'%"></a>').join('')).join('');
  $('readClipList').innerHTML='<h3>या पानातील बातम्या</h3>'+(clips.length?clips.map(c=>'<a data-group="'+esc(c.id)+'" href="'+link(c)+'" target="_blank" rel="noopener"><img src="'+clipImageURL(c)+'" alt=""><div>'+esc(c.title)+(c.status==='draft'?'<small>मसुदा</small>':'')+'</div></a>').join(''):'<p class="subtle">क्लिप अद्याप उपलब्ध नाहीत.</p>');
  $('readStatus').textContent=clips.length?'बातमीवर माऊस न्या; संपूर्ण गट हायलाइट होईल. क्लिक केल्यावर स्वतंत्र क्लिप उघडेल.':'या पानावर अद्याप '+(readerPreview?'क्लिप तयार झालेल्या':'क्लिप प्रकाशित झालेल्या')+' नाहीत.';
  const highlight=(id,on)=>document.querySelectorAll('[data-group]').forEach(x=>{if(x.dataset.group===id)x.classList.toggle('group-hover',on)});
  document.querySelectorAll('[data-group]').forEach(x=>{x.addEventListener('mouseenter',()=>highlight(x.dataset.group,true));x.addEventListener('mouseleave',()=>highlight(x.dataset.group,false));x.addEventListener('focus',()=>highlight(x.dataset.group,true));x.addEventListener('blur',()=>highlight(x.dataset.group,false))});
  }catch(e){if($('readStatus'))$('readStatus').textContent='पान वाचता आले नाही. PDF डाउनलोड करून पहा.'}
}
async function openClip(id,write=true){
  const want=new URLSearchParams(location.search).get('preview')==='1'&&['owner','editor'].includes(data.user.role),path='/clip/'+encodeURIComponent(id)+(want?'?preview=1':'');
  showDetail('clip',path,write);$('detailMain').innerHTML='<div class="empty">बातमी उघडत आहे…</div>';
  let c=data.clips.find(x=>x.id===id);if(!c&&want)c=(await loadPreviewClips(true)).find(x=>x.id===id);
  if(screen!=='clip'||location.pathname!=='/clip/'+encodeURIComponent(id))return;
  if(!c){$('detailMain').innerHTML='<div class="empty">ही क्लिप प्रकाशित झालेली नाही किंवा उपलब्ध नाही. <button class="secondary" data-page="epaper">ई-पेपर</button></div>';return}
  const i=data.issues.find(x=>x.id===c.issue_id),url=location.origin+'/clip/'+encodeURIComponent(id);
  document.title=c.title+' | '+data.settings.name;
  $('detailMain').innerHTML='<div class="detail-crumb"><button data-page="epaper">ई-पेपर</button><span>/</span><a href="/epaper/'+encodeURIComponent(c.issue_id)+'/'+c.page+(want?'?preview=1':'')+'">पान '+c.page+'</a></div><article class="detail-paper clip-detail"><div class="reader-heading"><div><h2>'+esc(c.title)+'</h2><div class="meta">'+esc(i?.title||'ई-पेपर')+' · '+dateText(i?.date)+' · पान '+c.page+'</div></div><a class="primary" download href="'+clipImageURL(c)+'?download=1">क्लिप डाउनलोड</a></div>'+(c.status==='draft'?'<div class="notice">खाजगी मसुदा · प्रकाशित नाही</div><div class="sharebar"><button class="secondary" onclick="window.print()">प्रिंट</button></div>':shareTools(c.title,url))+'<img class="full-clip" src="'+clipImageURL(c)+'" alt="'+esc(c.title)+'"><p id="detailMessage" class="formnote"></p><a class="secondary" href="/epaper/'+encodeURIComponent(c.issue_id)+'/'+c.page+(want?'?preview=1':'')+'">ई-पेपरकडे परत</a></article>';
  if(c.status!=='draft')bindCopy('copyDetail',url,'detailMessage');
}

function renderPasswordSettings(){
 $('adminContent').innerHTML='<h3>पासवर्ड व्यवस्थापन</h3><div class="notice">नवीन पासवर्ड जतन केल्यावर त्या पासवर्डचे जुने सत्र बंद होईल. तो इतरांना दिसणार नाही. सध्याचा Admin पासवर्ड आवश्यक आहे.</div><form class="admin-form" id="passwordForm" autocomplete="off"><label>कोणता पासवर्ड बदलायचा?<select name="kind">'+(admin?.siteLockEnabled?'<option value="site">संपूर्ण वेबसाइटचा पासवर्ड</option>':'')+'<option value="admin">Admin Panel चा पासवर्ड</option></select></label><label>सध्याचा Admin पासवर्ड<input name="current" type="password" autocomplete="current-password" required maxlength="200"></label><label>नवीन पासवर्ड<input name="password" type="password" autocomplete="new-password" required minlength="12" maxlength="128"></label><label>नवीन पासवर्ड पुन्हा टाका<input name="confirm" type="password" autocomplete="new-password" required minlength="12" maxlength="128"></label><p class="formnote">किमान १२ अक्षरे वापरा.</p><button type="submit" class="primary">पासवर्ड बदला</button><p class="form-status" role="status"></p></form>';
 const form=$('passwordForm');form.onsubmit=async e=>{e.preventDefault();const status=form.querySelector('.form-status'),button=form.querySelector('button');const q=Object.fromEntries(new FormData(form));if(q.password!==q.confirm){status.textContent='दोन्ही नवीन पासवर्ड जुळत नाहीत.';return}button.disabled=true;status.textContent='पासवर्ड सुरक्षितपणे जतन करत आहे…';try{const r=await api('/api/password','POST',q);form.reset();alert('पासवर्ड बदलला. नवीन पासवर्डने पुन्हा प्रवेश करा.');location.href=r.unlock}catch(e){status.textContent=e.message;button.disabled=false}};
}
