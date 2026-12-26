/** Mobile startup-only queue. Essential requests are owned by init and run
 * immediately. Optional factories are admitted after critical progress, with
 * no more than two full transfer/decode operations active. The absolute
 * optional startup deadline remains bounded; late results are disposed. */
export function createStartupVisualQueue({limit=2,budgetMs=60000}={}){
 if(!Number.isInteger(limit)||limit<1||limit>2)throw Error('Invalid visual lane count');
 let opened=false,sealed=false,expired=false,admitResolve;const pending=[],active=new Set;
 const admitted=new Promise(r=>admitResolve=r);
 const disposeLate=(task,value)=>{if(value)try{task.dispose(value)}catch(error){console.warn('Optional late visual disposal failed',error)}};
 const timer=setTimeout(cancel,budgetMs);
 function check(){if(sealed&&!pending.length){admitResolve();if(!active.size)clearTimeout(timer)}}
 function finish(task,value,error){active.delete(task);if(task.finished){disposeLate(task,value)}else{task.finished=true;error?task.reject(error):task.resolve(value)}drain();check()}
 function drain(){if(opened&&!expired)while(active.size<limit&&pending.length){const task=pending.shift();active.add(task);Promise.resolve().then(()=>task.finished?null:task.factory()).then(value=>finish(task,value),error=>finish(task,null,error))}check()}
 function enqueue(factory,dispose=()=>{}){if(sealed)throw Error('Visual queue sealed');return new Promise((resolve,reject)=>{if(expired){resolve(null);return}pending.push({factory,dispose,resolve,reject,finished:false});drain()})}
 function open(){opened=true;drain()}
 function seal(){sealed=true;check()}
 function cancel(){if(expired)return;expired=true;clearTimeout(timer);for(const task of [...pending,...active])if(!task.finished){task.finished=true;task.resolve(null)}pending.length=0;admitResolve()}
 return {enqueue,open,seal,cancel,admitted,get active(){return active.size},get pending(){return pending.length}}
}
