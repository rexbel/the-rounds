import * as T from 'three';

/** Original public-only stage. A quiet circular deck, black void, existing public
 * doctor and kiosk, with one warm overhead lamp. No room, walls, skyline, scanner asset or external textures.
 */
export const PUBLIC_STAGE=Object.freeze({centerX:-1.35,centerZ:-.12,radius:1.72,top:.14});
export function createPublicControlRoom(){
 const root=new T.Group();root.name='Public circular arrival stage';
 const owned=new Set(),material=(color,roughness=.65,metalness=.15)=>{const m=new T.MeshStandardMaterial({color,roughness,metalness});owned.add(m);return m},light=(color,opacity=1)=>{const m=new T.MeshBasicMaterial({color,toneMapped:false,transparent:opacity<1,opacity,depthWrite:opacity===1});owned.add(m);return m};
 const {centerX:x,centerZ:z,radius:r,top}=PUBLIC_STAGE;
 const trailMaterials=[];
 const dark=material(0x161c20,.56,.35),floor=material(0x303b42,.52,.24),brass=material(0xa1855c,.38,.7);
 function cylinder(rt,rb,h,y,m,name){const o=new T.Mesh(new T.CylinderGeometry(rt,rb,h,128),m);o.position.set(x,y,z);o.name=name;root.add(o);return o}
 function ring(inner,outer,y,m,name){const o=new T.Mesh(new T.RingGeometry(inner,outer,128),m);o.rotation.x=-Math.PI/2;o.position.set(x,y,z);o.name=name;root.add(o);return o}
 cylinder(r,r-.08,.13,top-.077,dark,'Circular base');
 cylinder(r-.04,r-.04,.024,top-.012,floor,'Matte circular deck');
 ring(r-.055,r-.010,top+.002,brass,'Brass edge');
 ring(r-.076,r-.054,top+.004,light(0x72cfe0),'Cyan illuminated edge');
 ring(r-.135,r-.076,top+.003,light(0x40a9ca,.16),'Inner soft edge');
 ring(r-.19,r-.136,top+.003,light(0x40a9ca,.06),'Inner glow falloff');
 ring(r+.002,r+.045,top-.024,light(0x3c9aaa,.18),'Outer illuminated rim');
 ring(r+.045,r+.1,top-.03,light(0x3c9aaa,.07),'Outer glow falloff');
 ring(r-.29,r-.282,top+.002,light(0xc5af80,.38),'Fine warm inlaid ring');
 // Actual cyan tile gaps are thin flat strips conservatively clipped to the disc.
 // A few short arc trails stay inside the deck, with intensity driven by turn speed.
 const seamMat=light(0x55cce8,.48),seamGlow=light(0x2e9cb8,.11),limit=r-.24;
 function seam(axis,k,half,m,y){const extent=Math.sqrt(Math.max(0,limit*limit-(Math.abs(k)+half)**2));if(extent<=0)return;
  const o=new T.Mesh(new T.PlaneGeometry(axis==='x'?extent*2:half*2,axis==='x'?half*2:extent*2),m);
  o.rotation.x=-Math.PI/2;o.position.set(x+(axis==='x'?0:k),y,z+(axis==='x'?k:0));o.name='Clipped blue tile gap';root.add(o);
 }
 for(let k=-1.12;k<=1.13;k+=.56)for(const axis of ['x','z']){seam(axis,k,.008,seamMat,top+.005);seam(axis,k,.035,seamGlow,top+.004)}
 for(let i=0;i<5;i++){const m=light(i%2?0x7ae3ff:0x3fb4dc,.22);trailMaterials.push(m);const a=new T.Mesh(new T.RingGeometry(r-.235-i*.028,r-.215-i*.028,64,1,i*1.17,.47+i*.034),m);a.rotation.x=-Math.PI/2;a.position.set(x,top+.008,z);a.name='Clipped cyan energy trail';root.add(a)}
 // Original thin suspended circular luminaire. The same cyan deck remains untouched.
 const lampY=3.9, lampM=light(0xffd193);lampM.side=T.DoubleSide;
 const lampGlow=light(0xffbf73,.18);lampGlow.side=T.DoubleSide;
 brass.side=T.DoubleSide;ring(.69,.90,lampY,brass,'Overhead brass housing');
 ring(.72,.86,lampY-.025,lampM,'Overhead warm luminous aperture');
 ring(.72,.86,lampY+.009,lampM,'Overhead warm luminous upper edge');
 ring(.66,.90,lampY-.045,lampGlow,'Overhead subtle glow');
 // Soft, texture-free contact pools; concentric meshes on the deck.

 function contact(cx,cz,rx,rz){for(let i=0;i<3;i++){const m=light(0x060b10,[.10,.11,.15][i]),o=new T.Mesh(new T.CircleGeometry(1,48),m);o.rotation.x=-Math.PI/2;o.scale.set(rx*(1-i*.22),rz*(1-i*.22),1);o.position.set(cx,top+.006+i*.001,cz);o.name='Soft contact pool';root.add(o)}}
 contact(-2.15,.04,.40,.24);contact(-.55,-.34,.64,.30);
 const lampParts=root.children.filter(o=>o.name.startsWith('Overhead')).map(o=>[o,o.position.y-lampY]);
 const pivot=new T.Group();pivot.name='Public stage turntable';pivot.position.set(x,0,z);
 for(const o of [...root.children])if(!o.name.startsWith('Overhead')){o.position.x-=x;o.position.z-=z;pivot.add(o)}
 root.add(pivot);
 function mount(obj,px,py,pz){obj.position.set(px-x,py,pz-z);pivot.add(obj)}
 return {root,pivot,mount,setAngle(angle,speed=0,reduced=false){pivot.rotation.y=angle;for(const m of trailMaterials)m.opacity=reduced?.15:.22+Math.min(.43,Math.abs(speed)*.12)},placeLamp(width,height){const y=overheadLampY(width,height);for(const [o,offset] of lampParts)o.position.y=y+offset;return y},dispose(){for(const child of [...pivot.children])if(!child.userData.entryBorrowed)child.geometry?.dispose();for(const [o] of lampParts)o.geometry.dispose();for(const m of owned)m.dispose();pivot.clear();root.clear()}};
}
export function controlRoomCamera(width,height){
 const compact=width<=760||width/height<1.05;
 return compact?{fov:48,position:[.20,3.55,8.9],target:[-1.45,-.40,.05]}:{fov:42,position:[1.6,3.15,7.9],target:[.35,1.04,-.05]};
}

