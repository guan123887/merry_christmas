// Three.js scene projected onto a transparent Canvas for software rendering.
const $=s=>document.querySelector(s),canvas=$('canvas'),ctx=canvas.getContext('2d'),
scene=new THREE.Scene(),tree=new THREE.Group(),camera=new THREE.OrthographicCamera(-1,1,1,-1,.1,10);
scene.add(tree);camera.position.z=4;camera.updateMatrixWorld();
let W,H,S,X,Y,flakes=[],sparks=[],snowing=true,drag=null,flash=0;
const rand=Math.random,tau=Math.PI*2;
function layout(){
 W=innerWidth;H=innerHeight;const d=Math.min(devicePixelRatio,2);
 canvas.width=W*d;canvas.height=H*d;canvas.style.width=W+'px';canvas.style.height=H+'px';ctx.setTransform(d,0,0,d,0,0);
 const mobile=W<=H;
 S=mobile?Math.min(.54*H,.95*W):Math.min(.8*H,.62*W);
 X=W*(mobile?.5:.673);Y=H*(mobile?.93:.906)-S;
 Object.assign($('#boxes').style,{left:X+'px',top:Y+S*1.03+'px',fontSize:S*.062+'px'});
 flakes=Array.from({length:Math.round(W*H/2700)},()=>[rand()*W,rand()*H,rand()**3*3+.55]);
}
onresize=layout;layout();
function sprite(rgb,ball=false){
 let c=document.createElement('canvas');c.width=c.height=64;
 let g=c.getContext('2d'),a=ball?g.createRadialGradient(22,16,1,32,32,32):g.createRadialGradient(32,32,0,32,32,32);
 (ball?[[0,'white'],[.15,rgb],[.64,'#220e18'],[.9,rgb],[1,'#ffdea7']]:[[0,'white'],[.11,rgb],[.32,rgb+'65'],[1,rgb+'00']]).forEach(([p,col])=>a.addColorStop(p,col));
 g.fillStyle=a;g.beginPath();g.arc(32,32,32,0,tau);g.fill();return c
}
const gold=sprite('#ffbd43'),mint=sprite('#4fffc6'),white=sprite('#eafaff'),red=sprite('#ef1734',true),bauble=sprite('#ffbc4f',true);
const layers=Array.from({length:48},()=>[]);
function point(a,r,y,size,color,kind=0){
 let v=new THREE.Vector3(Math.cos(a)*r,-y,Math.sin(a)*r);
 layers[Math.min(47,Math.floor(y*47))].push({v,size,color,kind,phase:rand()*tau})
}
// Branches with tapered sprays of needles
for(let j=0;j<18;j++){
 let y=.035+j*.048,n=14+j*2;
 for(let k=0;k<n;k++){
  let a=tau*(k+rand()*.45)/n+j*2.4,r=(.048+y*.474)*(.78+.22*rand());
  for(let i=0;i<38;i++){
   let f=rand(),u=y+.108*f+.032*rand()-.035*f**6;
   point(a+(rand()-.5)*.24,r*f,u,.005+rand()*.012,['#003b32','#006048','#008365','#19bc8a','#72fbc3'][Math.floor(f*3+rand()*1.97)]);
   if(rand()<.052)point(a,r*f,u,.012+rand()*.028,rand()<.52?mint:gold,1)
  }
  if(k%6===0&&j%2===1)point(a,r*1.01,y+.105,.025+rand()*.024,rand()>.5?red:bauble,2)
 }
}
for(let i=0;i<2500;i++){
 let t=rand(),a=t*21-1;
 point(a,.034+t*.515+rand()*.018,.027+.93*t+rand()**4*.027,.006+rand()*.019,gold,3)
}
const mat=new THREE.Matrix4(),v=new THREE.Vector3();
function glow(c,x,y,d){ctx.drawImage(c,x-d/2,y-d/2,d,d)}
function drawTree(t){
 scene.updateMatrixWorld();mat.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(tree.matrixWorld);
 for(let layer of layers){
  for(let p of layer){v.copy(p.v).applyMatrix4(mat);p.x=X+S*v.x;p.y=Y-S*v.y;p.z=v.z}
  layer.sort((a,b)=>b.z-a.z);
  for(let p of layer){
   let d=S*p.size;
   if(!p.kind){ctx.fillStyle=p.color;ctx.fillRect(p.x,p.y,d*.56,d)}
   else{
    if(p.kind===3&&p.z>-.212)continue;
    if(p.kind!==2)d*=1+.43*Math.sin(t*3+p.phase)+(p.kind===3?.7*Math.sin(t*4+p.v.y*31):0);
    glow(p.color,p.x,p.y,Math.max(1,d))
   }
  }
 }
 ctx.save();ctx.translate(X,Y);let r=S*(.06+.005*Math.sin(t*3)+.04*flash);
 glow(gold,0,0,r*5);ctx.shadowBlur=14;ctx.shadowColor='#ffbf47';
 for(let i=0;i<10;i++){
  let a=i*tau/10,b=a+tau/10;
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.sin(a)*r*(i%2?.43:1),-Math.cos(a)*r*(i%2?.43:1));
  ctx.lineTo(Math.sin(b)*r*(i%2?1:.43),-Math.cos(b)*r*(i%2?1:.43));ctx.fillStyle=i%2?'#ffbf51':'#fff4c9';ctx.fill()
 }
 ctx.restore()
}
let last=0;
function frame(ms){
 requestAnimationFrame(frame);let dt=Math.min(.06,(ms-last)/1000);if(dt<.025)return;last=ms;
 let t=ms/1000;ctx.clearRect(0,0,W,H);if(drag===null)tree.rotation.y+=dt*.15;
 drawTree(t);flash=Math.max(0,flash-dt*.55);
 if(snowing)for(let f of flakes){
  f[1]=(f[1]+dt*(12+f[2]*19))%(H+8);f[0]=(W+f[0]+dt*12*Math.sin(t+f[1]*.009))%W;
  glow(white,f[0],f[1]-4,f[2]*4)
 }
 sparks=sparks.filter(p=>p.life>0);
 for(let p of sparks){p.x+=p.dx*dt;p.y+=p.dy*dt;p.dy+=210*dt;p.life-=dt;glow(gold,p.x,p.y,16*Math.max(.01,p.life))}
}
requestAnimationFrame(frame);
canvas.onpointerdown=e=>{drag=e.clientX;canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{if(drag!==null){tree.rotation.y+=(e.clientX-drag)*5/S;drag=e.clientX}};
canvas.onlostpointercapture=()=>drag=null;
$('#snow').onclick=e=>{snowing=!snowing;e.currentTarget.style.opacity=snowing?1:.5;e.currentTarget.setAttribute('aria-pressed',snowing)};
if(!document.fullscreenEnabled)$('#full').remove();
else $('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
function burst(x,y){
 flash=1;for(let i=0;i<150;i++){let a=rand()*tau,s=rand()*230;sparks.push({x,y,dx:s*Math.cos(a),dy:s*Math.sin(a)-80,life:.5+rand()*1.5})}
}
const modal=$('dialog'),field=$('input');
function show(title,write=false){
 $('h2').textContent=title;field.hidden=field.disabled=!write;field.value='';$('#send').textContent=write?'点亮星星':'收下祝福';modal.showModal();if(write)field.focus()
}
$('#wish').onclick=()=>show('向树顶的星星许个愿',true);
$('#close').onclick=()=>modal.close();
$('form').onsubmit=e=>{
 e.preventDefault();if(field.disabled)return modal.close();
 if(!field.value.trim()){field.value='';return field.reportValidity()}
 modal.close();burst(X,Y);$('p').textContent='愿你所愿，皆有回响'
};
document.querySelectorAll('.gift').forEach((el,i)=>el.onclick=()=>{
 burst(X,Y+S);setTimeout(()=>show(['愿你每次回家，都有一盏暖灯等你。','愿你和想念的人，在下一场雪里相见。','愿新的一年，有惊喜，也有好眠。'][i]),550)
});
