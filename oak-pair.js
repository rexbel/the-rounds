/** The original trees are replaced only after both authored trees and all old
 * tree-only mesh roles have been validated. Other landscape is untouched. */
import * as T from 'three';
export const OAK_PAIR='/models/d3e-courtyard-oaks.glb';
export const OLD_TREE_FACES=26202;
const OLD_ROLES={
 landscape:[['Tree_bark_·_weathered_walnut_Landscape','Tree bark · weathered walnut',1950,1950,'550d9326','f20be1ee'],['Tree_bark_·_warm_ridge_Landscape','Tree bark · warm ridge',840,840,'9ad5eef1','5b71c5a8'],['Tree_bark_·_shaded_fissures_Landscape','Tree bark · shaded fissures',528,528,'70839efd','5bd71d20'],['Mature_courtyard_tree_west_·_Leaf_card_green','Leaf card green',3048,0,'21e56381','811c9dc5'],['Mature_courtyard_tree_east_·_Leaf_card_red','Leaf card red',0,3048,'811c9dc5','bc351a79']],
 urban:[['Tree_bark_context__merged_geometry','Tree bark context',386,0,'32a26ada','811c9dc5']],
 golden:[['Golden_bough_bark','Golden bough bark',900,408,'52cdf7e9','3c51d4e7'],['Golden_canopy_broadleaf','Golden canopy broadleaf',9216,2560,'63cd1764','b0a3791d']]
};
const assert=(c,m)=>{if(!c)throw Error(m)};
const point=(mesh,i)=>new T.Vector3().fromBufferAttribute(mesh.geometry.attributes.position,i).applyMatrix4(mesh.matrixWorld);
function faceStreams(mesh){const g=mesh.geometry,p=g.attributes.position,idx=g.index;assert(p&&idx&&idx.count%3===0&&!g.groups.length,'incompatible original mesh');const counts=[0,0],hash=[2166136261,2166136261];for(let i=0;i<idx.count;i+=3){const ids=[0,1,2].map(j=>idx.getX(i+j)),vs=ids.map(j=>point(mesh,j)),l=vs.every(v=>v.x<0),r=vs.every(v=>v.x>0);assert(l||r,'original triangle crosses split');const k=l?0:1;counts[k]++;for(let j=0;j<3;j++)for(const n of [ids[j],...vs[j].toArray().map(n=>Math.round(n*100000))])hash[k]=Math.imul(hash[k]^n,16777619)>>>0}return{counts,hash:hash.map(n=>n.toString(16).padStart(8,'0'))}}
const disposed=new WeakSet();
export function disposeOakPair(asset){if(!asset?.scene||disposed.has(asset.scene))return;disposed.add(asset.scene);const seen=new Set();asset.scene.traverse(o=>{for(const item of [o.geometry,...(Array.isArray(o.material)?o.material:[o.material])]){if(!item||seen.has(item))continue;seen.add(item);if(item.isMaterial)for(const v of Object.values(item))if(v?.isTexture&&!seen.has(v)){seen.add(v);v.dispose()}item.dispose?.()}})}
// Exact donor specifications below are authored asset-dependent.
const DONOR_ROLES={
  "east|D3e LOLIPOP Oak authored bark": {
    "name": "D3e_East_exact_source_geometry",
    "source": "Small_oak_tree__001_LOD0",
    "vertices": 333,
    "triangles": 546,
    "min": [
      6.052061152469644,
      0.09999997631213198,
      7.06953489599181
    ],
    "max": [
      6.536429653769217,
      6.489702302554633,
      7.500274851970053
    ],
    "leaf": false,
    "x": 6.4
  },
  "east|D3e LOLIPOP Oak early autumn red foliage": {
    "name": "D3e_East_exact_source_geometry_1",
    "source": "Small_oak_tree__001_LOD0",
    "vertices": 1041,
    "triangles": 671,
    "min": [
      2.9159622672360683,
      2.1595054003769434,
      3.902401900392192
    ],
    "max": [
      9.375520618683893,
      9.099999854008217,
      10.259899704095659
    ],
    "leaf": true,
    "x": 6.4
  },
  "west|D3e LOLIPOP Oak authored bark": {
    "name": "D3e_West_exact_source_geometry",
    "source": "Small_oak_tree__002_LOD0",
    "vertices": 333,
    "triangles": 546,
    "min": [
      -6.0407903485566905,
      0.10000001675506098,
      7.019356068169275
    ],
    "max": [
      -5.552922707764994,
      6.742329342564517,
      7.311189211608165
    ],
    "leaf": false,
    "x": -5.7
  },
  "west|D3e LOLIPOP Oak summer authored foliage": {
    "name": "D3e_West_exact_source_geometry_1",
    "source": "Small_oak_tree__002_LOD0",
    "vertices": 1215,
    "triangles": 787,
    "min": [
      -9.028812549865535,
      2.155672866646384,
      3.7209637877564514
    ],
    "max": [
      -3.192448299091629,
      9.099999706965832,
      10.449932514954444
    ],
    "leaf": true,
    "x": -5.7
  }
};
export function validateOakPair(asset,{textures=true}={}){try{const root=asset?.scene;assert(root?.isObject3D,'missing pair scene');root.updateMatrixWorld(true);let meshes=0,triangles=0;const roles=new Set();root.traverse(o=>{assert(!o.isCamera&&!o.isLight&&!o.isInstancedMesh&&!o.isSkinnedMesh,'invalid pair object');if(!o.isMesh)return;meshes++;const g=o.geometry,m=o.material,key=o.parent?.userData?.role+'|'+m?.name,r=DONOR_ROLES[key];assert(r&&o.name===r.name&&o.parent.userData.source_variant===r.source&&o.parent.userData.author==='LOLIPOP'&&o.parent.userData.license==='CC BY 4.0'&&o.parent.userData.source_url==='https://skfb.ly/pNwKz'&&!roles.has(key),'unexpected donor role');roles.add(key);assert(g?.index&&g.attributes.position&&g.attributes.normal&&g.attributes.uv&&!g.attributes.color&&g.index.count/3===r.triangles&&g.attributes.position.count===r.vertices,'unexpected donor geometry');assert(m.isMeshStandardMaterial&&m.metalness<.01&&!m.transparent&&m.depthWrite&&!m.vertexColors,'invalid donor PBR');if(textures)assert(m.map?.isTexture&&m.normalMap?.isTexture&&m.roughnessMap?.isTexture,'missing PBR');assert(r.leaf?Math.abs(m.alphaTest-.45)<.001&&m.side===T.DoubleSide:m.alphaTest===0&&m.side===T.FrontSide,'incorrect material mode');
 const box=new T.Box3().setFromObject(o);for(const [actual,expected] of [[box.min.toArray(),r.min],[box.max.toArray(),r.max]])assert(actual.every((v,i)=>Number.isFinite(v)&&Math.abs(v-expected[i])<.015),'unexpected donor bounds');
 const vs=Array.from({length:g.attributes.position.count},(_,i)=>point(o,i));const safe=v=>{assert(v.toArray().every(Number.isFinite),'nonfinite vertex');if(r.leaf)assert(v.y>=2.15,'leaf intersects head clearance');else if(v.y<=3.7)assert(Math.hypot(v.x-r.x,v.z-7.2)<=.25,'low bark exceeds existing proxy')};for(const v of vs)safe(v);
 if(!r.leaf)for(let i=0;i<g.index.count;i+=3){const a=[0,1,2].map(j=>vs[g.index.getX(i+j)]);for(let j=0;j<3;j++){const u=a[j],v=a[(j+1)%3];if((u.y-3.7)*(v.y-3.7)<0)safe(u.clone().lerp(v,(3.7-u.y)/(v.y-u.y)))}}
 triangles+=r.triangles});assert(meshes===4&&roles.size===4,'incomplete authored pair');return{ok:true,triangles}}catch(e){return{ok:false,reason:e.message}}}
