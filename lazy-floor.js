/** Independent, explicit room lifecycle. Cancelled preparation may finish but never mounts. */
export class LazyFloor {
 constructor(){this.state='idle';this.promise=null;this.generation=0;this.error=null}
 cancel(){if(this.state==='loading')this.generation++}
 request({prepare,mount,dispose,changed=()=>{}}){
  if(this.state==='ready')return Promise.resolve(true);
  if(this.promise)return this.promise;
  const generation=this.generation;this.state='loading';this.error=null;
  const pending=Promise.resolve().then(prepare).then(asset=>{
   if(generation!==this.generation){if(asset)dispose(asset);this.state='idle';return false}
   if(!asset)throw Error('Room unavailable');
   try{if(!mount(asset))throw Error('Room not validated')}catch(e){dispose(asset);throw e}
   this.state='ready';return true;
  }).catch(error=>{this.state=generation===this.generation?'error':'idle';this.error=String(error);return false}).finally(()=>{this.promise=null;changed()});
  this.promise=pending;changed();return pending;
 }
}
export const FLOOR_IDS=['learning-lab','ideas-studio'];
