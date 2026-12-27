import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from 'three';
import {projectPlayerShadow as get} from './player-shadow.js';
const main=fs.readFileSync(new URL('./main.js',import.meta.url),'utf8');
assert.match(main,/import \{projectPlayerShadow\} from '\.\/player-shadow\.js'/);
for(const s of ['pool(-2.9,4.76,2.0,57','pool(2.9,4.76,2.0,57','spot(-1.55,4.04,1.7,','spot(1.55,4.04,1.7,','spot(x,3.9,10.4,'])assert.ok(main.includes(s),s);
assert.match(main,/projectPlayerShadow\(pos\.x,pos\.z,!basementState\.active\)/);
assert.match(main,/contactShadow\.position\.set\(pos\.x,pos\.y\+\.02,pos\.z\)/);
assert.match(main,/new T\.PlaneGeometry\(1,1\),new T\.MeshBasicMaterial\(\{map:contactShadow\.material\.map,/);
assert.match(main,/castShadow\.position\.set\(pos\.x\+p\.dx,pos\.y\+\.017,pos\.z\+p\.dz\)/);
assert.match(main,/castShadow\.scale\.set\(p\.width,p\.length,1\)/);
assert.equal((main.match(/syncPlayerGroundShadows\(\);/g)||[]).length,4);
assert.doesNotMatch(main,/castShadow\.visible=pos\.z>\.6|sd\.ellipse\(64,48|pos\.z\+\.80/);
const old=(x,z,campus)=>({visible:z>.6,opacity:.63,dx:.09,dz:.8,width:.95,length:2.25,yaw:-.1});
function check(fn){
  let samples=0,visible=0,maxOffset=0,maxLength=0,maxOpacity=0,maxStep=0,maxOpacityStep=0,maxEllipseStep=0;
  for(let x=-16;x<=16;x+=.25)for(let z=-2;z<=15;z+=.05){
    const a=fn(x,z,true),b=fn(x,z+.05,true),c=fn(x+.05,z,true);samples++;
    assert.ok(Object.values(a).every(v=>typeof v==='boolean'||Number.isFinite(v)));
    assert.ok(a.opacity>=0&&a.opacity<=.30+1e-10);
    if(a.visible){
      visible++;maxOffset=Math.max(maxOffset,Math.hypot(a.dx,a.dz));maxLength=Math.max(maxLength,a.length);maxOpacity=Math.max(maxOpacity,a.opacity);
      assert.ok(Math.hypot(a.dx,a.dz)<.32);
      assert.ok(a.length/2>Math.hypot(a.dx,a.dz)); // no detached projection
      assert.ok(a.length<=1.25&&a.width<=.70&&a.width>=.65);
    }else assert.equal(a.opacity,0);
    for(const next of [b,c]){
      const delta=Math.abs(a.opacity-next.opacity);maxOpacityStep=Math.max(maxOpacityStep,delta);assert.ok(delta<.024);
      if(a.visible&&next.visible){
        const step=Math.hypot(a.dx-next.dx,a.dz-next.dz);maxStep=Math.max(maxStep,step);assert.ok(step<.01);
        // Compare the physical axes' covariance, not the angle branch at ±π.
        // If opposing lamps cancel, the ellipse shrinks to circular so even
        // a 180-degree change produces no visible orientation discontinuity.
        const shape=p=>{const a=p.length*p.length-p.width*p.width;return [a*Math.cos(2*p.yaw),a*Math.sin(2*p.yaw)]};
        const u=shape(a),v=shape(next),e=Math.hypot(u[0]-v[0],u[1]-v[1]);
        maxEllipseStep=Math.max(maxEllipseStep,e);assert.ok(e<.02);
      }
    }
    assert.equal(fn(x,z,false).visible,false);assert.equal(fn(x,z,false).opacity,0);
  }
  for (const hz of [30,60,120])for (const speed of [.35,1.13,1.45]){
    let a=fn(0,6,true);
    for(let i=1;i<=Math.ceil(8/speed*hz);i++){
      const z=6-speed*i/hz,b=fn(.2*Math.sin(i/hz),z,true);
      assert.ok(Math.abs(a.opacity-b.opacity)<.04);a=b;
    }
  }
  assert.equal(fn(0,.35,true).visible,false);
  assert.ok(fn(0,.6,true).opacity<.04);assert.ok(fn(0,.601,true).opacity<.04);
  // Away from the entrance practicals toward the court, mirrored on either side.
  assert.ok(fn(0,4,true).dz>0);
  const l=fn(-2.5,4,true),r=fn(2.5,4,true);
  assert.ok(Math.abs(l.dx+r.dx)<1e-8&&Math.abs(l.dz-r.dz)<1e-8);
  assert.ok(Math.abs(l.dx)>0.01);
  assert.equal(fn(-24.7,3,true).visible,false);
  assert.equal(fn(0,14,true).visible,false);
  assert.equal(fn(0,-5,false).visible,false);
  assert.equal(fn(NaN,4,true).visible,false);
  return {samples,visible,maxOffset,maxLength,maxOpacity,maxStep,maxOpacityStep,maxEllipseStep};
}
// Exercise the exact production source-extracted synchronizer with real
// Three objects. The public runtime intentionally has its own anatomy suite;
// no private-only authoring fixture is needed to verify this contract.
const from=main.indexOf('function syncPlayerGroundShadows(){'),to=main.indexOf('function levelActors(',from);
assert(from>=0&&to>from);
const projectPlayerShadow=get,basementState={active:false},walkSpeed=1.13;
const pos=new T.Vector3(0,.08,5),doctor=new T.Group();doctor.position.copy(pos);
doctor.rotation.y=.4;
const contactShadow=new T.Mesh(new T.PlaneGeometry(1.20,.94),new T.MeshBasicMaterial({map:new T.Texture(),opacity:.86}));
const castShadow=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:contactShadow.material.map,opacity:0}));
const sync=eval(main.slice(from,to)+'\nsyncPlayerGroundShadows');
const pose=doctor.position.clone(),rot=doctor.quaternion.clone();
sync();const expected=get(pos.x,pos.z,true);
assert.equal(castShadow.visible,true);
assert.equal(castShadow.material.map,contactShadow.material.map);
assert.equal(castShadow.material.opacity,expected.opacity);
assert.deepEqual(castShadow.position.toArray(),[pos.x+expected.dx,pos.y+.017,pos.z+expected.dz]);
assert.deepEqual(contactShadow.position.toArray(),[pos.x,pos.y+.02,pos.z]);
assert.deepEqual(contactShadow.scale.toArray(),Array(3).fill(1+walkSpeed*.035));
basementState.active=true;pos.set(0,2,4);sync();assert.equal(castShadow.visible,false);
assert.deepEqual(contactShadow.position.toArray(),[0,2+.02,4]);
basementState.active=false;pos.set(0,.08,5);sync();assert.equal(castShadow.visible,true);
assert(doctor.position.equals(pose)&&doctor.quaternion.equals(rot),'shadow sync cannot alter actor transforms');
const result=check(get);assert.throws(()=>check(old),assert.AssertionError);
console.log(JSON.stringify(result));
console.log('PASS soft anchored player projection: exact source hooks, real lights, smooth spatial/floor fades, 30/60/120Hz walk and V57 silhouette negative control.');
