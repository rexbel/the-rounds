/** Session-only disclosure for the arrival console. No world/mission state. */
export function mountArrivalControls(root,onChange=()=>{}){
 const toggle=root.querySelector('#entry-controls-toggle'),links=root.querySelector('#entry-secondary-controls'),rotation=root.querySelector('#entry-rotation-controls');
 let expanded=false;
 function set(value){
  expanded=!!value;const focused=root.ownerDocument.activeElement;
  if(!expanded&&(links.contains(focused)||rotation.contains(focused)))toggle.focus({preventScroll:true});
  root.dataset.controlsExpanded=String(expanded);toggle.setAttribute('aria-expanded',String(expanded));
  toggle.setAttribute('aria-label',expanded?'Hide arrival controls and directory':'Show arrival controls and directory');
  links.hidden=!expanded;rotation.hidden=!expanded;onChange(expanded);
 }
 toggle.onclick=()=>set(!expanded);set(false);
 return Object.freeze({get expanded(){return expanded},set});
}
