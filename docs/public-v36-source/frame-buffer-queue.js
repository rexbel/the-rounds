/** Draw-buffer changes are requests, not render operations. Coalesce logical
 * viewport and adaptive-ratio changes and apply immediately before drawing. */
import {Vector2} from 'three';
export function createFrameBufferQueue(renderer,onEvent=()=>{}){
 const size=new Vector2();let w=null,h=null,ratio=null;
 const current=()=>renderer.getSize(size);
 return {
  requestSize(width,height){
   if(!Number.isFinite(width)||!Number.isFinite(height)||width<=0||height<=0)return false;
   current();if((w??size.x)===width&&(h??size.y)===height)return false;
   w=width;h=height;onEvent('size-request');return true;
  },
  requestRatio(value){
   if(!Number.isFinite(value)||value<=0||Math.abs((ratio??renderer.getPixelRatio())-value)<=.005)return false;
   ratio=value;onEvent('ratio-request');return true;
  },
  flush(){
   current();const width=w??size.x,height=h??size.y,next=ratio??renderer.getPixelRatio();
   w=h=ratio=null;
   if(width===size.x&&height===size.y&&Math.abs(next-renderer.getPixelRatio())<=.005)return false;
   // Three r183 setDrawingBufferSize sets logical dimensions, pixel ratio,
   // canvas dimensions and viewport together, without rewriting CSS sizes.
   renderer.setDrawingBufferSize(width,height,next);onEvent('buffer-apply');return true;
  }
 };
}
/** Opt-in local QA trace. Caller supplies a small fixed snapshot; no messages,
 * URLs, positions, persistence, network or full-frame pixel reads. */
export function createFrameEventRing({enabled=false,now=()=>performance.now(),snapshot=()=>({}),emit=()=>{},limit=96}={}){
 const entries=[];let lastRAF=null;
 function note(kind){if(!enabled)return;const event={kind,ms:Math.round(now()),...snapshot()};entries.push(event);if(entries.length>limit)entries.shift();emit(JSON.stringify(entries))}
 return{note,raf(time){if(!enabled)return;if(lastRAF!==null&&time-lastRAF>250)note('raf-gap');lastRAF=time},resetRAF(){lastRAF=null}};
}
