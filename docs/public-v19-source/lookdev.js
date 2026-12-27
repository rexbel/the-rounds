/** Original procedural material inputs and restrained Blue Hour lookdev.
 * No downloaded textures, recordings, third-party visual assets, or services.
 * Material maps are deterministic packed linear data (R: mineral/grain tone,
 * G: micro-height, B: roughness/wetness), authored here for original GLB meshes.
 */
import * as T from 'three';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {originalSurface,materialAtlasReady,enhanceFacadeWindow} from './surface-atlas.js';
import {courtIrradiance,courtIrradianceReady} from './court-lighting.js';
import {goldenSlate,goldenSlateReady,d2Slate,d2SlateReady} from './golden-lighting.js';
import {isFacadePracticalMaterial,FACADE_PRACTICAL_GLSL,isUpperBrickMaterial,UPPER_BRICK_SPILL_GLSL} from './entrance-light-polish.js';

// Exact authored paver centers/widths, no replacement geometry or invented seams.
// The same cell-local coordinate and edge test are used by both real stone and reflection.
const D2_PAVER_GLSL=`
 uniform sampler2D d2Slate;uniform float d2SlateReady;
 float d2CellHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 vec4 d2Cell(vec2 p){
  float row=floor(p.y/.65),shift=mod(row,2.)*.575,col=floor((p.x-shift)/1.15+.5);
  vec2 local=p-vec2(col*1.15+shift,(row+.5)*.65);
  return vec4(local,col,row);
 }
 float d2JointMask(vec4 cell){
  if(cell.w<0.||cell.w>23.||abs(cell.z)>19.)return 0.;
  vec2 inset=vec2(.567,.318)-abs(cell.xy);
  return smoothstep(.001,.018,min(inset.x,inset.y));
 }
 vec4 d2Scan(vec4 cell){
  float tile=floor(d2CellHash(cell.zw+vec2(3.17,7.13))*6.);
  vec2 flip=step(vec2(.5),vec2(d2CellHash(cell.zw+vec2(13.,29.)),d2CellHash(cell.zw+vec2(31.,17.))))*2.-1.;
  vec2 local=clamp(cell.xy/vec2(1.134,.636)*flip+.5,0.,1.);
  vec2 atlas=(vec2(mod(tile,3.),floor(tile/3.))+mix(vec2(16.5/256.),vec2(239.5/256.),local))/vec2(3.,2.);
  vec4 scan=texture2D(d2Slate,atlas);
  scan.rg=(scan.rg*2.-1.)*flip;
  return scan;
 }
 float d2Wetness(float scannedRoughness,float wetPatch){
  return smoothstep(.49,.69,wetPatch*.67+(1.-smoothstep(.025,.35,scannedRoughness))*.33);
 }
`;

