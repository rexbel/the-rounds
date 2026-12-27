/** Local first-frame gate; background work cannot start before a submitted
 * world image has survived one animation-frame boundary. No telemetry. */
export function createFirstPlayableGate(now=()=>performance.now()){
 let readyAt=null,clickAt=null,submitAt=null,submittedAt=null,presentedAt=null,guideAt=null,failed=false,paintBarrier=true;
 return {
  ready(){if(readyAt===null)readyAt=now()},
  begin(){if(failed||clickAt!==null)return false;clickAt=now();return true},
  consumePaintBarrier(){if(clickAt===null||!paintBarrier)return false;paintBarrier=false;return true},
  submit(){if(clickAt!==null&&submitAt===null)submitAt=now()},
  submitted(){if(submitAt!==null&&submittedAt===null)submittedAt=now()},
  present(){if(failed||submittedAt===null||presentedAt!==null)return false;presentedAt=now();return true},
  guide(){if(presentedAt!==null&&guideAt===null)guideAt=now()},
  fail(){failed=true},
  get pending(){return clickAt!==null&&presentedAt===null&&!failed},
  get playable(){return presentedAt!==null&&!failed},
  snapshot(){return {readyAt,clickAt,submitAt,submittedAt,presentedAt,guideAt,failed,clickToPresentedMs:presentedAt===null?null:presentedAt-clickAt,readyToPresentedMs:presentedAt===null||readyAt===null?null:presentedAt-readyAt}}
 }
}
export function canStartBackground({playable,elapsed,hidden,floor,roomLoading,modal,active,idleFor,waited}){return !!(playable&&elapsed>=1200&&!hidden&&!floor&&!roomLoading&&!modal&&((!active&&idleFor>=350)||waited>=4000))}