export async function loadOakPair(loader,timeoutMs=5000){let expired=false,timer;const timeout=new Promise(resolve=>timer=setTimeout(()=>{expired=true;resolve(null)},timeoutMs));const request=Promise.resolve().then(()=>loader.loadAsync(OAK_PAIR)).then(asset=>{if(expired||!validateOakPair(asset).ok){disposeOakPair(asset);return null}return asset}).catch(()=>null);const result=await Promise.race([request,timeout]);clearTimeout(timer);return result}
export function prepareOakPair(roots,pair,options){let validation=validateOakPair(pair,options);if(!validation.ok)return validation;try{const rows=[];for(const role of Object.keys(OLD_ROLES)){const root=roots[role];assert(root?.isObject3D,'missing original '+role);root.updateMatrixWorld(true);for(const [name,material,w,e,wh,eh] of OLD_ROLES[role]){const found=[];root.traverse(o=>{if(o.isMesh&&o.name===name)found.push(o)});assert(found.length===1,'missing original '+name);const mesh=found[0];assert(mesh.parent&&mesh.material?.name===material,'original role mismatch '+name);const s=faceStreams(mesh);assert(s.counts[0]===w&&s.counts[1]===e&&s.hash[0]===wh&&s.hash[1]===eh,'original face signature mismatch '+name);rows.push({mesh,role,name,triangles:w+e,hash:s.hash})}}assert(rows.reduce((a,r)=>a+r.triangles,0)===OLD_TREE_FACES,'original retirement total mismatch');let applied=false;return {ok:true,triangles:validation.triangles,retired:rows.map(({mesh,...r})=>r),apply(scene){assert(!applied,'pair already mounted');applied=true;for(const r of rows)r.mesh.removeFromParent();pair.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});scene.add(pair.scene)}}}catch(e){return {ok:false,reason:e.message}}}