const SIZE=256;
const clamp=(v)=>Math.min(1,Math.max(0,v));
const mix=(a,b,t)=>a+(b-a)*t;
function hash(x,y,seed){let a=(Math.imul(x+39,374761393)^Math.imul(y+113,668265263)^Math.imul(seed+19,1274126177))>>>0;a=Math.imul(a^(a>>>13),1274126177);return ((a^(a>>>16))>>>0)/4294967295;}
function noise(u,v,nx,ny,seed){
 let x=u*nx,y=v*ny,ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy;
 fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);
 const wrap=(i,n)=>((i%n)+n)%n;
 let a=hash(wrap(ix,nx),wrap(iy,ny),seed),b=hash(wrap(ix+1,nx),wrap(iy,ny),seed),c=hash(wrap(ix,nx),wrap(iy+1,ny),seed),d=hash(wrap(ix+1,nx),wrap(iy+1,ny),seed);
 return mix(mix(a,b,fx),mix(c,d,fx),fy);
}
const mapCache=new Map();
function packedMap(type){
 if(mapCache.has(type))return mapCache.get(type);
 const data=new Uint8Array(SIZE*SIZE*4);
 for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++){
  const u=x/SIZE,v=y/SIZE,n=noise(u,v,5,5,1),k=noise(u,v,21,21,2),f=noise(u,v,77,77,3),grain=hash(x,y,4),speck=Math.pow(Math.abs(grain-.5)*2,8);
  let tone,height,roughness;
  if(type==='wood'){
   const bend=noise(u,v,5,3,8),fine=noise(u+bend*.07,v,65,8,9),rings=.5+.5*Math.sin((u+bend*.018)*Math.PI*2*32+2.0*noise(u,v,12,5,10));
   tone=.38+n*.17+fine*.24+rings*.18; height=.45+fine*.25+rings*.13;roughness=.43+fine*.24;
  }else if(type==='asphalt'){
   tone=.35+n*.14+k*.12+f*.22+grain*.1+speck*.20;height=.25+k*.17+f*.38+grain*.2;roughness=.28+n*.38+f*.18;
  }else if(type==='metal'){
   const brushed=noise(u,v,108,5,12),streak=noise(u,v,47,7,13);
   tone=.43+brushed*.13+streak*.19+n*.13;height=.48+brushed*.15;roughness=.35+streak*.35;
  }else if(type==='plaster'){
   tone=.42+n*.16+k*.13+f*.11+grain*.05;height=.45+k*.17+f*.17;roughness=.65+f*.18;
  }else{
   const mineral=noise(u+noise(u,v,6,6,11)*.07,v,13,9,12),flake=(grain<.018?.14:grain>.985?-.12:0);
   tone=.28+n*.26+k*.18+mineral*.15+f*.17+flake;height=.33+k*.12+f*.30+grain*.14+speck*.10;roughness=.28+n*.42+k*.18;
  }
  let i=(y*SIZE+x)*4;data[i]=Math.round(clamp(tone)*255);data[i+1]=Math.round(clamp(height)*255);data[i+2]=Math.round(clamp(roughness)*255);data[i+3]=255;
 }
 const tex=new T.DataTexture(data,SIZE,SIZE,T.RGBAFormat);tex.name=`Rounds original ${type} tone / height / roughness`;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.generateMipmaps=true;tex.anisotropy=2;tex.colorSpace=T.NoColorSpace;tex.needsUpdate=true;mapCache.set(type,tex);return tex;
}
const profileFor=(name)=>{
 if(/bluestone|wet paver/i.test(name))return{type:'stone',family:'wet',uv:[.84,.84],strength:.003,tone:.62};
 if(/asphalt|road surface/i.test(name))return{type:'asphalt',family:'wet',uv:[1.65,1.65],strength:.003,tone:.55};
 if(/brownstone|brick|masonry/i.test(name))return{type:'stone',family:'brick',uv:[1.1,1.1],strength:.012,tone:.65};
 if(/limestone|stone · cool|stone curb|planter honed|planter stone/i.test(name))return{type:'stone',family:'limestone',uv:[.85,.85],strength:.008,tone:.50};
 if(/terrazzo|tile joints|granite|stone pot/i.test(name))return{type:'stone',family:'stone',uv:[1.65,1.65],strength:.020,tone:.50};
 if(/walnut|timber|wood grain|tree bark|bark|oak|birch/i.test(name))return{type:'wood',family:'wood',uv:[.9,.40],strength:.007,tone:.48};
 if(/plaster|concrete|cement/i.test(name))return{type:'plaster',family:'plaster',uv:[.9,.9],strength:.012,tone:.34};
 if(/brass|bronze|powder coated|steel|marquee warm copper/i.test(name))return{type:'metal',family:'metal',uv:[1.1,.34],strength:.005,tone:.26};
 return null;
};
const detailed=new WeakSet();
export function enhanceSurface(material,skyEnvironment){
 if(!material?.isMeshStandardMaterial||material.map||material.normalMap||material.roughnessMap||detailed.has(material))return;
 if(enhanceFacadeWindow(material))return;
 const profile=profileFor(material.name||'');if(!profile)return;detailed.add(material);
 const raster=originalSurface(material.name||'');
 const {type,family,uv,strength,tone}=profile,wet=family==='wet',brick=family==='brick',limestone=family==='limestone',slate=/bluestone|wet paver/i.test(material.name||''),warmArchitecture=/limestone|terrazzo|warm plaster|walnut|marquee warm copper|marquee patinated bronze|golden entrance bronze/i.test(material.name||'');
 const d2Paver=/^Bluestone pavers [0-5]$/.test(material.name||''),westSlate=d2Paver&&material.userData?.westSlate===true;
 const facadePractical=isFacadePracticalMaterial(material.name),upperBrick=isUpperBrickMaterial(material.name);
 // Only the original merged mezzanine deck underside/fascia surfaces
 // receive satin optics; all other surfaces sharing these materials remain unchanged.
 const d1bDeck=material.name==='American walnut',d1bFascia=material.name==='Brushed brass',d1bSatin=d1bDeck||d1bFascia;
 if(wet){material.roughness=Math.min(material.roughness,.31);material.envMap=skyEnvironment||null;material.envMapIntensity=.52;material.metalness=Math.min(material.metalness,.09);}
 material.onBeforeCompile=shader=>{
  shader.uniforms.roundsSurfaceMap={value:packedMap(type)};if(wet){shader.uniforms.roundsCourtMap=courtIrradiance;shader.uniforms.roundsCourtReady=courtIrradianceReady;}if(slate){shader.uniforms.goldenSlate=goldenSlate;shader.uniforms.goldenSlateReady=goldenSlateReady;}if(d2Paver){shader.uniforms.d2Slate=d2Slate;shader.uniforms.d2SlateReady=d2SlateReady;}if(raster){shader.uniforms.roundsRasterMap=raster.texture;shader.uniforms.roundsRasterReady=raster.ready||materialAtlasReady;}
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 roundsWorld;').replace('#include <begin_vertex>','#include <begin_vertex>\nroundsWorld=(modelMatrix*vec4(position,1.0)).xyz;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
    uniform sampler2D roundsSurfaceMap;
    ${wet?'uniform sampler2D roundsCourtMap; uniform float roundsCourtReady;':''}
    ${raster?'uniform sampler2D roundsRasterMap; uniform float roundsRasterReady;':''}
    ${slate?'uniform sampler2D goldenSlate; uniform float goldenSlateReady;':''}${d2Paver?(westSlate?D2_PAVER_GLSL.replace('if(cell.w<0.||cell.w>23.||abs(cell.z)>19.)return 0.;',''):D2_PAVER_GLSL):''}
    varying vec3 roundsWorld;
    float roundsHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    vec3 roundsPerturb(vec3 n,float height,float strength){
      vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);
      vec3 r1=cross(sy,n),r2=cross(n,sx);
      float det=dot(sx,r1);
      vec3 grad=sign(det)*(dFdx(height)*r1+dFdy(height)*r2);
      return normalize(max(abs(det),1e-5)*n-strength*grad);
    }
  `).replace('#include <color_fragment>',`#include <color_fragment>
    vec3 geomNormal=normalize(cross(dFdx(roundsWorld),dFdy(roundsWorld)));
    vec3 absNormal=abs(geomNormal);
    vec2 surfaceUV=absNormal.y>0.58?roundsWorld.xz:(absNormal.z>absNormal.x?roundsWorld.xy:roundsWorld.zy);
    vec3 surfaceSample=texture2D(roundsSurfaceMap,surfaceUV*vec2(${uv[0].toFixed(3)},${uv[1].toFixed(3)})).rgb;
    float surfaceBump=surfaceSample.g;
    ${d1bSatin?`// Original authored mezzanine: deck y=3.48, x=±8.4..12.4; fascia x=±8.39..8.51, y=3.42..3.88. Both z=-17.75..-2.25.
    bool d1bZ=roundsWorld.z>=-17.751&&roundsWorld.z<=-2.249;
    float d1bSatinMask=(${d1bDeck?'d1bZ&&abs(roundsWorld.y-3.48)<.012&&absNormal.y>.98&&abs(roundsWorld.x)>8.399&&abs(roundsWorld.x)<12.401':'d1bZ&&abs(roundsWorld.x)>8.389&&abs(roundsWorld.x)<8.511&&roundsWorld.y>3.419&&roundsWorld.y<3.881'})?1.:0.;`:''}
    ${slate?`vec3 slateSample=mix(surfaceSample,texture2D(goldenSlate,surfaceUV*1.111).rgb,goldenSlateReady);
    surfaceBump=mix(surfaceBump,slateSample.g,.50);`:''}
    ${d2Paver?`vec4 d2Tile=d2Cell(roundsWorld.xz);
    float d2Active=step(.5,d2SlateReady)*step(.92,absNormal.y)*step(abs(roundsWorld.y-${westSlate?'.0895':'.0725'}),.002)*step(.001,d2JointMask(d2Tile));
    vec4 d2Detail=vec4(0.,0.,.5,.5);
    if(d2Active>.5)d2Detail=d2Scan(d2Tile);
    float d2Patch=texture2D(roundsSurfaceMap,roundsWorld.xz*.31+vec2(.11,.27)).b;
    float d2Wet=d2Wetness(d2Detail.b,d2Patch);`:''}
    diffuseColor.rgb*=mix(1.0,0.49+surfaceSample.r*1.03,${tone.toFixed(3)}${d1bSatin?'*(1.-.84*d1bSatinMask)':''});
    ${raster?`
      // Triplanar world mapping on the real surfaces, including beveled
      // geometry. Independently cropped mipmapped textures avoid atlas bleed.
      if(roundsRasterReady>.5){
        vec2 scale=vec2(${raster.scale.map(v=>v.toFixed(3)).join(',')});
        vec3 w=pow(absNormal,vec3(8.));w/=max(w.x+w.y+w.z,.0001);
        vec3 authored=texture2D(roundsRasterMap,roundsWorld.zy*scale).rgb*w.x+
          texture2D(roundsRasterMap,roundsWorld.xz*scale).rgb*w.y+
          texture2D(roundsRasterMap,roundsWorld.xy*scale).rgb*w.z;
        #if defined(USE_COLOR_ALPHA) || defined(USE_COLOR)
        authored*=vColor.rgb;
        #endif
        diffuseColor.rgb=mix(diffuseColor.rgb,authored*(.91+.16*${d1bSatin?'mix(surfaceSample.r,.5,d1bSatinMask)':'surfaceSample.r'}),${raster.mix.toFixed(3)});
      }
    `:''}
    ${brick||limestone?`
      // Masonry joint cues on vertical faces only. Physically modeled ledges
      // remain distinct; subtle staggered joints add material scale between them.
      if(absNormal.y<.40${brick&&raster?'&&roundsRasterReady<.5':''}){
       vec2 size=${brick?'vec2(.245,.083)':'vec2(.81,.50)'};
       vec2 q=surfaceUV/size;
       q.x+=mod(floor(q.y),2.)*.5;
       vec2 cell=floor(q), f=fract(q);float edge=min(min(f.x,1.-f.x),min(f.y,1.-f.y));
       float joint=smoothstep(${brick?'.026,.080':'.009,.035'},edge);
       float tile=roundsHash(cell);
       diffuseColor.rgb*=mix(${brick?'.64':'.81'},.94+.11*tile,joint);
       surfaceBump=mix(.22,surfaceBump,joint);
      }
    `:''}
    ${wet?`
    ${westSlate?"float westSky=mix(.42,1.,smoothstep(-1.5,2.1,roundsWorld.z))*mix(.78,1.,smoothstep(-24.,-12.,roundsWorld.x));":""}
    vec3 courtField=vec3(0.,1.,1.);
    bool courtBaked=roundsCourtReady>.5 && absNormal.y>.72 && roundsWorld.z>.0 && roundsWorld.z<15.5 && abs(roundsWorld.x)<14.;
    if(courtBaked){
      vec2 cp=vec2((roundsWorld.x+14.)/28.,1.-roundsWorld.z/15.5);
      courtField=texture2D(roundsCourtMap,cp).rgb;
      float edge=smoothstep(.0,.035,min(min(cp.x,1.-cp.x),min(cp.y,1.-cp.y)));
      courtField=mix(vec3(.12,1.,1.),courtField,edge);
      // Darker, cool blue-hour stone with actual geometry occlusion. Direct
      // and diffuse illumination remain rendered; this field supplies bounce.
      float stonePlate=roundsHash(floor(vec2(roundsWorld.x/.98,roundsWorld.z/.63)));
      // Dark slate accepts light rather than becoming a pale reflective sheet.
      // Field g gives geometric contact, b gives sky exposure. No invented texture joints.
      diffuseColor.rgb*=vec3(.65,.687,.723)*mix(.30,1.,courtField.g)*mix(.79,1.12,stonePlate);
      ${d2Paver?'diffuseColor.rgb*=mix(mix(.79,1.14,slateSample.r),mix(.78,1.30,d2Detail.a)*mix(.91,1.10,d2CellHash(d2Tile.zw)),d2Active);':slate?'diffuseColor.rgb*=mix(.79,1.14,slateSample.r);':''}
    }`:''}
  `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    roughnessFactor=clamp(${wet?(slate?'mix(.12,.62,smoothstep(.19,.80,mix(texture2D(roundsSurfaceMap,surfaceUV*.22).b,slateSample.b,.65)))':'mix(.16,.55,smoothstep(.22,.77,texture2D(roundsSurfaceMap,surfaceUV*.22).b))'):'roughnessFactor+(surfaceSample.b-.53)*.29'},.10,.98);
    ${d2Paver?'roughnessFactor=mix(roughnessFactor,clamp(mix(.69,.27,d2Wet)*mix(.89,1.10,d2Detail.b),.20,.79),d2Active);':''}
    ${d1bSatin?`roughnessFactor=mix(roughnessFactor,${d1bDeck?'.74':'.68'},d1bSatinMask);`:''}
  `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    normal=roundsPerturb(normal,surfaceBump,${strength.toFixed(3)}${d1bSatin?'*(1.-d1bSatinMask)':''}${d2Paver?'*(1.-d2Active)':''});
    ${d2Paver?'if(d2Active>.5){vec3 tangent=(viewMatrix*vec4(d2Detail.r,0.,d2Detail.g,0.)).xyz;normal=normalize(normal+tangent*.16);}':''}
  `).replace('#include <lights_fragment_maps>',`#include <lights_fragment_maps>
    // Irradiance from the original authored light positions and the court BVH.
    // Feed diffuse BRDF rather than making stone/walls self-emissive.
    ${facadePractical?FACADE_PRACTICAL_GLSL:''}
    ${upperBrick?UPPER_BRICK_SPILL_GLSL:''}
    ${wet?`if(courtBaked){
      float access=mix(.18,1.,courtField.g);
      irradiance+=vec3(2.15,1.02,.34)*pow(courtField.r,1.15)*access;
      irradiance+=vec3(.15,.28,.50)*courtField.b*access*.28;
    }`:''}
    ${westSlate?"irradiance+=vec3(.80,1.00,1.28)*westSky;":""}
    ${warmArchitecture?`float lobby=exp(-pow(roundsWorld.x*.18,2.))*exp(-pow((roundsWorld.z+2.4)*.13,2.));
    float nearEntrance=smoothstep(-9.5,-3.0,roundsWorld.z)*(1.-smoothstep(.45,4.6,roundsWorld.z));
    float soffit=exp(-pow((roundsWorld.y-4.97)*.64,2.));
    float warmBounce=(lobby*nearEntrance*.55+soffit*lobby*nearEntrance*.40);
    irradiance+=vec3(2.15,.94,.30)*warmBounce;`:''}
  `).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    ${wet?`
    // No second scene render on the low tier: soft reflected warm fixture
    // streaks remain part of the stone/asphalt shading, modulated by wetness.
    if(absNormal.y>.6&&roundsWorld.z>.1){
      vec2 p=roundsWorld.xz;
      float wetness=clamp(1.16-surfaceSample.b,.25,.92);${d2Paver?'wetness=mix(wetness,mix(.22,.82,d2Wet),d2Active);':''}
      float fresnel=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),1.7);
      float entrance=exp(-max(0.,p.y-1.1)*.125)*exp(-pow(abs(p.x)*.28,2.));
      float mullions=.46+.54*pow(.5+.5*cos(p.x*3.05+1.7*sin(p.y*.62)),4.);
      float lanterns=exp(-abs(abs(p.x)-3.8)*2.1)*(exp(-abs(p.y-2.2)*.85)+exp(-abs(p.y-6.6)*.68)+exp(-abs(p.y-10.8)*.68));
      float street=exp(-abs(abs(p.x)-6.0)*1.65)*exp(-abs(p.y-9.8)*.5);
      if(courtBaked){
        // Spatially varying bounce off actual fixtures and the lobby, with
        // soft shadows from real exported architecture and landscape. This
        // never substitutes for the real planar specular reflection.
        totalEmissiveRadiance += vec3(.06,.028,.009)*pow(courtField.r,1.7)*mix(.28,1.,courtField.g);
        totalEmissiveRadiance += vec3(.94,.45,.12)*(entrance*mullions*.23+lanterns*.15+street*.06)*wetness*(.24+.76*fresnel)*(.34+.7*surfaceSample.r)*mix(.24,1.,courtField.g);
      }else{
        totalEmissiveRadiance+=vec3(1.0,.50,.15)*(entrance*mullions*.38+lanterns*.25+street*.09)*wetness*(.35+.65*fresnel)*(.62+.55*surfaceSample.r);
      }
    }
    ${westSlate?`// Baked reflected sky approximation for the extension, which is above the
    // original planar court reflector. No extra render pass or material emissive color.
    float westFresnel=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),1.7);
    totalEmissiveRadiance+=vec3(.034,.047,.062)*westSky*(.65+.35*westFresnel)*mix(.78,1.14,d2Wet);
    `:`    if(absNormal.y>.74 && roundsWorld.x<-9.6 && roundsWorld.x>-13.6 && roundsWorld.z>6.64 && roundsWorld.z<13.5){
      vec2 t=roundsWorld.xz;float rear=exp(-max(.0,t.y-6.64)*.64);float spread=.14+max(.0,t.y-6.64)*.09;
      float redStreak=(exp(-pow((t.x+10.49)/spread,2.))+exp(-pow((t.x+11.71)/spread,2.)))*rear;
      totalEmissiveRadiance+=vec3(.43,.027,.008)*redStreak*(.42+.58*surfaceSample.r);
    }
`}
    if(absNormal.y>.74 && roundsWorld.x<-13.1 && roundsWorld.z<3.0){
      vec2 p=roundsWorld.xz;float lamps=0.;
      for(int k=0;k<4;k++){float z=-2.85-float(k)*5.48;lamps+=exp(-pow((p.x+14.1)*.8,2.)-pow((p.y-z)*.57,2.));}
      totalEmissiveRadiance+=vec3(.30,.13,.037)*lamps*(.45+.55*surfaceSample.r);
    }`:''}
    ${limestone?`
      if(absNormal.y<.5 && roundsWorld.z>-.30 && roundsWorld.z<3.7 && roundsWorld.y<5.3){
       float sideWash=exp(-pow((abs(roundsWorld.x)-5.0)*2.15,2.));
       float upWash=exp(-abs(roundsWorld.y-1.15)*.90);
       float canopyWash=exp(-abs(roundsWorld.y-4.5)*1.8);
       totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.54,.21)*sideWash*(upWash*.78+canopyWash*.63);
      }
    `:''}
  `);
 };
 material.customProgramCacheKey=()=>`rounds-golden-v1-${slate}-${warmArchitecture}-${family}-${type}-${uv.join('_')}-${strength}-${tone}-${raster?.key||'procedural'}${d1bSatin?`-d1b-${d1bDeck?'deck':'fascia'}`:''}${d2Paver?'-d2-scanned-slab':''}${westSlate?'-west-extension-sky-v1':''}${facadePractical?'-entrance-practical-v1':''}${upperBrick?'-upper-window-spill-v1':''}`;material.needsUpdate=true;
}

