/** Optional reception seating replacement: two existing west seating footprints.
 * Prepare validates both authored roles and every original target/retained triangle
 * before any original index buffers are altered. */
import * as T from 'three';
export const RECEPTION_SEATING='/models/d4-reception-seating.glb';
const SOURCE=[
 ['Upholstery_green__merged_geometry','Upholstery green',[752,752,1504],['1a67c492','30d181f2','8a97409d']],
 ['Upholstery_light__merged_geometry','Upholstery light',[376,376,788],['329351a1','4853f8d1','9f5b2e99'],[376,376,752],['329351a1','4853f8d1','ae72384d']]
];
export const OLD_RECEPTION_SEATING_FACES=2256;
const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
const zone=v=>v.x>=-11.34&&v.x<=-10.24&&v.y>=.29&&v.y<=1.32?(Math.abs(v.z+3.3)<=1.46?0:Math.abs(v.z+7.4)<=1.46?1:2):2;
function streams(mesh){const g=mesh.geometry,p=g.attributes.position,idx=g.index;assert(p&&idx&&idx.count%3===0&&!g.groups.length,'incompatible original geometry');const counts=[0,0,0],hash=[2166136261,2166136261,2166136261],retained=[];for(let i=0;i<idx.count;i+=3){const ids=[0,1,2].map(j=>idx.getX(i+j)),vs=ids.map(j=>new T.Vector3().fromBufferAttribute(p,j).applyMatrix4(mesh.matrixWorld)),zs=vs.map(zone);assert(zs.every(z=>z===zs[0]),'seat boundary crosses original triangle');const k=zs[0];counts[k]++;if(k===2)retained.push(...ids);for(let j=0;j<3;j++)for(const n of [ids[j],...vs[j].toArray().map(n=>Math.round(n*100000))])hash[k]=Math.imul(hash[k]^n,16777619)>>>0}return{counts,hash:hash.map(n=>n.toString(16).padStart(8,'0')),retained}}
const disposed=new WeakSet();
export function disposeReceptionSeating(asset){if(!asset?.scene||disposed.has(asset.scene))return;disposed.add(asset.scene);const seen=new Set();asset.scene.traverse(o=>{for(const item of [o.geometry,...(Array.isArray(o.material)?o.material:[o.material])]){if(!item||seen.has(item))continue;seen.add(item);if(item.isMaterial)for(const v of Object.values(item))if(v?.isTexture&&!seen.has(v)){seen.add(v);v.dispose()}item.dispose?.()}})}
// Exact authored donor contract will be populated from the two fitted assets.
const DONOR={
  "A-front|D4 Poly Haven modern chair oak frame": {
    "name": "D4_authored_reception_chair_shared_source",
    "parent": "D4_reception_seat_A_front",
    "material": "D4 Poly Haven modern chair oak frame",
    "vertices": 3884,
    "triangles": 5608,
    "min": [
      -11.24952125400305,
      0.08,
      -3.13556187659502
    ],
    "max": [
      -10.33631600767374,
      0.8972620140650541,
      -2.3644381234049794
    ],
    "z": -3.3,
    "texture": true
  },
  "A-front|D4 Poly Haven modern chair leather upholstery": {
    "name": "D4_authored_reception_chair_shared_source_1",
    "parent": "D4_reception_seat_A_front",
    "material": "D4 Poly Haven modern chair leather upholstery",
    "vertices": 1967,
    "triangles": 3308,
    "min": [
      -11.26368399232626,
      0.406278494510916,
      -3.083690339028835
    ],
    "max": [
      -10.361636486947537,
      1.0414809333422455,
      -2.413199246227741
    ],
    "z": -3.3,
    "texture": true
  },
  "A-back|D4 Poly Haven modern chair oak frame": {
    "name": "D4_authored_reception_chair_shared_source",
    "parent": "D4_reception_seat_A_back",
    "material": "D4 Poly Haven modern chair oak frame",
    "vertices": 3884,
    "triangles": 5608,
    "min": [
      -11.24952125400305,
      0.08,
      -4.23556187659502
    ],
    "max": [
      -10.33631600767374,
      0.8972620140650541,
      -3.464438123404979
    ],
    "z": -3.3,
    "texture": true
  },
  "A-back|D4 Poly Haven modern chair leather upholstery": {
    "name": "D4_authored_reception_chair_shared_source_1",
    "parent": "D4_reception_seat_A_back",
    "material": "D4 Poly Haven modern chair leather upholstery",
    "vertices": 1967,
    "triangles": 3308,
    "min": [
      -11.26368399232626,
      0.406278494510916,
      -4.183690339028835
    ],
    "max": [
      -10.361636486947537,
      1.0414809333422455,
      -3.5131992462277406
    ],
    "z": -3.3,
    "texture": true
  },
  "B-front|D4 Poly Haven modern chair oak frame": {
    "name": "D4_authored_reception_chair_shared_source",
    "parent": "D4_reception_seat_B_front",
    "material": "D4 Poly Haven modern chair oak frame",
    "vertices": 3884,
    "triangles": 5608,
    "min": [
      -11.24952125400305,
      0.08,
      -7.235561876595021
    ],
    "max": [
      -10.33631600767374,
      0.8972620140650541,
      -6.46443812340498
    ],
    "z": -7.4,
    "texture": true
  },
  "B-front|D4 Poly Haven modern chair leather upholstery": {
    "name": "D4_authored_reception_chair_shared_source_1",
    "parent": "D4_reception_seat_B_front",
    "material": "D4 Poly Haven modern chair leather upholstery",
    "vertices": 1967,
    "triangles": 3308,
    "min": [
      -11.26368399232626,
      0.406278494510916,
      -7.183690339028836
    ],
    "max": [
      -10.361636486947537,
      1.0414809333422455,
      -6.5131992462277415
    ],
    "z": -7.4,
    "texture": true
  },
  "B-back|D4 Poly Haven modern chair oak frame": {
    "name": "D4_authored_reception_chair_shared_source",
    "parent": "D4_reception_seat_B_back",
    "material": "D4 Poly Haven modern chair oak frame",
    "vertices": 3884,
    "triangles": 5608,
    "min": [
      -11.24952125400305,
      0.08,
      -8.33556187659502
    ],
    "max": [
      -10.33631600767374,
      0.8972620140650541,
      -7.56443812340498
    ],
    "z": -7.4,
    "texture": true
  },
  "B-back|D4 Poly Haven modern chair leather upholstery": {
    "name": "D4_authored_reception_chair_shared_source_1",
    "parent": "D4_reception_seat_B_back",
    "material": "D4 Poly Haven modern chair leather upholstery",
    "vertices": 1967,
    "triangles": 3308,
    "min": [
      -11.26368399232626,
      0.406278494510916,
      -8.283690339028835
    ],
    "max": [
      -10.361636486947537,
      1.0414809333422455,
      -7.613199246227741
    ],
    "z": -7.4,
    "texture": true
  }
};
export function validateReceptionSeating(asset,{textures=true}={}){try{const root=asset?.scene;assert(root?.isObject3D,'missing seating');root.updateMatrixWorld(true);const seen=new Set();let triangles=0;root.traverse(o=>{assert(!o.isCamera&&!o.isLight&&!o.isSkinnedMesh&&!o.isInstancedMesh,'invalid seating object');if(!o.isMesh)return;const key=o.parent?.userData?.role+"|"+o.material?.name,r=DONOR[key],g=o.geometry,m=o.material;assert(r&&!seen.has(key)&&o.name===r.name&&o.parent.name===r.parent&&m?.name===r.material,'wrong seating mesh');seen.add(key);assert(g?.attributes?.position&&g.attributes.normal&&g.index?.count/3===r.triangles&&g.attributes.position.count===r.vertices,'wrong seat geometry');assert(m.isMeshStandardMaterial&&!m.transparent&&m.depthWrite,'wrong seating material');if(textures&&r.texture)assert(m.map?.isTexture,'missing seating texture');const box=new T.Box3().setFromObject(o);for(const [actual,expected] of [[box.min.toArray(),r.min],[box.max.toArray(),r.max]])assert(actual.every((n,i)=>Number.isFinite(n)&&Math.abs(n-expected[i])<.015),'wrong seat bounds');assert(box.min.x>=-11.28&&box.max.x<=-10.32&&box.min.y>=.07&&box.max.y<=1.21&&box.min.z>=r.z-1.375&&box.max.z<=r.z+1.375,'outside seat proxy');triangles+=r.triangles});assert(seen.size===Object.keys(DONOR).length&&seen.size>0,'incomplete seating roles');return{ok:true,triangles}}catch(e){return{ok:false,reason:e.message}}}
export async function loadReceptionSeating(loader,timeoutMs=5000){let expired=false,timer;const timeout=new Promise(resolve=>timer=setTimeout(()=>{expired=true;resolve(null)},timeoutMs));const request=Promise.resolve().then(()=>loader.loadAsync(RECEPTION_SEATING)).then(asset=>{if(expired||!validateReceptionSeating(asset).ok){disposeReceptionSeating(asset);return null}return asset}).catch(()=>null);const result=await Promise.race([request,timeout]);clearTimeout(timer);return result}
export function prepareReceptionSeating(hospital,asset,options){const donor=validateReceptionSeating(asset,options);if(!donor.ok)return donor;try{assert(hospital?.isObject3D,'missing hospital');hospital.updateMatrixWorld(true);const rows=[];for(const [name,material,count,hash,altCount,altHash] of SOURCE){const found=[];hospital.traverse(o=>{if(o.isMesh&&o.name===name)found.push(o)});assert(found.length===1,'missing source seat batch');const mesh=found[0];assert(mesh.material?.name===material,'wrong source material');const s=streams(mesh);const matches=(c,h)=>c&&h&&s.counts.every((n,i)=>n===c[i]&&s.hash[i]===h[i]);assert(matches(count,hash)||matches(altCount,altHash),'original seat stream mismatch');rows.push({mesh,retained:s.retained,counts:s.counts,hash:s.hash})}assert(rows.reduce((n,r)=>n+r.counts[0]+r.counts[1],0)===OLD_RECEPTION_SEATING_FACES,'retirement count mismatch');let applied=false;return{ok:true,triangles:donor.triangles,retired:rows.map(({mesh,counts,hash})=>({name:mesh.name,counts,hash})),apply(scene){assert(!applied,'already applied');applied=true;for(const row of rows){const prior=row.mesh.geometry;const next=prior.clone();next.setIndex(row.retained);next.clearGroups();row.mesh.geometry=next;prior.dispose()}asset.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});scene.add(asset.scene)}}}catch(e){return {ok:false,reason:e.message}}}
