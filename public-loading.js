import {disposeCampusAsset} from './campus-projects.js';
export const MOBILE_QUERY='(max-width:760px), (pointer:coarse) and (max-height:900px), (max-width:1100px) and (max-height:500px)';
export const MOBILE_MODELS=Object.freeze(new Set(['hospital-completed-campus.glb','playable-doctor-rocketbox.glb','landscape.glb']));
export function mobileModelURL(url,mobile){if(!mobile)return url;const match=/^\/models\/([^/]+)$/.exec(url);return match&&MOBILE_MODELS.has(match[1])?'/models/mobile/'+match[1]:url}
export function renderBudget({mobile,dpr=1,high=false,saveData=false}){return mobile?{pixelRatio:Math.min(high?.88:.70,dpr),high:!!high,drawInterval:high?33:50,reflections:false,optionalDecor:false}: {pixelRatio:Math.min(high?1.12:.70,dpr),high:!!high,drawInterval:high?0:80,reflections:true,optionalDecor:!saveData}}
/** Local embedded GLBs only. Abort fetch on deadline. A late parse is disposed;
 * readiness can never be revived by a cancelled loader. */
export function makeLocalModelLoader(loader,{mobile=false,timeoutMs=45000,fetcher=globalThis.fetch,dispose=disposeCampusAsset,onBytes=()=>{}}={}){
 return {loadAsync(url){const resolved=mobileModelURL(url,mobile);if(!/^\/models\/(?:mobile\/)?[a-z0-9-]+\.glb$/i.test(resolved))return Promise.reject(Error('Unapproved model URL'));
  return new Promise((resolve,reject)=>{const controller=new AbortController();let settled=false;
   const timeout=setTimeout(()=>{settled=true;controller.abort();reject(Error('Model deadline exceeded'))},timeoutMs);
   const finish=(error,asset)=>{if(settled){if(asset)dispose(asset);return}settled=true;clearTimeout(timeout);error?reject(error):resolve(asset)};
   Promise.resolve().then(async()=>{const response=await fetcher(resolved,{signal:controller.signal,credentials:'same-origin',referrerPolicy:'no-referrer'});if(!response.ok)throw Error('Model unavailable');let raw;if(response.body?.getReader){const reader=response.body.getReader(),chunks=[];let bytes=0;while(true){const {done,value}=await reader.read();if(done)break;if(settled){reader.cancel();return}chunks.push(value);bytes+=value.byteLength;onBytes(value.byteLength)}const body=new Uint8Array(bytes);let offset=0;for(const chunk of chunks){body.set(chunk,offset);offset+=chunk.byteLength}raw=body.buffer}else{raw=await response.arrayBuffer();onBytes(raw.byteLength)}if(settled)return;return loader.parseAsync(raw,'/models/')}).then(asset=>{if(asset)finish(null,asset)},e=>finish(e));
  })
 }}
}
export function withDeadline(promise,ms=15000,label='Preparation'){return new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error(label+' deadline exceeded')),ms);Promise.resolve(promise).then(v=>{clearTimeout(timer);resolve(v)},e=>{clearTimeout(timer);reject(e)})})}
