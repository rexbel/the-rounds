// Phase locked 30Hz presentation for moving compact Auto/High only.
// Never runs catch-up draws; simulation retains independent RAF dt.
export function createMobileRenderPacing({hz=30,tolerance=1.35}={}){
 const period=1000/hz;let deadline=null,active=false,slack=0;
 return{
  reset(){deadline=null;active=false;slack=0},
  due(now,enabled){if(!enabled){deadline=null;active=false;slack=0;return true}if(!active){active=true;deadline=null}slack=deadline===null?0:now-deadline;return deadline===null||slack>=-tolerance},
  drew(now,enabled){if(!enabled){deadline=null;active=false;return}if(!active||deadline===null){active=true;deadline=now+period;return}
   // Advance the intended clock, not a late submission's timestamp. Skip
   // missed slots, never schedule more than one draw on any RAF.
   do{deadline+=period}while(deadline<=now+tolerance);
  },
  get period(){return period},get slack(){return slack}
 }
}