/** Original equirectangular dusk gradient, used in rough wet-surface reflections. */
export function makeBlueHourEnvironment(renderer){
 const w=256,h=128,pixels=new Float32Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const theta=Math.PI*(y+.5)/h,dy=Math.cos(theta),phi=(x+.5)/w*Math.PI*2;
  const horizon=Math.exp(-Math.pow(dy*3.4,2)),azimuth=.78+.22*Math.cos(phi-1.8),up=Math.max(0,dy);
  const r=.018+.16*horizon*azimuth+.045*up,g=.025+.22*horizon+.092*up,b=.046+.36*horizon+.20*up;
  const i=(y*w+x)*4;pixels[i]=r;pixels[i+1]=g;pixels[i+2]=b;pixels[i+3]=1;
 }
 const tex=new T.DataTexture(pixels,w,h,T.RGBAFormat,T.FloatType);tex.mapping=T.EquirectangularReflectionMapping;tex.colorSpace=T.LinearSRGBColorSpace;tex.needsUpdate=true;const pmrem=new T.PMREMGenerator(renderer);const result=pmrem.fromEquirectangular(tex);pmrem.dispose();tex.dispose();return result.texture;
}

/** One optional low-resolution physical planar reflection, containing only
 * selected static world layers. It is throttled on high quality and cached while the low-tier camera is still.
 * Blended wet stone still retains roughness, carving, direct light and joints.
 */
