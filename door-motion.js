/** Deterministic visual/physics door timing. Elevator transfer is a single committed event, not traversal through a wall. */
const clamp=x=>Math.max(0,Math.min(1,x));
export const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
export const ENTRANCE={center:.96,travel:1.63,width:1.875,height:3.31,depth:.09,y:1.665,z:.10,openTime:1.45,closeTime:1.65};
export function entranceFraction(value,near,dt,reduced=false){return reduced?(near?1:0):clamp(value+(near?dt/ENTRANCE.openTime:-dt/ENTRANCE.closeTime))}
export const entranceCenter=(side,value)=>side*(ENTRANCE.center+ENTRANCE.travel*ease(value));
export const entranceNear=(x,z)=>Math.abs(x)<2.45&&Math.abs(z)<3.2;
// Keep the crossing clear even if a capsule is at the threshold edge when the close begins.
export const entranceOccupied=(x,z)=>Math.abs(x)<2.15&&Math.abs(z-ENTRANCE.z)<.62;
export const TRIP_COMMIT=1.62,TRIP_END=3.02;
export function sampleLiftTrip(t){
 if(t<1.02)return{source:ease(t/1.02),arrival:0,cover:0,phase:'opening',commit:false,done:false};
 if(t<1.12)return{source:1,arrival:0,cover:0,phase:'opening',commit:false,done:false};
 if(t<TRIP_COMMIT)return{source:1-ease((t-1.12)/.50),arrival:0,cover:ease((t-1.20)/.42),phase:'travelling',commit:false,done:false};
 if(t<2.35)return{source:0,arrival:ease((t-TRIP_COMMIT)/.73),cover:1-ease((t-TRIP_COMMIT)/.32),phase:'arrival',commit:true,done:false};
 if(t<2.47)return{source:0,arrival:1,cover:0,phase:'arrival',commit:true,done:false};
 if(t<TRIP_END)return{source:0,arrival:1-ease((t-2.47)/.55),cover:0,phase:'arrival',commit:true,done:false};
 return{source:0,arrival:0,cover:0,phase:'done',commit:true,done:true};
}
export class LiftTrip {
 constructor(){this.active=null}
 begin(destination,source){if(this.active)return false;this.active={destination,source,elapsed:0,committed:false};return true}
 step(dt){if(!this.active)return null;const a=this.active;const next=a.elapsed+Math.max(0,dt);a.elapsed=!a.committed&&next>=TRIP_COMMIT?TRIP_COMMIT:next;const frame=sampleLiftTrip(a.elapsed),transfer=frame.commit&&!a.committed;if(transfer)a.committed=true;return{...frame,transfer,destination:a.destination,origin:a.source,committed:a.committed}}
 cancel(){const a=this.active;this.active=null;return a}
}