/** Procedurally typeset original wordmark above the stage; its semantic equivalent
 * stays in accessible HTML. The graphic is transparent, on an invisible angled plane.
 */
export const PUBLIC_WORDMARK_LAYOUT=Object.freeze({width:5.0,height:1.15,rotationY:-.14});
export function overheadLampY(width,height){return width<=760||width/height<1.05?3.32:3.9}
export function wordmarkPlacement(width,height){const compact=width<=760||width/height<1.05;return compact?{position:[-1.75,2.68,-2.45],scale:.66}:{position:[-1.65,3.30,-2.60],scale:1.08}}
export function createPublicWordmark(){
 const canvas=document.createElement('canvas');canvas.width=2640;canvas.height=608;const ctx=canvas.getContext('2d');
 const gold='#e7c284',soft='#d8be94';ctx.shadowColor='rgba(255,181,91,.32)';ctx.shadowBlur=18;ctx.strokeStyle=gold;ctx.fillStyle=gold;ctx.lineWidth=7;
 ctx.fillRect(1305,42,30,94);ctx.fillRect(1273,74,94,30);
 function tracked(text,font,y,spacing,color){ctx.font=font;ctx.textBaseline='middle';ctx.fillStyle=color;const chars=Array.from(text),advance=chars.map(c=>ctx.measureText(c).width),total=advance.reduce((a,b)=>a+b,0)+spacing*(chars.length-1);let x=(canvas.width-total)/2;for(let i=0;i<chars.length;i++){ctx.fillText(chars[i],x,y);x+=advance[i]+spacing}}
 tracked('THE ROUNDS / AFTER HOURS','600 136px Arial, sans-serif',278,19,gold);
 ctx.lineWidth=2;ctx.shadowBlur=10;ctx.beginPath();ctx.moveTo(275,423);ctx.lineTo(690,423);ctx.moveTo(1950,423);ctx.lineTo(2365,423);ctx.stroke();
 tracked('INTERACTIVE CLINICAL PRODUCT PORTFOLIO','600 44px Arial, sans-serif',423,6,soft);
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;const material=new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,toneMapped:false});
 const mesh=new T.Mesh(new T.PlaneGeometry(PUBLIC_WORDMARK_LAYOUT.width,PUBLIC_WORDMARK_LAYOUT.height),material);mesh.name='Public original title wordmark';mesh.rotation.y=PUBLIC_WORDMARK_LAYOUT.rotationY;
 return {mesh,place(width,height){const spec=wordmarkPlacement(width,height);mesh.position.set(...spec.position);mesh.scale.setScalar(spec.scale)},dispose(){mesh.geometry.dispose();material.dispose();texture.dispose()}}
}
