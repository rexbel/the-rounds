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
  // A face-on pane is almost clear; at grazing angles the real environment
  // reflection appears more pronounced. Avoid a flat gray curtain over the lobby.
  shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',
  '#include <normal_fragment_begin>\n float roundsGlassFacing=clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.);\n diffuseColor.a=mix(.24,.062,roundsGlassFacing);');
 };
 material.customProgramCacheKey=()=> 'rounds architectural fresnel glass golden v2';
 material.transparent=true;material.opacity=.135;material.depthWrite=false;material.roughness=.10;
 material.metalness=.045;material.envMapIntensity=.88;material.needsUpdate=true;
}
