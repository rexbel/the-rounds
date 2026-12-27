import {Box3,Group,Raycaster,Vector3} from 'three';
/** Reuse the actual source bark/leaf pair meshes, not generated geometry.
 * All supplemental trees lie outside the playable |x|<=15.3m campus. */
export const WOODLAND_CLUSTERS=Object.freeze([
 ['004',31.8,15.7,.86,.38],['015',34.8,23.0,1.06,-.65],['018',31.5,31.1,.92,1.2],
 ['016',40.2,13.0,1.02,.75],['003',44.2,20.8,.88,-.4],['017',40.8,27.4,1.08,.9],
 ['015',46.0,12.1,1.08,1.8],['018',46.0,32.8,.88,-1.3],['004',36.6,38.2,.93,.55]
].map(Object.freeze));
// Private launch trim: the remote dense terrain/tree system is outside every
// traversable floor, and the independently authored woodland is retained.
export const OMIT_DISTANT_LANDSCAPE=true;
export const activeScenery=definitions=>definitions.filter(d=>!OMIT_DISTANT_LANDSCAPE||d.id!=='distant-landscape');
export function clearWestApronTree(root,westMounted){
 if(!westMounted)return 0;root.updateMatrixWorld(true);const targets=[];
 root.traverse(o=>{if(!o.isMesh||!/^Distant_source_tree_003_(Bark|Leaves)$/.test(o.name)||o.parent?.name?.startsWith('Distant source woodland cluster'))return;const b=new Box3().setFromObject(o);if(b.min.x>=-27.2&&b.max.x<=-23&&b.min.z>=5.6&&b.max.z<=10.3)targets.push(o)});
 if(targets.length!==2)return 0;for(const o of targets)o.visible=false;return targets.length;
}
const ray=new Raycaster();
export function verifiedOuterGround(hospital,x,z){
 if(x<19||x>48||z<7||z>42||!hospital)return null;
 ray.set(new Vector3(x,4,z),new Vector3(0,-1,0));ray.near=0;ray.far=5;
 const hit=ray.intersectObject(hospital,true).find(h=>h.object.isMesh&&/asphalt|bluestone/i.test(h.object.name)&&h.point.y>=-.4&&h.point.y<=.15);
 return hit?.point.y??null;
}
export function mountOuterWoodland(root,hospital){
 hospital?.updateMatrixWorld(true);root.updateMatrixWorld(true);
 const named=new Map;root.traverse(o=>{if(o.isMesh){const m=o.name.match(/Distant.source.tree.(\d+).(Bark|Leaves)/i);if(m)named.set(m[1]+m[2].toLowerCase(),o)}});
 let added=0;for(const [id,x,z,scale,angle] of WOODLAND_CLUSTERS){
  const bark=named.get(id+'bark'),leaves=named.get(id+'leaves'),y=verifiedOuterGround(hospital,x,z);if(!bark||!leaves||y===null)continue;
  const box=new Box3().setFromObject(bark),pivot=box.getCenter(new Vector3());pivot.y=box.min.y;
  const group=new Group();group.name='Distant source woodland cluster '+id+' '+x;
  for(const source of [bark,leaves]){const copy=source.clone(false);copy.position.sub(pivot);copy.castShadow=false;copy.receiveShadow=true;group.add(copy)}
  group.position.set(x,y+.005,z);group.rotation.y=angle;group.scale.setScalar(scale);root.add(group);added++;
 }return added;
}
export function placeExpandedLandscape(root){
 // Relocate the actual authored landscape as one uniform group onto the
 // existing 100m-wide asphalt base (x -50..50 / z -60.5..44.5) instead
 // of letting its far side protrude into empty sky beyond x50.
 root.scale.setScalar(.82);root.position.set(-4.2,-1.45,3);
 root.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true}
 if(/Distant.expanded.landscape.water/i.test(o.name))o.visible=false;
 // Sink only the source terrain perimeter to the ground. Interior terrain
 // and original tree system remain intact. Same authored indices/material.
 if(o.isMesh&&/Distant.expanded.landscape.terrain/i.test(o.name)){
   const g=o.geometry.clone(),p=g.attributes.position,b=new Box3().setFromBufferAttribute(p);
   for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),edge=Math.min(x-b.min.x,b.max.x-x,z-b.min.z,b.max.z-z);
    if(edge<2.5){const t=Math.max(0,Math.min(1,edge/2.5)),blend=t*t*(3-2*t);p.setY(i,Math.min(p.getY(i),1.70)*(1-blend)+p.getY(i)*blend)}
   }p.needsUpdate=true;g.computeBoundingBox();g.computeBoundingSphere();g.computeVertexNormals();o.geometry=g;
 }});
}
