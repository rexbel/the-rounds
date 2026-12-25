/** Original generated texture atlases authored for this hospital.
 * The material image is split into independently mapped tile textures so
 * mipmapping cannot bleed neighboring quadrants at a grazing viewing angle.
 * Window interiors are mapped only on the actual world-authored window panes.
 */
import * as T from 'three';
const white = new T.DataTexture(new Uint8Array([255,255,255,255]),1,1,T.RGBAFormat);
white.colorSpace=T.SRGBColorSpace;white.needsUpdate=true;
const slots=Object.fromEntries(['brick','limestone','slate','walnut','bark'].map(k=>[k,{value:white}]));
export const materialAtlasReady={value:0};export const goldenAlbedoReady={value:0};const barkReady={value:0};
export const windowAtlasReady={value:0};
export const windowAtlas={value:white};
const settings={brick:{scale:[.78,.78],mix:.83},limestone:{scale:[.86,.86],mix:.78},slate:{scale:[.66,.66],mix:.78},walnut:{scale:[.90,.52],mix:.84},bark:{scale:[1.15,.78],mix:.94}};
export function originalSurface(name){
 let key=null;
 if(/brownstone|brick|masonry/i.test(name))key='brick';
 else if(/tree bark|bark/i.test(name))key='bark';
 else if(/limestone|stone · cool|stone curb|planter honed|planter stone/i.test(name))key='limestone';
 else if(/bluestone|wet paver/i.test(name))key='slate';
 else if(/walnut|timber|wood grain|bench slat|oak/i.test(name)&&!/bark|tree/i.test(name))key='walnut';
 return key?{key,texture:slots[key],...settings[key],ready:key==='bark'?barkReady:materialAtlasReady,mix:/planter/i.test(name)?.54:settings[key].mix}:null;
}
function canvasTexture(canvas,label,repeat){const t=new T.CanvasTexture(canvas);t.name=label;t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=2;if(repeat)t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.needsUpdate=true;return t;}
async function loadMaterials(){const img=await new T.ImageLoader().loadAsync('/environment/material-atlas.webp');const w=img.naturalWidth/2,h=img.naturalHeight/2;const tiles=[['brick',0,0],['limestone',1,0],['slate',0,1],['walnut',1,1]];
 for(const [name,x,y] of tiles){const canvas=document.createElement('canvas');canvas.width=canvas.height=512;const ctx=canvas.getContext('2d');ctx.drawImage(img,x*w+1,y*h+1,w-2,h-2,0,0,512,512);slots[name].value=canvasTexture(canvas,`Original Blue Hour ${name}`,true)}
 materialAtlasReady.value=1;
 // Dedicated original slate tile overrides only that slot; other approved quadrants stay byte-identical.
 try{const slate=await new T.TextureLoader().loadAsync('/environment/golden-slate-albedo.webp');slate.name='Original Golden Entrance slate albedo';slate.colorSpace=T.SRGBColorSpace;slate.wrapS=slate.wrapT=T.RepeatWrapping;slate.minFilter=T.LinearMipmapLinearFilter;slate.magFilter=T.LinearFilter;slate.anisotropy=2;slate.generateMipmaps=true;slate.needsUpdate=true;const old=slots.slate.value;slots.slate.value=slate;goldenAlbedoReady.value=1;old.dispose();}catch(e){console.warn('Optional Golden slate albedo unavailable; original atlas retained',e)}
}
async function loadWindows(){const img=await new T.ImageLoader().loadAsync('/environment/window-atlas.webp');const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;canvas.getContext('2d').drawImage(img,0,0,1024,1024);windowAtlas.value=canvasTexture(canvas,'Original Blue Hour four window interiors',false);windowAtlasReady.value=1;}
async function loadBark(){const img=await new T.ImageLoader().loadAsync('/environment/tree-bark.webp');const canvas=document.createElement('canvas');canvas.width=canvas.height=768;canvas.getContext('2d').drawImage(img,0,0,768,768);slots.bark.value=canvasTexture(canvas,'Original urban mottled bark',true);barkReady.value=1;}
export async function loadOriginalAtlases(){const results=await Promise.allSettled([loadMaterials(),loadWindows(),loadBark()]);for(const result of results)if(result.status==='rejected')console.warn('Optional original texture atlas unavailable; procedural fallback retained',result.reason);return{materials:materialAtlasReady.value===1,windows:windowAtlasReady.value===1};}
const windowDetailed=new WeakSet();
export function enhanceFacadeWindow(material){
 if(!material?.isMeshStandardMaterial||material.map||windowDetailed.has(material))return false;
 const name=material.name||'',warm=/^Amber interior glow$/i.test(name),dim=/^Dim warm window$/i.test(name),cool=/^Cool lit glass$/i.test(name),dark=/^Facade tinted glass$/i.test(name);
 if(!warm&&!dim&&!cool&&!dark)return false;windowDetailed.add(material);
 const factor=warm?1.02:dim?.48:cool?.35:.14,warmChoice=warm||dim;
 material.onBeforeCompile=shader=>{
  shader.uniforms.roundsWindowAtlas=windowAtlas;shader.uniforms.roundsWindowReady=windowAtlasReady;
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 roundsWindowWorld;').replace('#include <begin_vertex>','#include <begin_vertex>\nroundsWindowWorld=(modelMatrix*vec4(position,1.0)).xyz;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
   varying vec3 roundsWindowWorld;uniform sampler2D roundsWindowAtlas;uniform float roundsWindowReady;
   float roundsWindowHash(vec2 p){return fract(sin(dot(p,vec2(137.3,233.5)))*42758.5631);}
  `).replace('#include <color_fragment>',`#include <color_fragment>
   float windowMask=0.;vec3 interior=vec3(.0);vec3 paneNormal=abs(normalize(cross(dFdx(roundsWindowWorld),dFdy(roundsWindowWorld))));
   if(roundsWindowReady>.5&&paneNormal.z>.92){
    vec3 p=roundsWindowWorld;float wing=sign(p.x)*8.1;vec2 q=vec2((p.x-wing+4.05)/2.03,(p.y-1.5)/2.55);vec2 cell=floor(q+.5);vec2 center=vec2(wing-4.05+cell.x*2.03,1.5+cell.y*2.55);vec2 inner=(p.xy-center)/1.48+.5;
    bool hospital=abs(p.z-.14)<.026&&abs(p.x)>3.1&&abs(p.x)<13.1&&cell.x>=0.&&cell.x<=4.&&cell.y>=0.&&cell.y<=2.&&all(greaterThanEqual(inner,vec2(-.005)))&&all(lessThanEqual(inner,vec2(1.005)));
    float rowStart=p.x<0.?21.3:18.5;float townRow=floor((abs(p.x)-rowStart)/6.8+.5);float town=sign(p.x)*(rowStart+townRow*6.8);vec2 tc=floor(vec2((p.x-town)/2.1,(p.y-1.63)/2.52)+.5);vec2 townCenter=vec2(town+tc.x*2.1,1.63+tc.y*2.52);vec2 townUv=(p.xy-townCenter)/vec2(1.02,1.43)+.5;
    bool townhouse=abs(p.z-1.7175)<.027&&townRow>=0.&&townRow<=2.&&abs(tc.x)<=1.&&tc.y>=0.&&tc.y<=3.&&all(greaterThanEqual(townUv,vec2(-.005)))&&all(lessThanEqual(townUv,vec2(1.005)));
    float towerFloor=floor((p.y-8.53)/2.55+.5);vec2 towerCenter=vec2(sign(p.x)*1.34,8.53+towerFloor*2.55);vec2 towerUv=(p.xy-towerCenter)/vec2(1.55,1.69)+.5;
    bool tower=abs(p.z-.15)<.03&&towerFloor>=0.&&towerFloor<=1.&&abs(p.x)<2.45&&all(greaterThanEqual(towerUv,vec2(-.005)))&&all(lessThanEqual(towerUv,vec2(1.005)));
    vec2 westUv=(p.xy-vec2(wing-4.05+cell.x*2.03,10.05))/vec2(1.48,1.40)+.5;
    bool westUpper=p.x< -3.1&&p.x> -13.1&&abs(p.z-.14)<.026&&cell.x>=0.&&cell.x<=4.&&all(greaterThanEqual(westUv,vec2(-.005)))&&all(lessThanEqual(westUv,vec2(1.005)));
    float galleryCell=floor((p.x-5.75)/1.12+.5);vec2 galleryUv=(p.xy-vec2(5.75+galleryCell*1.12,5.24))/vec2(1.03,1.91)+.5;
    bool gallery=abs(p.z-1.995)<.03&&galleryCell>=0.&&galleryCell<=6.&&all(greaterThanEqual(galleryUv,vec2(-.005)))&&all(lessThanEqual(galleryUv,vec2(1.005)));
    if(hospital||townhouse||tower||westUpper||gallery){
      // Window colors come from their own material class; deterministic
      // position hashing selects different original room scenes per bay.
      vec2 seed=gallery?vec2(galleryCell,21.):tower?vec2(sign(p.x),towerFloor+11.):westUpper?vec2(cell.x,14.):hospital?vec2(cell.x+wing,cell.y):vec2(tc.x+town,tc.y);float variation=roundsWindowHash(seed);
      float choice=${warmChoice?'floor(variation*3.)':'3.'};vec2 quad=vec2(mod(choice,2.),1.-floor(choice/2.));vec2 uvLocal=gallery?galleryUv:tower?towerUv:westUpper?westUv:hospital?inner:townUv;
      vec2 paneUv=(quad+mix(vec2(.028),vec2(.972),clamp(uvLocal,0.,1.)))*.5;
      interior=texture2D(roundsWindowAtlas,paneUv).rgb*(.78+.36*roundsWindowHash(seed+vec2(9.0)));windowMask=1.;
      diffuseColor.rgb=mix(diffuseColor.rgb,interior*${warmChoice?'.74':'.32'}+vec3(.009),.88);
    }
   }
  `).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   // Preserve each original window class's relative illumination and PBR
   // glass response. Interior art becomes a restrained emissive lightmap.
   totalEmissiveRadiance=mix(totalEmissiveRadiance,interior*${factor.toFixed(2)},windowMask*.92);
  `);
 };
 material.customProgramCacheKey=()=>`rounds-facade-interior-v3-${name}`;material.needsUpdate=true;return true;
}