const REFLECTION_LAYER=2;
export const reflectionLayer=REFLECTION_LAYER;
export function reflectionCandidate(material){return /Amber interior glow|Ceiling light|Ivory limestone|Powder coated metal|Brownstone|Brushed brass|American walnut|Atrium Glass|Dim warm window|Timber highlight|Facade tinted glass|Marquee|Tree bark|Bollard warm light lens|Taxi warm yellow paint|Tail light|Taxi rear/i.test(material?.name||'');}
export function makeWetCourtReflection(renderer){
 if(!renderer.extensions.has('EXT_color_buffer_float'))return null;
 const shader={name:'RoundsWetCourt',uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},reflectStrength:{value:0},goldenSlate:goldenSlate,goldenSlateReady:goldenSlateReady,d2Slate:d2Slate,d2SlateReady:d2SlateReady,roundsSurfaceMap:{value:packedMap('stone')},roundsCourtMap:courtIrradiance,roundsCourtReady:courtIrradianceReady,reflectTexel:{value:new T.Vector2(1/272,1/160)}},vertexShader:`
 uniform mat4 textureMatrix;varying vec4 vReflect;varying vec2 vGround;varying vec3 vWorld;
 void main(){vReflect=textureMatrix*vec4(position,1.);vGround=uv;vWorld=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`
 uniform sampler2D tDiffuse;uniform sampler2D goldenSlate;uniform float goldenSlateReady;uniform float reflectStrength;uniform vec2 reflectTexel;varying vec4 vReflect;varying vec2 vGround;varying vec3 vWorld;uniform sampler2D roundsSurfaceMap;uniform sampler2D roundsCourtMap;uniform float roundsCourtReady;
 ${D2_PAVER_GLSL}
 void main(){
   if(vReflect.w<=0.)discard;
   vec2 u=vReflect.xy/vReflect.w;
   if(any(lessThan(u,vec2(.0)))||any(greaterThan(u,vec2(1.0))))discard;
   vec3 detail=texture2D(goldenSlate,vWorld.xz*1.111).rgb;
   float grain=mix(0.,detail.g-.5,goldenSlateReady);
   vec4 d2Tile=d2Cell(vWorld.xz);float d2Mask=d2JointMask(d2Tile);
   float d2Active=step(.5,d2SlateReady);vec4 d2Detail=vec4(0.,0.,.5,.5);
   if(d2Active>.5){if(d2Mask<=.001)discard;d2Detail=d2Scan(d2Tile);}
   u+=mix(vec2(grain*.0012,(detail.r-.5)*goldenSlateReady*.0007),d2Detail.rg*.00036,d2Active);
   vec2 delta=reflectTexel*mix(vec2(1.65,2.65),vec2(2.2,3.3),d2Active);
   vec3 color=texture2D(tDiffuse,u).rgb*.28;
   color+=(texture2D(tDiffuse,u+vec2(delta.x,0.)).rgb+texture2D(tDiffuse,u-vec2(delta.x,0.)).rgb)*.16;
   color+=(texture2D(tDiffuse,u+vec2(0.,delta.y)).rgb+texture2D(tDiffuse,u-vec2(0.,delta.y)).rgb)*.15;
   color+=(texture2D(tDiffuse,u+vec2(0.,delta.y*2.2)).rgb+texture2D(tDiffuse,u-vec2(0.,delta.y*2.2)).rgb)*.05;
   float glancing=pow(1.-clamp(normalize(cameraPosition-vWorld).y,0.,1.),1.5);
   float edge=smoothstep(.00,.07,min(min(vGround.x,1.-vGround.x),min(vGround.y,1.-vGround.y)));
   float plate=fract(sin(dot(floor(vWorld.xz*vec2(.87,1.54)),vec2(127.1,311.7)))*43758.54);
   float surfaceWave=mix(.5,1.-detail.b,goldenSlateReady);
   float roughPatch=mix(.5,1.-texture2D(goldenSlate,vWorld.xz*.481+vec2(.29,.73)).b,goldenSlateReady);
   float pooling=mix(.19,.94,smoothstep(.13,.86,surfaceWave*.48+plate*.27+roughPatch*.25));
   float d2Patch=texture2D(roundsSurfaceMap,vWorld.xz*.31+vec2(.11,.27)).b;
   float d2Wet=d2Wetness(d2Detail.b,d2Patch);
   float d2Contact=mix(1.,texture2D(roundsCourtMap,vec2((vWorld.x+14.)/28.,1.-vWorld.z/15.5)).g,roundsCourtReady);
   pooling=mix(pooling,mix(.12,.80,d2Wet)*d2Mask*mix(.38,1.,d2Contact),d2Active);
   float luminance=dot(color,vec3(.2126,.7152,.0722));
   float doorway=exp(-pow(vWorld.x*.16,2.))*exp(-max(0.,vWorld.z-1.)*.045);
   float opacity=reflectStrength*edge*pooling*(.18+.70*glancing)*smoothstep(.05,.58,luminance+.20)*mix(.91,1.24,doorway);
   color*=1.10;opacity=clamp(opacity,0.,mix(.84,.54,d2Active));
   gl_FragColor=vec4(color,opacity);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`};
 const floor=new Reflector(new T.PlaneGeometry(27,14),{textureWidth:272,textureHeight:160,multisample:0,clipBias:.002,shader});
 floor.name='Blue Hour wet court reflection';floor.position.set(0,.074,7);floor.rotation.x=-Math.PI/2;floor.material.transparent=true;floor.material.depthWrite=false;floor.material.side=T.FrontSide;floor.renderOrder=1;floor.camera.layers.set(REFLECTION_LAYER);floor.visible=false;
 const update=floor.onBeforeRender;let last=-Infinity,haveReflection=false,lastHigh=null,lastPosition=new T.Vector3(),lastRotation=new T.Quaternion();
 floor.userData.refresh=true;
 floor.onBeforeRender=function(r,s,c,...args){floor.material.uniforms.goldenSlate.value=goldenSlate.value;floor.material.uniforms.goldenSlateReady.value=goldenSlateReady.value;floor.material.uniforms.d2Slate.value=d2Slate.value;floor.material.uniforms.d2SlateReady.value=d2SlateReady.value;floor.material.uniforms.roundsCourtMap.value=courtIrradiance.value;floor.material.uniforms.roundsCourtReady.value=courtIrradianceReady.value;const now=performance.now(),high=!!floor.userData.high,moving=!!floor.userData.moving,delta=haveReflection?lastPosition.distanceTo(c.position):99,rot=haveReflection?1-Math.abs(lastRotation.dot(c.quaternion)):1;
 const changed=delta>.10||rot>.003||floor.userData.refresh||!haveReflection;
 // Cache a real reflected view while standing still at low quality; fade stale
 // projections during motion rather than sacrificing responsiveness. High
 // quality refreshes more often but never on every single animation frame.
 const refresh=changed&&(high?now-last>240:(!moving||!haveReflection)&&now-last>1000);
 if(refresh){if(lastHigh!==high){const w=high?544:272,h=high?320:160;floor.getRenderTarget().setSize(w,h);floor.material.uniforms.reflectTexel.value.set(1/w,1/h);lastHigh=high;}last=now;lastPosition.copy(c.position);lastRotation.copy(c.quaternion);floor.userData.refresh=false;const profile=floor.userData.profileStats,profileStart=profile?performance.now():0;update.call(this,r,s,c,...args);if(profile){profile.count++;profile.ms=performance.now()-profileStart}haveReflection=true;}
 const stability=haveReflection?Math.max(0,1-delta*.62-rot*8):0;
 floor.material.uniforms.reflectStrength.value=(high?1.0:.72)*(refresh?1:stability);if(floor.userData.profileStats)floor.userData.profileStats.strength=floor.material.uniforms.reflectStrength.value;
 };
 return floor;
}
