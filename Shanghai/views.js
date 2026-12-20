'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ico={
 walk:'<circle cx="14" cy="4" r="1.8"/><path d="M6 14l1-4 5-2 4 5h3M12 8l-2 7 5 3 1 4M10 15l-2 4-4 2"/>',
 chat:'<path d="M4 17a8 8 0 0 1-2-5.5C2 6.6 6.1 3 12 3s10 3.6 10 8.5-4.2 8.5-10 8.5a12 12 0 0 1-4-.65L3 21z"/><path d="M8 11.5h.2m3.7 0h.2m3.7 0h.2" stroke-width="2.3"/>',
 map:'<path d="M2 5l6.7-2.5L15.3 5 22 2.5V19l-6.7 2.5L8.7 19 2 21.5zM8.7 2.5V19m6.6-14v16.5"/>',
 note:'<path d="M5 4.5a2 2 0 0 1 2-2h11a1.5 1.5 0 0 1 1.5 1.5v16a1.5 1.5 0 0 1-1.5 1.5H7a2 2 0 0 1-2-2zM3 7h4m-4 5h4m-4 5h4M11 7h5m-5 4h3"/>',
 more:'<circle cx="5" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.5" fill="currentColor" stroke="none"/>',
 picture:'<rect x="2.5" y="3.5" width="19" height="17" rx="3"/><circle cx="8" cy="9" r="2"/><path d="M3 17l5-4 3 3 4.7-6 5.8 7"/>',
 video:'<rect x="2" y="5" width="14" height="14" rx="2.5"/><path d="M16 10l6-3.5v11L16 14"/>',
 expand:'<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>',
 shrink:'<path d="M4 9h5V4m6 0v5h5M4 15h5v5m11-5h-5v5"/>',
 minus:'<path d="M5 12h14"/>',plus:'<path d="M5 12h14M12 5v14"/>',
 voice:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
 save:'<path d="M5.5 5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v16L12 17l-6.5 4z"/>',
 lines:'<path d="M4 6h16M4 12h16M4 18h10"/>',
 play:'<path d="M6.5 4.5q0-1.6 1.5-.8l12 7.4q1.4.9 0 1.8L8 20.3q-1.5.8-1.5-.8z" fill="currentColor" stroke="none"/>',
 pause:'<path d="M6 4h4v16H6zm8 0h4v16h-4z" stroke="none" fill="currentColor"/>',
 prev:'<path d="M6 6v12" stroke-width="2.5"/><path d="M18.9 5.4q0-1.35-1.2-.65L8.1 11.2q-1.2.8 0 1.6l9.6 6.45q1.2.7 1.2-.65z" fill="currentColor" stroke="none"/>',
 next:'<path d="M18 6v12" stroke-width="2.5"/><path d="M5.1 5.4q0-1.35 1.2-.65l9.6 6.45q1.2.8 0 1.6l-9.6 6.45q-1.2.7-1.2-.65z" fill="currentColor" stroke="none"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.3"/><rect x="14" y="3" width="7" height="7" rx="1.3"/><rect x="3" y="14" width="7" height="7" rx="1.3"/><rect x="14" y="14" width="7" height="7" rx="1.3"/>',
 x:'<path d="M5 5l14 14M5 19L19 5"/>',
 camera:'<path d="M4.5 7h2L9 4h6l2.5 3h2A2.5 2.5 0 0 1 22 9.5v8a2.5 2.5 0 0 1-2.5 2.5h-15A2.5 2.5 0 0 1 2 17.5v-8A2.5 2.5 0 0 1 4.5 7z"/><circle cx="12" cy="13" r="4"/>',
 pin:'<path d="M20 10c0 5.2-8 12-8 12S4 15.2 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.6"/>',
 globe:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.2" ry="9.5"/><path d="M3 12h18"/>',
 check:'<path d="M4 12l5 5L20 6"/>',
 cube:'<path d="M3 6.8L12 2l9 4.8v10.4L12 22l-9-4.8zM3 6.8l9 5 9-5m-9 5V22"/>',
 info:'<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5m0-8v-.3" stroke-width="2.15"/>',
 quiet:'<path d="M3 9h4l5-4v14l-5-4H3zm13 1 5 5m0-5-5 5"/>',
 pen:'<path d="M4 16 17 3l4 4L8 20l-5 1zm10-10 4 4M4 16l4 4"/>',
 book:'<path d="M2 5c4-2 7-2 10 0 3-2 6-2 10 0v15c-4-2-7-2-10 0-3-2-6-2-10 0zm10 0v15"/>'
};
const I=(id,size=21)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true">'+ico[id]+'</svg>';
const act=(a,txt,c='',extra='')=>'<button class="'+c+'" data-act="'+a+'" '+extra+'>'+txt+'</button>';
const external=(url,text,c='source')=>'<a class="'+c+'" target="_blank" rel="noopener" href="'+esc(url)+'">'+esc(text)+'</a>';
const refs=list=>'<div class="sources">'+list.split(',').filter(Boolean).map(k=>external(SOURCES[k][1],SOURCES[k][0])).join('')+'</div>';
const picNote=k=>{let p=PICS[k];return p.map?'동네 지도 · '+p.caption:p.art?(k==='usupper'?'창작 삽화':'3D 재구성')+' · '+p.caption:p.caption+(p.year?' · '+p.year:'')};
const press=(id,val)=>$(id).setAttribute('aria-pressed',String(val));
const clamp=(val,lo,hi)=>Math.min(hi,Math.max(lo,val));
const wrap=(v,n)=>((v%n)+n)%n;
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const pathFrom=ps=>'M'+ps.map(pt=>pt.join(' ')).join('L');
const edge=type=>['secondary','tertiary'].includes(type);
const mapbase=(()=>{
 let land='',road='',line='',water='';
 for(let [t,id,name,pts] of STREETS){
  const closed=String(pts[0])===String(pts.at(-1));
  const d=pathFrom(pts);
  if(closed && ['retail','residential','park','commercial','building'].includes(t)){
   let col=String(id)==='390852879'?'#c7dec9':({retail:'#eadfca',residential:'#e5e6d9',park:'#c8ddc0',commercial:'#e8dccb',building:'#dbd8c8'})[t];
   land+='<path d="'+d+'Z" fill="'+col+'" stroke="'+(name==='陶然居'?'#90b598':'#d6d6c8')+'" stroke-width="1.15"/>';continue
  }
  const w=t==='secondary'?24:t==='tertiary'?17:t==='river'?17:6;
  const s='<path d="'+d+'" fill="none" stroke-linejoin="round" stroke-linecap="round"';
  if (t==='river')water+=s+' stroke="#b7d9df" stroke-width="'+w+'"/>';
  else{road+=s+' stroke="#d8d7c8" stroke-width="'+(w+2)+'"/>';
  line+=s+' stroke="'+(edge(t)?'#fffdf7':'#fffcf3')+'" stroke-width="'+w+'"/>';}
 }
 return '<rect x="-1300" y="-1300" width="3000" height="3000" fill="#eeede4"/>'+land+water+road+line
})();
const itinerary='M510 47L475 67L510 47L476 -43L452 -107L554 -113L452 -107L476 -43L535 103L345 170L224 212L176 185L184 226L136 294';
const mpl=(x,y,s,w=20,rotate=0,c='#526b64')=>'<text x="'+x+'" y="'+y+'" transform="rotate('+rotate+' '+x+' '+y+')" fill="'+c+'" font-size="'+w+'" font-weight="660" text-anchor="middle" stroke="#fffdf5" stroke-width="5" paint-order="stroke" stroke-linejoin="round">'+s+'</text>';
function mapSVG(i=0,variant='panel',focus=''){
 let thumb=variant==='thumb',mini=variant==='mini',art=variant==='art',detail=variant==='panel';
 let [x,y]=localStops[i].spot;
 let box=mini?((i<5)?'80 '+(y-207)+' 700 315':'-48 '+(y-207)+' 700 315'):thumb?'140 -235 625 490':art?'77 -364 710 665':'-14 -374 760 794';
 let mark=mini?1.08:art?1.08:1.18;
 let names=mini?(i===2||i===3?mpl(291,-157,'진후이난루',23,0)+mpl(595,-185,'금수강남 1기',24):mpl(300,141,'홍췐루',27,-19)+(i<5?mpl(369,16,'진후이난루',21,0)+mpl(625,70,'193호',25,0,'#994638'):mpl(366,274,'한국거리',23,0,'#516f62'))):thumb?'':mpl(203,-237,'우중루',23,-24)+mpl(589,-218,'금수강남 1기',24,0,'#2c6857')+mpl(586,-186,'锦绣江南一期',19)+mpl(329,-30,'진후이난루',21,69)+mpl(414,65,'마트 뒤',19)+mpl(625,24,'1004마트',23,0,'#9a3428')+mpl(631,50,'193호 일대',18)+mpl(322,227,'홍췐루',23,-19)+mpl(164,90,'징팅톈디',21)+mpl(153,116,'1078호',17)+mpl(232,327,'한국거리',22)+mpl(658,215,'진후이난루',19,69)+mpl(46,131,'훙신루',20,69)+mpl(256,30,'인팅루',19,70)+mpl(592,-53,'1기 상가',19)+mpl(380,-143,'정문 일대',20);
 const button=(j,a,b)=>'<g transform="translate('+a+' '+b+')"'+(detail?' role="button" class="mapJump" data-act="jump:home:'+j+'" tabindex="0" aria-label="'+localStops[j].title+'"':'')+'><circle fill="transparent" r="29"/><circle fill="#fffbf1" stroke="#b33b2e" stroke-width="4.5" r="9"/></g>';
 const marker='<g transform="translate('+x+' '+y+') scale('+mark+')"><ellipse rx="18" ry="7" fill="#572d2440"/><path d="M0 0C-8-12-23-24-23-39A23 23 0 1 1 23-39C23-24 8-12 0 0Z" stroke="#fff" fill="#b7382a" stroke-width="3"/><circle cy="-39" fill="#fffaf0" r="8"/></g>';
 const extra=mini||thumb?'':'<g transform="translate(55 -325)"><text fill="#3b5e53" font-size="18" font-weight="750" text-anchor="middle">N</text><path d="M0 7l-9 27 9-5 9 5Z" fill="#315c4f"/></g>';
 return '<svg class="mapDrawing" viewBox="'+box+'" preserveAspectRatio="xMidYMid '+(mini||thumb?'slice':'meet')+'" xmlns="http://www.w3.org/2000/svg" role="'+(detail?'group':'img')+'" aria-label="금수강남 1기와 1004마트 일대의 도로와 산책 순서">'+mapbase+'<path d="'+itinerary+'" fill="none" stroke="#bf4a39" stroke-width="'+(mini?6:4.5)+'" stroke-dasharray="5 9" stroke-linecap="round"/>'+names+localStops.slice(0,9).map((o,j)=>button(j,...o.spot)).join('')+extra+'<g pointer-events="none">'+marker+'</g></svg>';
}
const mapID={gateMap:2,bookMap:3,bedMap:2,martMap:0};
const mapArt=id=>{
 const [title,sub,ref]=landmarks[id];
 return '<div class="mapArt"><div class="mapPaper">'+mapSVG(mapID[id],'art',id)+'</div><div class="mapMemo"><span>'+esc(ref)+'</span><b>'+esc(title)+'</b><small>'+esc(sub)+'</small></div><span class="attrib">© OpenStreetMap contributors · 표식은 일대 기준</span></div>'
};
const thumb=(p,cls='',lazy=true)=>PICS[p].map?'<span class="mapThumb '+cls+'">'+mapSVG(mapID[p],'thumb')+'</span>':'<img class="'+cls+'" alt="" draggable="false" '+(lazy?'loading="lazy"':'')+' decoding="async" src="'+(lazy&&cls!=='fullPhoto'?'thumbs/'+p+'.jpg':PICS[p].file)+'">';
