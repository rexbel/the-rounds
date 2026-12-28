/** Optional roof actor admission follows an actual successful roof draw.
 * Keep arrival work separate from the actor decode, once per visit. */
export function createRoofArrivalGate(){
 let first=null,idle=null,attempted=false;
 return{
  reset(){first=idle=null;attempted=false},
  rendered(now){if(first!==null||!Number.isFinite(now))return false;first=now;return true},
  admit(now,{eligible,moving}){
   if(attempted||first===null||!eligible||moving||!Number.isFinite(now)){idle=null;return false}
   if(idle===null)idle=now;
   if(now-first<1200||now-idle<350)return false;
   attempted=true;return true
  }
 };
}
