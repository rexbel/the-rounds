import * as T from 'three';

/** Original, unbranded procedural arrival stage. No external artwork or textures.
 * Only the existing public clinician and directory model are mounted by entry-experience.
 */
export function createPublicControlRoom(){
 const root=new T.Group();root.name='Public control room';
 const owned=new Set(),material=(color,roughness=.52,metalness=.12)=>{const m=new T.MeshStandardMaterial({color,roughness,metalness});owned.add(m);return m},light=color=>{const m=new T.MeshBasicMaterial({color,toneMapped:false});owned.add(m);return m};
 const floor=material(0x253d50,.46,.25),joint=material(0x0d2337,.68,.1),frame=material(0x253848,.45,.4),deck=material(0x3c596d,.43,.18),cyan=light(0x54c3dd),warm=light(0xe8c995),glass=new T.MeshStandardMaterial({color:0x5790b4,transparent:true,opacity:.15,roughness:.24,metalness:.25,depthWrite:false});owned.add(glass);
 const box=(w,h,d,x,y,z,m)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);root.add(o);return o};
 box(15,.20,12,0,-.13,-2.2,joint);
 for(let x=-7;x<=7;x++)for(let z=-7;z<=3;z++){const glow=(z===1&&x%3===0)||(x===-4&&z%3===0);box(.979,.06,.979,x,-.002,z,floor);if(glow)box(.84,.012,.022,x,.035,z+.44,cyan)}
 for(const x of [-6,-3,0,3,6]){box(.075,3.7,.10,x,1.85,-3.55,frame);box(.06,.035,.04,x+.12,3.36,-3.43,cyan)}
 for(const y of [.1,3.7])box(13,.10,.13,0,y,-3.55,frame);
 box(13,3.6,.035,0,1.85,-3.62,glass);
 // Abstract distant city shapes deliberately generic, not a real skyline.
 const distant=material(0x172b41,.8,0),windowMat=light(0x385f83);
 for(let n=0;n<11;n++){const x=-10+n*1.8,h=1.3+((n*7)%5)*.43;box(1.1,h,.55,x,h/2-1,-5.6,distant);for(let y=.25;y<h-.1;y+=.45)box(.50,.035,.016,x,y-1,-5.30,windowMat)}
 for(let i=0;i<5;i++){box(.13,3.5,.13,-6,1.75,-2.3+i*1.25,frame);box(.08,.035,1.04,-5.84,3.35,-2.3+i*1.25,cyan)}
 box(3.7,.14,2.35,-1.55,.05,.18,deck);for(const z of [-.98,1.34])box(3.6,.025,.032,-1.55,.135,z,cyan);
 box(.035,.024,2.32,-3.38,.135,.18,cyan);box(.035,.024,2.32,.28,.135,.18,warm);
 // Accent line at foot of windows adds depth without claiming real facility layout.
 box(12,.035,.06,0,.13,-3.43,warm);
 return {root,dispose(){root.traverse(o=>o.geometry?.dispose());for(const m of owned)m.dispose();root.clear()}};
}
export function controlRoomCamera(width,height){
 const compact=width<=760||width/height<1.05;
 return compact?{fov:48,position:[.20,3.55,8.9],target:[-1.45,-.40,.05]}:{fov:42,position:[1.6,3.15,7.9],target:[.35,1.04,-.05]};
}
