(function(){
var q=document.getElementById('ara-q'),s=document.getElementById('ara-s'),bi=document.getElementById('ara-b'),f=document.getElementById('ara-f');
if(!q)return;
var D=null,AT=null,yuk=null,V='20261219';
var HARF={'ç':'c','ğ':'g','ı':'i','ö':'o','ş':'s','ü':'u','â':'a','î':'i','û':'u','é':'e'};
function fo(x){return String(x||'').toLocaleLowerCase('tr').replace(/[çğıöşüâîûé]/g,function(c){return HARF[c]}).replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim()}
function esc(x){return String(x).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function kel(x){return x?x.split(' '):[]}
function lev1(a,b){ /* en çok 1 hata: ekleme, silme, değişme, yer değiştirme */
  if(a===b)return true;var la=a.length,lb=b.length;if(Math.abs(la-lb)>1)return false;
  var i=0;while(i<la&&i<lb&&a[i]===b[i])i++;
  if(la===lb){if(a.slice(i+1)===b.slice(i+1))return true;return a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2)}
  if(la>lb)return a.slice(i+1)===b.slice(i);return b.slice(i+1)===a.slice(i)}
function yukle(){if(yuk)return yuk;
  yuk=Promise.all([fetch('/veri/ara.json?v='+V).then(function(r){return r.json()}),fetch('/veri/ara-atlar.json?v=202611281553').then(function(r){return r.json()})]).then(function(v){
    D=v[0].map(function(x){var ft=fo(x[1]),fh=fo(x[4]),fd=fo(x[2]),fb=fo(x[5]);return {u:x[0],t:x[1],d:x[2],k:x[3],b:x[5],ham:(x[1]+' '+x[2]).toLocaleLowerCase('tr'),ft:ft,fh:fh,fd:fd,fb:fb,tk:kel(ft),hk:kel(fh),sq:ft.replace(/ /g,''),ar:(ft+' '+fh+' '+fd+' '+fb)}});
    AT=v[1].map(function(x){var ft=fo(x[0]);return {u:'/atlar/'+x[1]+'/',t:x[0],d:'At sayfası: son koşular, dereceler, jokeyler.',k:'At',b:'',ham:x[0].toLocaleLowerCase('tr'),ft:ft,fh:'',fd:'',fb:'',tk:kel(ft),hk:[],sq:ft.replace(/ /g,''),ar:ft}});
  });return yuk}
/* tek kelimenin bir sayfadaki puanı; 0 = bulunamadı */
function kelimePuan(w,x){var p=0,i,n;
  for(i=0;i<x.tk.length;i++){if(x.tk[i]===w){p=Math.max(p,40)}else if(x.tk[i].indexOf(w)===0){p=Math.max(p,32)}}
  if(!p&&x.ft.indexOf(w)>=0)p=22;
  if(!p&&w.length>=3&&x.sq.indexOf(w)>=0)p=20;
  if(p)return p;
  if(x.fh){for(i=0;i<x.hk.length;i++){if(x.hk[i]===w){p=Math.max(p,16)}else if(x.hk[i].indexOf(w)===0){p=Math.max(p,13)}}if(!p&&x.fh.indexOf(w)>=0)p=10}
  if(p)return p;
  if(x.fd.indexOf(w)>=0)return 8;
  if(x.fb&&x.fb.indexOf(w)>=0)return 4;
  if(w.length>=4){n=x.tk.concat(x.hk);for(i=0;i<n.length;i++){if(n[i].length>=3&&lev1(w,n[i]))return 6;if(n[i].length>w.length&&lev1(w,n[i].slice(0,w.length)))return 5}}
  return 0}
function popüler(){return [['/program/','Yarış programı'],['/kosular/','Koşular ve ilk 4'],['/sonuclar/','Sonuçlar ve ödemeler'],['/altili-ganyan-tahminleri/','Altılı ganyan tahminleri'],['/gunun-bankosu/','Günün bankosu'],['/yorumcu-ilk-4/','Yorumcular'],['/uzman-hesap-at-yarisi-sitesi/','Uzman hesap at yarışı sitesi'],['/performans/','Performans karnesi']]}
function ara(){
  var v=q.value.trim(),fr=fo(v),k=kel(fr);
  try{history.replaceState(null,'',v?'?q='+encodeURIComponent(v):location.pathname)}catch(e){}
  if(!v){s.innerHTML=popüler().map(function(p){return '<li><a href="'+p[0]+'"><span class="ara-tur">Popüler</span><b>'+esc(p[1])+'</b></a></li>'}).join('');bi.textContent='Aramak istediğin kelimeyi yaz. Şimdilik sık bakılan sayfalar:';return}
  bi.textContent='Aranıyor…';
  yukle().then(function(){
    var R=[],hamQ=v.toLocaleLowerCase('tr'),mod;
    var hepsi=D.concat(AT);
    if(!k.length){ /* yalnız noktalama: başlık ve açıklamada aynen ara */
      mod='ham';hepsi.forEach(function(x){if(x.ham.indexOf(hamQ)>=0)R.push([1-x.t.length/1000,x])})
    }else{
      var tam=[],kism=[];
      hepsi.forEach(function(x){var top=0,bul=0;
        k.forEach(function(w){var p=kelimePuan(w,x);if(p){top+=p;bul++}});
        if(!bul)return;
        if(k.length>1){if(x.fh.indexOf(fr)>=0)top+=60;else if(x.fd.indexOf(fr)>=0)top+=30;else if(x.fb&&x.fb.indexOf(fr)>=0)top+=20}
        if(x.ft===fr)top+=120;else if(x.ft.indexOf(fr)===0)top+=50;else if(x.sq===fr.replace(/ /g,''))top+=80;
        if(x.k!=='Arşiv'&&x.k!=='Sahip'&&x.k!=='Antrenör'&&x.k!=='Jokey'&&x.k!=='At')top+=4;
        top-=x.t.length/200;
        (bul===k.length?tam:kism).push([top,x])});
      R=tam.length?tam:kism;mod=tam.length?'tam':'kismi'}
    R.sort(function(a,b){return b[0]-a[0]});
    if(!R.length){bi.textContent='"'+v+'" için sonuç bulunamadı. Daha kısa bir kelime ya da kelimenin ilk harflerini dene.';s.innerHTML='';return}
    bi.textContent=R.length.toLocaleString('tr-TR')+' sonuç'+(mod==='kismi'?' (kelimelerin bir kısmını içeren sayfalar)':'')+(R.length>60?', ilk 60 gösteriliyor':'');
    s.innerHTML=R.slice(0,60).map(function(r){var x=r[1],ek=x.d||'';
      if(!ek&&x.b)ek=x.b.slice(0,160);
      return '<li><a href="'+x.u+'"><span class="ara-tur">'+esc(x.k)+'</span><b>'+esc(x.t)+'</b>'+(ek?'<small>'+esc(ek)+'</small>':'')+'</a></li>'}).join('')
  }).catch(function(){bi.textContent='Arama dizini yüklenemedi, sayfayı yenile.'})}
var t;q.addEventListener('input',function(){clearTimeout(t);t=setTimeout(ara,120)});
f.addEventListener('submit',function(e){e.preventDefault();ara()});
var u=new URLSearchParams(location.search).get('q');if(u)q.value=u;ara();q.focus();
window.tjkdAra=ara;
})();
