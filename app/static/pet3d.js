(function(root){
  'use strict';
  const TAU=Math.PI*2;
  const COLORS=Object.freeze({body:'#341b1c',bodyLight:'#432322',muzzle:'#df7d29',muzzleLight:'#ee9235',paw:'#d77a2c',collar:'#1478e7',tag:'#d8d5ca',eye:'#f7f5ef',pupil:'#1a1718',nose:'#101012',mouth:'#251719',tongue:'#d65a63'});
  function hexToRgb(hex){const clean=String(hex||COLORS.collar).replace('#','');if(!/^[0-9a-f]{6}$/i.test(clean))return [0.08,0.47,0.91];return [parseInt(clean.slice(0,2),16)/255,parseInt(clean.slice(2,4),16)/255,parseInt(clean.slice(4,6),16)/255];}
  function buildSphereMesh(rings=9,sectors=12){const positions=[],normals=[],indices=[],grid=[];for(let r=0;r<=rings;r++){const phi=r/rings*Math.PI,row=[];for(let s=0;s<=sectors;s++){const theta=s/sectors*TAU;row.push([Math.sin(phi)*Math.cos(theta),Math.cos(phi),Math.sin(phi)*Math.sin(theta)]);}grid.push(row);}function triangle(a,b,c){const ab=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],ac=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];let n=[ab[1]*ac[2]-ab[2]*ac[1],ab[2]*ac[0]-ab[0]*ac[2],ab[0]*ac[1]-ab[1]*ac[0]];const center=[(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3,(a[2]+b[2]+c[2])/3];if(n[0]*center[0]+n[1]*center[1]+n[2]*center[2]<0){const temp=b;b=c;c=temp;n=n.map(v=>-v);}const length=Math.hypot(...n)||1;n=n.map(v=>v/length);const start=positions.length/3;for(const p of [a,b,c]){positions.push(...p);normals.push(...n);indices.push(indices.length);}}for(let r=0;r<rings;r++)for(let s=0;s<sectors;s++){const a=grid[r][s],b=grid[r+1][s],c=grid[r][s+1],d=grid[r+1][s+1];triangle(a,b,c);triangle(c,b,d);}return {positions,normals,indices,count:indices.length};}
  function buildTorusMesh(major=.46,tube=.055,majorSegments=24,tubeSegments=6){const positions=[],normals=[],indices=[];for(let i=0;i<=majorSegments;i++){const u=i/majorSegments*TAU,cu=Math.cos(u),su=Math.sin(u);for(let j=0;j<=tubeSegments;j++){const v=j/tubeSegments*TAU,cv=Math.cos(v),sv=Math.sin(v),rad=major+tube*cv;positions.push(rad*cu,rad*su,tube*sv);normals.push(cv*cu,cv*su,sv);}}for(let i=0;i<majorSegments;i++)for(let j=0;j<tubeSegments;j++){const a=i*(tubeSegments+1)+j,b=a+tubeSegments+1;indices.push(a,b,a+1,b,b+1,a+1);}return {positions,normals,indices,count:indices.length};}
  function multiply(a,b){const out=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)out[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return out;}
  function identity(){return new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);}
  function translate(x,y,z){const m=identity();m[12]=x;m[13]=y;m[14]=z;return m;}
  function rotateX(a){const c=Math.cos(a),s=Math.sin(a);return new Float32Array([1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]);}
  function rotateY(a){const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1]);}
  function rotateZ(a){const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1]);}
  function compose(position,rotation={}){rotation=rotation||{};let m=translate(position[0],position[1],position[2]);m=multiply(m,rotateY(rotation.y||0));m=multiply(m,rotateX(rotation.x||0));m=multiply(m,rotateZ(rotation.z||0));return m;}
  function perspective(fov,aspect,near,far){const f=1/Math.tan(fov/2),nf=1/(near-far),m=new Float32Array(16);m[0]=f/aspect;m[5]=f;m[10]=(far+near)*nf;m[11]=-1;m[14]=2*far*near*nf;return m;}
  const vertexSource='attribute vec3 aPosition;attribute vec3 aNormal;uniform mat4 uViewProjection;uniform mat4 uModel;uniform vec3 uScale;varying vec3 vNormal;varying vec3 vPosition;void main(){vec3 p=aPosition*uScale;vec4 world=uModel*vec4(p,1.0);vPosition=world.xyz;vNormal=normalize(mat3(uModel)*(aNormal/uScale));gl_Position=uViewProjection*world;}';
  const fragmentSource='precision mediump float;uniform vec4 uColor;varying vec3 vNormal;varying vec3 vPosition;void main(){vec3 n=normalize(vNormal);vec3 light=normalize(vec3(-0.45,0.8,1.15));float diffuse=max(dot(n,light),0.0);vec3 viewDir=normalize(vec3(0.0,0.12,5.8)-vPosition);vec3 halfDir=normalize(light+viewDir);float shine=pow(max(dot(n,halfDir),0.0),18.0);float rim=pow(1.0-max(dot(n,viewDir),0.0),2.0);vec3 color=uColor.rgb*(0.66+0.48*diffuse)+vec3(1.0)*(shine*0.14+rim*0.045);gl_FragColor=vec4(color,uColor.a);}';
  function shader(gl,type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s;}
  function createProgram(gl){const p=gl.createProgram();gl.attachShader(p,shader(gl,gl.VERTEX_SHADER,vertexSource));gl.attachShader(p,shader(gl,gl.FRAGMENT_SHADER,fragmentSource));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));return p;}
  function uploadMesh(gl,data){const position=gl.createBuffer(),normal=gl.createBuffer(),index=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,position);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data.positions),gl.STATIC_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,normal);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data.normals),gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,index);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(data.indices),gl.STATIC_DRAW);return {position,normal,index,count:data.count};}
  function createPetScene(canvas){
    let gl;try{gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});}catch(_){gl=null;}
    if(!gl){const fallback=document.createElement('div');fallback.textContent='🐕';fallback.setAttribute('aria-label','Perro salchicha');fallback.className='pet-fallback';canvas.replaceWith(fallback);return {canvas:fallback,setAppearance(){},react(){}};}
    const program=createProgram(gl),sphere=uploadMesh(gl,buildSphereMesh()),torus=uploadMesh(gl,buildTorusMesh());
    const loc={position:gl.getAttribLocation(program,'aPosition'),normal:gl.getAttribLocation(program,'aNormal'),vp:gl.getUniformLocation(program,'uViewProjection'),model:gl.getUniformLocation(program,'uModel'),scale:gl.getUniformLocation(program,'uScale'),color:gl.getUniformLocation(program,'uColor')};
    const scene={canvas,gl,program,rotation:0,drag:null,reaction:'idle',reactionUntil:0,react(kind='happy'){this.reaction=kind;this.reactionUntil=performance.now()+1550;},setAppearance(){}};
    canvas.addEventListener('pointerdown',event=>{scene.drag={x:event.clientX,rotation:scene.rotation};canvas.setPointerCapture?.(event.pointerId);});canvas.addEventListener('pointermove',event=>{if(scene.drag)scene.rotation=scene.drag.rotation+(event.clientX-scene.drag.x)*.012;});const release=()=>{scene.drag=null;};canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);
    function drawMesh(mesh,color,position,scale,rotation,parent,alpha=1){let model=compose(position,rotation);if(parent)model=multiply(parent,model);gl.bindBuffer(gl.ARRAY_BUFFER,mesh.position);gl.enableVertexAttribArray(loc.position);gl.vertexAttribPointer(loc.position,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,mesh.normal);gl.enableVertexAttribArray(loc.normal);gl.vertexAttribPointer(loc.normal,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,mesh.index);gl.uniformMatrix4fv(loc.model,false,model);gl.uniform3f(loc.scale,scale[0],scale[1],scale[2]);const c=hexToRgb(color);gl.uniform4f(loc.color,c[0],c[1],c[2],alpha);gl.drawElements(gl.TRIANGLES,mesh.count,gl.UNSIGNED_SHORT,0);}
    function ball(color,pos,scale,rotation,parent,alpha){drawMesh(sphere,color,pos,scale,rotation,parent,alpha);}
    function draw(now){const rect=canvas.getBoundingClientRect();if(rect.width<2||rect.height<2)return;const dpr=Math.min(window.devicePixelRatio||1,2),w=Math.round(rect.width*dpr),h=Math.round(rect.height*dpr);if(canvas.width!==w||canvas.height!==h) {canvas.width=w;canvas.height=h;}gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(program);const view=translate(0,-.04,-5.7),vp=multiply(perspective(.64,w/h,.1,30),view);gl.uniformMatrix4fv(loc.vp,false,vp);
      const t=now*.001,active=now<scene.reactionUntil,playing=active&&scene.reaction==='play',excited=active&&scene.reaction!=='play';const breath=Math.sin(t*2.35)*.014,headTilt=Math.sin(t*1.1)*.025+(excited?Math.sin(t*10)*.105:0),headNod=excited?Math.sin(t*7.5)*.045:Math.sin(t*1.4)*.012,blink=(Math.sin(t*.92+1.3)>.992||excited&&Math.sin(t*10)>.93)?.13:1;const rootModel=rotateY(scene.rotation);
      ball('#8c6450',[0,-.88,-.25],[.52,.035,1.15],null,rootModel,.18);
      // Long, low dachshund body with a warm underside.
      ball(COLORS.body,[0,.02,-.43],[.55,.46+breath,1.08],null,rootModel);
      ball(COLORS.bodyLight,[0,.13,-.41],[.53,.39,1.01],null,rootModel);
      ball(COLORS.muzzle,[0,-.36,-.30],[.39,.105,.79],{x:.08},rootModel);
      ball(COLORS.body,[0,.10,.28],[.43,.43,.49],null,rootModel);
      ball(COLORS.muzzle,[0,-.20,.66],[.34,.27,.09],null,rootModel);
      // Four short, sturdy legs and orange paws.
      const stride=playing?Math.sin(t*11.5)*.23:Math.sin(t*1.5)*.012;
      for(const side of [-1,1]){
        const frontZ=.43,backZ=-1.03,frontSwing=side===-1?stride:-stride,backSwing=-frontSwing;
        ball(COLORS.bodyLight,[side*.34,-.34+Math.abs(frontSwing)*.06,frontZ],[.15,.29,.17],{x:frontSwing,z:side*.04},rootModel);
        ball(COLORS.paw,[side*.35,-.67,frontZ+.035],[.21,.13,.23],{z:frontSwing*.18},rootModel);
        ball(COLORS.bodyLight,[side*.34,-.34+Math.abs(backSwing)*.06,backZ],[.16,.29,.18],{x:backSwing,z:-side*.04},rootModel);
        ball(COLORS.paw,[side*.35,-.67,backZ-.04],[.22,.13,.24],{z:backSwing*.18},rootModel);
      }
      // Flexible tail that swishes from the hips.
      const wag=Math.sin(t*(excited?13:6.4))*(excited?.62:.38),tail=multiply(rootModel,compose([0,.19,-1.43],{y:wag,x:-.38}));
      ball(COLORS.body,[0,.10,-.18],[.14,.15,.28],{x:-.12},tail);ball(COLORS.bodyLight,[0,.25,-.40],[.12,.14,.27],{x:-.18},tail);ball(COLORS.body,[0,.39,-.61],[.095,.12,.24],{x:-.25},tail);
      // Upright head, long muzzle and floppy ears move as one articulated group.
      const head=multiply(rootModel,compose([0,.69,.43],{z:headTilt,x:headNod,y:Math.sin(t*.7)*.025}));
      ball(COLORS.body,[0,0,0],[.48,.53,.42],null,head);
      ball(COLORS.bodyLight,[0,.30,-.04],[.35,.22,.33],null,head);
      for(const side of [-1,1]){
        ball(COLORS.bodyLight,[side*.45,-.08,.02],[.18,.43,.19],{z:side*.10+Math.sin(t*2.1)*.018},head);
        ball(COLORS.muzzle,[side*.16,-.20,.36],[.18,.15,.24],{z:side*.10},head);
        ball(COLORS.eye,[side*.19,.13,.34],[.092,.105*blink,.065],null,head);
        ball(COLORS.pupil,[side*.19,.13,.399],[.046,.058*blink,.028],null,head);
        ball('#ffffff',[side*.19-.018,.157,.424],[.016,.019*blink,.01],null,head);
        ball(COLORS.muzzleLight,[side*.19,.31,.32],[.125,.035,.045],{z:-side*.08},head);
      }
      ball(COLORS.muzzle,[0,-.22,.38],[.30,.18,.38],null,head);
      ball(COLORS.muzzleLight,[0,-.34,.43],[.22,.095,.25],null,head);
      ball(COLORS.nose,[0,-.17,.72],[.18,.125,.13],null,head);
      ball(COLORS.mouth,[0,-.39,.58],[.13,.045,.045],null,head);
      ball(COLORS.tongue,[0,-.445,.61],[.07,.065,.035],null,head);
      // The blue collar and pale tag are part of the base character; outfit accessories are deferred.
      drawMesh(torus,COLORS.collar,[0,.32,.76],[.78,.74,.82],null,rootModel);
      ball(COLORS.tag,[0,.07,.91],[.08,.09,.055],null,rootModel);
    }
    scene.draw=draw;const frame=now=>{draw(now);if(canvas.isConnected)requestAnimationFrame(frame);};requestAnimationFrame(frame);return scene;
  }
  const api={COLORS,hexToRgb,buildSphereMesh,buildTorusMesh,createPetScene};root.MyPet3D=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
