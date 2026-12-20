'use strict';
const panoView=(()=>{
 let gl,canvas,loc,img,ready=false,wasLost=false,theta=0,elev=0,fov=72,homeAngle=0;
 const root=$('pano');
 const vs='attribute vec2 vert; varying vec2 uv; void main(){uv=vert;gl_Position=vec4(vert,0.,1.);}';
 const fs='precision highp float; varying vec2 uv; uniform vec4 view; uniform sampler2D tx;void main(){vec3 v=normalize(vec3(uv.x*view.x*view.y,uv.y*view.y,1.0));float c=cos(view.w),s=sin(view.w);float t=v.y*c+v.z*s;float z=v.z*c-v.y*s;float u=fract(.5+(atan(v.x,z)+view.z)/6.2831853);float w=.5-asin(clamp(t,-1.,1.))/3.14159265;gl_FragColor=texture2D(tx,vec2(u,w));}';
 function draw(){
  if(root.hidden||!img)return;
  const width=root.clientWidth,height=root.clientHeight;
  if(!width||!height)return;
  if(!gl||!ready){
   const dim=height*1.65*72/fov;
   root.style.backgroundSize='auto '+dim+'px';
   root.style.backgroundPosition='calc(50% - '+(theta/Math.PI*dim)+'px) calc(50% + '+(elev/Math.PI*dim)+'px)';
   return;
  }
  const scale=Math.min(devicePixelRatio||1,1.75,1850/Math.max(width,height));
  const x=Math.round(width*scale),y=Math.round(height*scale);
  if(canvas.width!==x||canvas.height!==y){canvas.width=x;canvas.height=y;gl.viewport(0,0,x,y)}
  gl.uniform4f(loc,width/height,Math.tan(fov*Math.PI/360),theta,elev);
  gl.drawArrays(gl.TRIANGLES,0,3);
 }
 function init(){
  if(!img||!img.naturalWidth)return;
  root.style.backgroundImage='url(bund.jpg)';
  if(wasLost){draw();return}
  try{
   canvas=document.createElement('canvas');
   gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false,preserveDrawingBuffer:true,powerPreference:'low-power'});
   if(!gl||gl.getParameter(gl.MAX_TEXTURE_SIZE)<img.naturalWidth)throw Error('2D');
   const p=gl.createProgram();
   for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
    const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error('compile');
    gl.attachShader(p,shader);gl.deleteShader(shader)
   }
   gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('link');gl.useProgram(p);
   loc=gl.getUniformLocation(p,'view');
   const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
   gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
   const attr=gl.getAttribLocation(p,'vert');gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(attr);
   const tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D);
   if(gl.getError()!==gl.NO_ERROR)throw Error('texture');
   canvas.addEventListener('webglcontextlost',ev=>{ev.preventDefault();wasLost=true;canvas.remove();ready=false;gl=null;draw()});
   root.replaceChildren(canvas);ready=true;
  }catch{gl=null;ready=false;root.replaceChildren()}
  draw()
 }
 function show(same,index=0){
  root.hidden=false;
  if(!same){theta=homeAngle+index*2.094395;elev=.018;fov=72}
  if(!img){img=new Image();img.onload=init;img.onerror=()=>toast('파노라마를 열지 못했어요. 다른 사진으로 이동해 주세요.');img.src='bund.jpg'}
  draw()
 }
 function move(dx,dy){
  const k=Math.PI*fov/180/Math.max(1,root.clientHeight);
  theta-=dx*k;elev=clamp(elev+dy*k,-1.28,1.28);draw()
 }
 return {show,hide(){root.hidden=true},draw,move,zoom(by){fov=clamp(fov/by,32,95);draw()},pan(dt){theta+=dt*.000132;draw()},get yaw(){return theta},get using3D(){return ready}}
})();
const gallery=(()=>{
 const root=$('images'),scene=$('scene');
 let key='',current=null,img=null,base=1,offX=0,offY=0,percent=0,focal=50,seq=0,drag,points=new Map(),sep=0,oldD=1,manual=false;
 const pano=()=>key==='bund';
 const still=()=>PICS[key]?.art||['luphoto','ahnphoto','post','nanking','sincere','plaque','officeInside'].includes(key);
 const fitting=()=>document.body.classList.contains('big')||still();
 function size(){
  if(!img||!img.naturalWidth)return [0,0];
  const w=scene.clientWidth,h=scene.clientHeight,aspect=img.naturalWidth/img.naturalHeight;
  const scale=fitting()?Math.min(w/aspect,h):Math.max(w/aspect,h);
  return [Math.max(0,(scale*aspect*base-w)/2),Math.max(0,(scale*base-h)/2)]
 }
 function draw(progress=percent){
  percent=progress;
  if(pano())return;
  if(!img||!img.naturalWidth)return;
  const stillFrame=still()||document.body.classList.contains('big')||manual||motion.matches;
  const [mx,my]=size();
  const width=scene.clientWidth,height=scene.clientHeight;
  const ratio=img.naturalWidth/img.naturalHeight;
  const H=fitting()?Math.min(width/ratio,height):Math.max(width/ratio,height);
  const W=H*ratio;
  if(img._drawSize!==width+'x'+height+'-'+W+'-'+H){Object.assign(img.style,{width:W+'px',height:H+'px',left:((width-W)/2)+'px',top:((height-H)/2)+'px',position:'absolute'});img._drawSize=width+'x'+height+'-'+W+'-'+H}
  const advance=stillFrame?0:((seq%2?1:-1)*(progress-.5));
  const z=base*(1+(stillFrame?0:.025+progress*.065));
  const ox=base===1&&manual?offX:offX+(50-focal)*mx/50;
  const ay=(1+my)*.08;
  const px=clamp(ox+advance*Math.min(scene.clientWidth*.18,2*mx+scene.clientWidth*.047),-mx-scene.clientWidth*(z-base)/2,mx+scene.clientWidth*(z-base)/2);
  const py=clamp(offY+advance*ay,-my,my);
  img.style.transform='translate3d('+px+'px,'+py+'px,0) scale('+z+')';
 }
 function reset(){
  manual=false;base=1;offX=offY=0;scene.classList.remove('zoomed');points.clear();drag=null;sep=0;
 }
 function show(id,focus=50,progress=0,keep=false){
  const p=PICS[id];if(!p)return;
  let same=id===key;
  reset();key=id;focal=focus;percent=progress;
  scene.classList.toggle('pano',pano());
  scene.setAttribute('aria-label',pano()?'와이탄 360도 · 상하좌우로 드래그하여 시선을 돌리세요':p.map?'금수강남 1기 일대 지도 · 지도를 누르면 전체 코스가 열립니다':picNote(id)+' · 좌우로 밀어 사진을 넘기세요');
  $('credit').innerHTML=I(p.map?'map':pano()?'globe':p.art?'cube':'camera',17)+'<span>'+esc(picNote(id))+'</span>';
  $('zoomGroup').hidden=!!p.map;
  $('photoMode').innerHTML=I(pano()?'globe':p.map?'map':'picture',17)+(pano()?'360°':p.map?'지도':'사진');
  if(pano()){
   panoView.show(keep&&same,state.frame);root.replaceChildren();current=img=null;return
  }
  panoView.hide();
  if(same&&current&&current.isConnected){draw();return}
  seq++;const marker=seq;
  let layer=document.createElement('div');
  layer.className='photo'+(p.art?' art':still()?' arch':'');
  let before=current;current=layer;
  function swap(){
   if(marker!==seq||current!==layer){layer.remove();return}
   draw();requestAnimationFrame(()=>{layer.classList.add('show')});
   setTimeout(()=>{if(before&&current!==before)before.remove()},570)
  }
  if(p.map){
   img=null;layer.innerHTML=mapArt(id);root.append(layer);swap();
  }else{
   if(still()){
    const bg=new Image();bg.alt='';bg.className='photoBg';bg.src=p.file;layer.append(bg)
   }
   let pic=new Image();img=pic;pic.alt=picNote(id);pic.draggable=false;
   pic.decoding='async';pic.fetchPriority='high';
   pic.onload=()=>{if(!layer.isConnected)return;swap()};
   pic.onerror=()=>{layer.textContent='사진을 열지 못했습니다. 다음 장면으로 이동해 주세요.';swap()};
   layer.append(pic);root.append(layer);pic.src=p.file
  }
 }
 function zoom(by){
  pause();
  if(pano()){panoView.zoom(by);return}
  if(!img)return;
  manual=true;base=clamp(base*by,1,4.5);if(base===1)offX=offY=0;
  scene.classList.toggle('zoomed',base>1);
  const [x,y]=size();offX=clamp(offX,-x,x);offY=clamp(offY,-y,y);draw();
 }
 function bigger(){
  if(PICS[key]?.map&&!document.body.classList.contains('big')){routes();return}
  document.body.classList.toggle('big');const b=document.body.classList.contains('big');
  $('expand').innerHTML=I(b?'shrink':'expand');$('expand').setAttribute('aria-label',b?'작게 보기':'크게 보기');$('expand').title=b?'작게 보기':'크게 보기';
  $('sidebar').inert=b;$('strip').inert=b;document.querySelector('header').inert=b;reset();requestAnimationFrame(()=>{draw();panoView.draw()})
 }
 function distance(){let [a,b]=points.values();return Math.hypot(a.x-b.x,a.y-b.y)}
 scene.addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary&&e.pointerType==='mouse')return;
  points.set(e.pointerId,{x:e.clientX,y:e.clientY});scene.setPointerCapture(e.pointerId);
  if(points.size>=2){drag=null;sep=distance();oldD=1;return}
  drag={x:e.clientX,y:e.clientY,l:e.clientX,t:e.clientY,moved:false};
 });
 scene.addEventListener('pointermove',e=>{
  if(!points.has(e.pointerId))return;
  points.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(points.size>=2&&sep){const d=distance()/sep;if(d>.1){zoom(d/oldD);oldD=d}return}
  if(!drag)return;
  if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>7){if(!drag.moved)pause();drag.moved=true}
  if(!drag.moved)return;
  const dx=e.clientX-drag.l,dy=e.clientY-drag.t;drag.l=e.clientX;drag.t=e.clientY;
  if(pano())panoView.move(dx,dy);
  else if(base>1){
   let [x,y]=size();offX=clamp(offX+dx,-1.7*x,1.7*x);offY=clamp(offY+dy,-y,y);draw();
  }
 });
 scene.addEventListener('pointerup',e=>{
  points.delete(e.pointerId);const d=drag;drag=null;sep=0;
  if(!d)return;
  if(!d.moved&&PICS[key]?.map){routes();return}
  if(pano()||base>1||state.mode!=='walk')return;
  let dx=e.clientX-d.x,dy=e.clientY-d.y;
  if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(dy)*1.35){frameJump(Math.sign(-dx));return}
  if(!d.moved&&document.body.classList.contains('big')){state.play?pause():play()}
 });
 scene.addEventListener('pointercancel',e=>{points.delete(e.pointerId);drag=null;sep=0});
 scene.addEventListener('wheel',e=>{if(pano()||document.body.classList.contains('big')){e.preventDefault();zoom(e.deltaY>0?.86:1.16)}},{passive:false});
 new ResizeObserver(()=>{draw();panoView.draw()}).observe(scene);
 return {show,draw,zoom,bigger,pano,get key(){return key},get percent(){return percent}}
})();
