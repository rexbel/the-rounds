import * as T from 'three';

/** Original public-only stage. A quiet circular deck, black void, existing public
 * doctor and kiosk. No room, walls, skyline, scanner asset or external textures.
 */
export const PUBLIC_STAGE=Object.freeze({centerX:-1.35,centerZ:-.12,radius:1.72,top:.14});
export function createPublicControlRoom(){
 const root=new T.Group();root.name='Public circular arrival stage';
 const owned=new Set(),material=(color,roughness=.65,metalness=.15)=>{const m=new T.MeshStandardMaterial({color,roughness,metalness});owned.add(m);return m},light=(color,opacity=1)=>{const m=new T.MeshBasicMaterial({color,toneMapped:false,transparent:opacity<1,opacity,depthWrite:opacity===1});owned.add(m);return m};
 const {centerX:x,centerZ:z,radius:r,top}=PUBLIC_STAGE;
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
 // Soft, texture-free contact pools; concentric meshes on the deck, no new props.
 function contact(cx,cz,rx,rz){for(let i=0;i<3;i++){const m=light(0x060b10,[.10,.11,.15][i]),o=new T.Mesh(new T.CircleGeometry(1,48),m);o.rotation.x=-Math.PI/2;o.scale.set(rx*(1-i*.22),rz*(1-i*.22),1);o.position.set(cx,top+.006+i*.001,cz);o.name='Soft contact pool';root.add(o)}}
 contact(-2.15,.04,.40,.24);contact(-.55,-.34,.64,.30);
 return {root,dispose(){root.traverse(o=>o.geometry?.dispose());for(const m of owned)m.dispose();root.clear()}};
}
export function controlRoomCamera(width,height){
 const compact=width<=760||width/height<1.05;
 return compact?{fov:48,position:[.20,3.55,8.9],target:[-1.45,-.40,.05]}:{fov:42,position:[1.6,3.15,7.9],target:[.35,1.04,-.05]};
}
