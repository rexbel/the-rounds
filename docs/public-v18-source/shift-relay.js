/** Optional fictional packet relay. No clock, score, storage, network or gameplay mutation. */
export const RELAY_STOPS=Object.freeze([
 Object.freeze({id:'crowd-dx',name:'Crowd Dx',area:'Teaching ward'}),
 Object.freeze({id:'molt',name:'MOLT',area:'Product operations'}),
 Object.freeze({id:'landingpad',name:'LandingPad',area:'Innovation Lab'})
]);
export function createShiftRelay(){
 let status='idle',index=0,generation=0,reason='',pickup=null;
 const invalidate=()=>{generation++;pickup=null};
 const snapshot=()=>({status,received:index,total:RELAY_STOPS.length,nextId:status==='active'||status==='paused'?RELAY_STOPS[index]?.id??null:null,pausedReason:reason,generation,stops:RELAY_STOPS.map((s,i)=>({...s,delivered:i<index}))});
 return Object.freeze({
  snapshot,invalidate,get activeNext(){return status==="active"?RELAY_STOPS[index]?.id??null:null},
  issuePickup(eligible){invalidate();if(!eligible||!['idle','cancelled'].includes(status))return null;pickup=Object.freeze({generation});return pickup},
  accept(token,eligible){const valid=!!(eligible&&pickup&&token===pickup&&token.generation===generation&&['idle','cancelled'].includes(status));invalidate();if(!valid)return false;status='active';index=0;reason='';return true},
  deliver({id,epoch,physical=false,eligible=false}={}){if(status!=='active'||!physical||!eligible||epoch!==generation||id!==RELAY_STOPS[index]?.id)return false;index++;invalidate();if(index===RELAY_STOPS.length)status='complete';return true},
  pause(why='Paused'){invalidate();if(status!=='active')return false;status='paused';reason=String(why);return true},
  resume(eligible){if(status!=='paused'||!eligible)return false;invalidate();status='active';reason='';return true},
  cancel(){invalidate();if(!['active','paused'].includes(status))return false;status='cancelled';index=0;reason='';return true},
  reset(){invalidate();status='idle';index=0;reason=''}
 });
}
/** Shared guard: physical action is only gameplay on the campus in free context. */
export function relayWorldEligible({ready,playing,baseCampus,allMarkers,campus,hidden,lift,tour,loading,modal,map,settings,guided}={}){
 return !!(ready&&playing&&baseCampus&&allMarkers&&campus&&!hidden&&!lift&&!tour&&!loading&&!modal&&!map&&!settings&&!guided);
}
/** Actual reception pickup needs its own visible ray test; legacy core proximity unchanged. */
export function receptionVisible({context,player,camera,anchor,root,clearDistance,geometryClear,makeVector}){
 if(context?.kind!=='reception'||!root||!player||!camera||!anchor)return false;
 if(Math.hypot(player.x-anchor.x,player.z-anchor.z)>=1.50)return false;
 const point=makeVector(anchor.x,1.65,anchor.z),eye=makeVector(player.x,player.y+1.4,player.z);
 camera.updateMatrixWorld();const projected=point.clone().project(camera);
 if(!Number.isFinite(projected.x+projected.y+projected.z)||projected.z<-1||projected.z>1||Math.abs(projected.x)>.94||Math.abs(projected.y)>.92)return false;
 for(const origin of [eye,camera.position]){
  if(clearDistance(origin,point,false)<origin.distanceTo(point)-.18||!geometryClear(root,origin,point))return false;
 }
 return true;
}
