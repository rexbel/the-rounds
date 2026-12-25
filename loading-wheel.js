/** A presentation-only pending lifecycle. Busy state must correspond to real
 * pending work, not a fixed-duration animation or intentional travel. */
export function setLoadingState(container,state,label){
 const busy=state==='loading';
 container.dataset.loadingState=state;
 container.setAttribute('aria-busy',String(busy));
 const wheel=container.querySelector('.loading-wheel');
 if(wheel)wheel.hidden=!busy;
 const text=container.querySelector('.loading-label');
 if(text)text.textContent=label;
 if(container.tagName==='BUTTON')container.disabled=state!=='ready';
}
export function createRenderPending({update}){
 let generation=0,pending=false;
 return {
  start(label){const token=++generation;pending=true;update('loading',label);return token},
  finish(token,state='ready',label='Ready'){if(token!==generation||!pending)return false;pending=false;update(state,label);return true},
  cancel(){generation++;if(pending){pending=false;update('cancelled','');}},
  get pending(){return pending}
 };
}
