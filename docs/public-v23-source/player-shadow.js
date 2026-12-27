// One soft, near-foot ground projection; this is not a dynamic shadow pass.
// Coordinates/intensities correspond to the existing campus setupRenderer lights.
const PRACTICALS = Object.freeze([
  [-2.9,4.76,2.0,57], [2.9,4.76,2.0,57],
  [-1.55,4.04,1.7,17], [1.55,4.04,1.7,17],
  [-6,3.9,10.4,27], [6,3.9,10.4,27],
]);
const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
function smoothstep(a,b,v) {
  const t=clamp((v-a)/(b-a),0,1);
  return t*t*(3-2*t);
}
const ZERO = Object.freeze({visible:false,opacity:0,dx:0,dz:0,width:.66,length:.66,yaw:0});
export function projectPlayerShadow(x,z,campus) {
  if(!campus||!Number.isFinite(x)||!Number.isFinite(z))return ZERO;
  // Only the known open main forecourt, with a continuous penumbra fade before
  // the automatic doors, outer garden and west/east side architecture.
  const exposure=smoothstep(.35,1.8,z)*(1-smoothstep(11.9,13.1,z))*(1-smoothstep(5.6,7.6,Math.abs(x)));
  if(exposure===0)return ZERO;
  let vx=0,vz=0,total=0;
  for(const [lx,ly,lz,intensity] of PRACTICALS){
    const dx=x-lx,dz=z-lz,r2=dx*dx+dz*dz+ly*ly;
    // Approximate incident diffuse irradiance and cast direction, not a claim
    // of physical photometry. Smooth weight prevents lamp-to-lamp snaps.
    const w=intensity*ly/(r2*Math.sqrt(r2));
    vx+=w*dx/Math.sqrt(r2);vz+=w*dz/Math.sqrt(r2);total+=w;
  }
  const dx=vx/total,dz=vz/total,strength=clamp(Math.hypot(dx,dz),0,1);
  // Circular when competing lights cancel; elongated only where directional
  // illumination dominates. The footprint stays attached to the contact patch.
  return {
    visible:true,opacity:exposure*(.18+.12*strength),
    dx:.32*dx,dz:.32*dz,width:.68,length:.68+.57*strength,
    yaw:strength>1e-8?Math.atan2(dx,dz):0,
  };
}
