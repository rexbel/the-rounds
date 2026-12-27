// Local developer diagnostic only. Disabled unless explicitly opted in by main.
// No persistence or network. GPU query reads only available results asynchronously.
const round=n=>Number(n.toFixed(2));
const stat=(values,q)=>{if(!values.length)return null;const a=values.slice().sort((a,b)=>a-b);return round(a[Math.floor((a.length-1)*q)])};
export function createRenderProfileQA(renderer){
 const gl=renderer.getContext();let extension=null;try{extension=gl.getExtension('EXT_disjoint_timer_query_webgl2')}catch{}
 let queries=[],gpu=[],samples=[],ticks=[],last=null,current=null,markAt=0,scope='',count=0,priorDraw=0,lastReflection=0,activeQuery=null,autoReset=true;
 const now=()=>performance.now();
 function poll(){if(!extension||gl.isContextLost())return;try{if(gl.getParameter(extension.GPU_DISJOINT_EXT)){for(const q of queries)gl.deleteQuery(q.query);queries=[];gpu=[];return}
 while(queries.length&&gl.getQueryParameter(queries[0].query,gl.QUERY_RESULT_AVAILABLE)){const q=queries.shift(),ms=gl.getQueryParameter(q.query,gl.QUERY_RESULT)/1e6;gl.deleteQuery(q.query);if(q.scope===scope&&Number.isFinite(ms)&&ms>=0){gpu.push(ms);if(gpu.length>90)gpu.shift()}}
 }catch{extension=null;queries=[];gpu=[]}}
 return{
  start(key,elapsed){if(key!==scope){scope=key;samples=[];ticks=[];gpu=[];priorDraw=0;count=0}poll();current={elapsed};markAt=now()},
  mark(key){if(!current)return;const t=now();current[key]=(current[key]||0)+t-markAt;markAt=t},
  pacing(enabled,due,slack){if(current){current.paced=enabled?1:0;current.due=due?1:0;current.slack=slack}},
  finishTick(active){if(!current)return;if(active){ticks.push({...current});if(ticks.length>180)ticks.shift()}},
  beforeRender(){autoReset=renderer.info.autoReset;renderer.info.autoReset=false;renderer.info.reset();if(extension&&queries.length<4&&!gl.isContextLost())try{activeQuery=gl.createQuery();gl.beginQuery(extension.TIME_ELAPSED_EXT,activeQuery)}catch{activeQuery=null}},
  afterRender(active,when,reflection){if(activeQuery){try{gl.endQuery(extension.TIME_ELAPSED_EXT);queries.push({query:activeQuery,scope})}catch{}activeQuery=null}const info=renderer.info.render,memory=renderer.info.memory;renderer.info.autoReset=autoReset;const reflected=reflection?.count||0,refresh=reflected>lastReflection;lastReflection=reflected;if(!active){priorDraw=0;return}if(!current)return;const row={...current,calls:info.calls,triangles:info.triangles,geometries:memory.geometries,textures:memory.textures,programs:renderer.info.programs?.length||0,drawInterval:priorDraw?when-priorDraw:0,reflectionRefresh:refresh?1:0,reflectionMs:refresh?(reflection?.ms||0):0,reflectionStrength:reflection?.strength??0};priorDraw=when;samples.push(row);if(samples.length>90)samples.shift();if(++count%15!==0)return;
    const fields=['elapsed','input','playerRig','staff','camera','cameos','hud','submit','calls','triangles','drawInterval','reflectionMs','reflectionStrength'];const out={scope,samples:samples.length,tickSamples:ticks.length,gpuSamples:gpu.length,gpuSupported:!!extension,gpuP50ms:stat(gpu,.5),gpuP95ms:stat(gpu,.95),reflectionRefreshes:samples.reduce((n,r)=>n+r.reflectionRefresh,0),counts:{geometries:row.geometries,textures:row.textures,programs:row.programs},tickElapsed:[stat(ticks.map(r=>r.elapsed),.5),stat(ticks.map(r=>r.elapsed),.95)],paceActive:ticks.reduce((n,r)=>n+(r.paced||0),0),paceDue:ticks.reduce((n,r)=>n+(r.paced&&r.due?1:0),0),paceSlack:[stat(ticks.filter(r=>r.paced).map(r=>r.slack),.5),stat(ticks.filter(r=>r.paced).map(r=>r.slack),.95)]};
    for(const f of fields){const list=(f==='input'||f==='playerRig'||f==='staff'||f==='camera'||f==='cameos'?ticks:samples).map(r=>r[f]).filter(v=>Number.isFinite(v)&&(f!=='drawInterval'||v>0));out[f]=[stat(list,.5),stat(list,.95)]}
    renderer.domElement.dataset.qaRenderProfile=JSON.stringify(out);
  }
 }
}
