/** Geometry-aware, static spatial illumination. The compact PNG contains
 * linear lighting data only: red=warm practical irradiance, green=contact/sky
 * accessibility, blue=sky visibility. Dynamic lights and reflections remain.
 */
import * as T from 'three';
const fallback=new T.DataTexture(new Uint8Array([0,255,255,255]),1,1,T.RGBAFormat);
fallback.colorSpace=T.NoColorSpace;fallback.needsUpdate=true;
export const courtIrradiance={value:fallback},courtIrradianceReady={value:0};
export async function loadCourtIrradiance(){
 try{
  const t=await new T.TextureLoader().loadAsync('/environment/court-irradiance.png');
  t.name='Baked original world-space court irradiance';t.colorSpace=T.NoColorSpace;
  t.wrapS=t.wrapT=T.ClampToEdgeWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;
  t.generateMipmaps=true;t.needsUpdate=true;courtIrradiance.value=t;courtIrradianceReady.value=1;return true;
 }catch(e){console.warn('Optional court lighting unavailable; original lighting retained',e);return false}
}
const clearPanes=new WeakSet();
export function clearArchitecturalGlass(material){
 if(clearPanes.has(material))return;clearPanes.add(material);
 const prior=material.onBeforeCompile;
 material.onBeforeCompile=shader=>{
  prior?.call(material,shader);
  // Thin dielectric approximation: clear through the center, visibly
  // reflective at grazing angles, without a linear gray veil across the lobby.
  shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',
  '#include <normal_fragment_begin>\n float roundsGlassFacing=clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.);\n diffuseColor.a=.050+.190*pow(1.-roundsGlassFacing,3.);');
 };
 material.customProgramCacheKey=()=> 'rounds architectural fresnel glass d1b optical v3';
 material.transparent=true;material.opacity=.135;material.depthWrite=false;material.roughness=.16;
 material.metalness=0;material.envMapIntensity=.72;material.needsUpdate=true;
}
