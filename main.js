import './style.css';
import {setLoadingState,createRenderPending} from './loading-wheel.js';
import {floorById,populateExtraFloor,disposeExtraFloor} from './public-extra-floors.js';
import {badges,syncBadges,renderBadgeButton} from './public-badges.js';
import {makeLocalModelLoader,renderBudget,withDeadline,MOBILE_QUERY} from './public-loading.js';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import RAPIER from '@dimforge/rapier3d-compat';
import {cameraCandidate,keepCameraClear,clearDistance,setCampusCameraBoxes} from './camera-rig.js';
import {loadOptionalRoundsStaff,validateRoundsStaff,disposeUnusedRounds} from './rounds-staff.js';
import {loadOptionalHero,disposeUnusedHero} from './playable-doctor.js';
import {DirectoryFlow} from './directory-flow.js';
import {EntryState,createEntryScene} from './entry-experience.js';
import {DIRECTORY,createDirectoryCanvas,drawDirectory,setCampusMapProjects} from './campus-map.js';
import {directoryEligible,directoryPoint,directoryPointerHit,pointerTap} from './world-interactions.js';
import {setRouteMission,setGuideLabel,updateRouteHUD,setDirectoryPhase} from './hud.js';
import {enhanceSurface,makeBlueHourEnvironment,makeWetCourtReflection,reflectionLayer,reflectionCandidate} from './lookdev.js';
import {loadOriginalAtlases} from './surface-atlas.js';
import {loadCourtIrradiance,clearArchitecturalGlass} from './court-lighting.js';
import {extendForegroundCanopy} from './streetscape.js';
import {loadGoldenSlate,loadGoldenDetails,disposeGoldenDetails,enhanceGoldenFoliage} from './golden-lighting.js';
import {createMotionRig,updateMotionRig} from './locomotion.js';
import {updateRocketboxRig} from './rocketbox-motion.js';
import {loadOptionalRocketbox,selectRocketboxHero} from './rocketbox-hero.js';
import {retiredPhysicsBoxes,interiorPhysicsBoxes,interiorRooms} from './interior-layout.js';
import {stepFacingMotion,guideApproachSpeed,MOTION_TEMPO} from './player-motion.js';
import {buildGuideRoute} from './guide-route.js';
import {PROJECTS,projectById,loadOptionalCampusAsset,validateCampusAsset,validateCampusAssetAgainstReference,disposeCampusAsset,physicalProjectContext,chooseProjectBearing,ProjectProgress,completesCoreReview,CAMPUS_PHYSICS_BOXES,CAMPUS_CAMERA_BOXES} from './campus-projects.js';
import {buildProjectRoute,buildCampusCoreRoute} from './campus-project-routes.js';
import {mountProjectIndex,syncProjectIndex,populateProject} from './campus-project-ui.js';
import {headingYaw,turnTowards,resolvedForward} from './facing.js';
import {createNpcBehavior,advanceNpc} from './npc-behavior.js';
import {createStationRoutine,advanceStation,applyStationPose} from './npc-station.js';
import {ENTRANCE,entranceFraction,entranceCenter,entranceNear,entranceOccupied} from './door-motion.js';
import {finishChallenge,clearChallenges} from './explore-games.js';
import {handoffDecision,reviewReceipt} from './handoff-exercise.js';
import {loadReceptionSeating,disposeReceptionSeating,prepareReceptionSeating} from './reception-seating.js';
import {loadOakPair,disposeOakPair,prepareOakPair} from './oak-pair.js';
import {loadPlanterOak,disposePlanterOak,mountPlanterOak} from './planter-oak.js';
const $=s=>document.querySelector(s),viewport=$('#viewport'),V=(x,y,z)=>new T.Vector3(x,y,z);
let renderer,scene,camera,composer,bloom,world,controller,playerBody,playerCollider,doctor,rig,npcs=[],doors=[],doorCollider,entrancePanelColliders=[],doorOpen=0,ready=false,poor=false,mobile=matchMedia(MOBILE_QUERY).matches,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,quality=!mobile,last=0,lastDraw=-1,dirty=true,slowFrames=0,stage=0,mode='none',guided=[],yaw=.26,drag=null,clock=0,weather,stationScreen,marker,markerHalo,markerLight,toastTimer,contactShadow,castShadow,walkSpeed=0,cameraMoving=false,actualBearing=.26;
const initialMobile=mobile,saveData=!!navigator.connection?.saveData;let worldDetailQueued=false,networkBytes=0,lastNetworkStatus=0;
let focusReturn=null,activePanel=null,blueHourEnvironment=null,wetCourt=null,qualityMode='auto',severeFrames=0,lowMotionRatio=.70,idleSince=0,sharpIdle=false,guideStuckTime=0;
const fixtureHalos=[],courtGlows=[];
const entry=new EntryState(),mapFlow=new DirectoryFlow();let entryView=null,entryDirty=true,entryLast=0,entryDrag=null,directoryMesh=null,directoryCanvas=null,directoryTexture=null,directoryKey='',directoryNear=false,mapFocusReturn=null;let campusHospitalRoot=null,projectMarkers=new Map(),projectProgress=new ProjectProgress(),projectDestination=null,physicalCase=false,nestedMapFocus=null;
$('#hud-layer').inert=true;
const ambientFrustum=new T.Frustum(),ambientViewProjection=new T.Matrix4(),ambientSphere=new T.Sphere(V(0,0,0),1.22);
const arrivalSpawn=V(0,.08,9.8),careWaypoint=V(6.5,.08,-7.4);
let pos=V(0,0.08,9.8),velocity=V(0,0,0),camGoal=V(0,0,0),look=V(0,1.45,0),keys=new Set,joy={x:0,y:0},modal=false,verified=false,reviewed=false;
const missionData=[
 {chapter:'ARRIVAL',title:'Welcome to my world.',text:'Walk toward the illuminated hospital entrance. Your first round begins inside.',objective:'Enter the hospital',button:'Guide me to the entrance',target:V(0,.08,-1.2)},
 {chapter:'THE ATRIUM',title:'Start with the human.',text:'Meet the team at reception. Every product begins with understanding the people who use it.',objective:'Check in at reception',button:'Guide me to reception',target:V(-3.45,.08,-3.80)},
 {chapter:'CLINICAL INTELLIGENCE',title:'Make evidence visible.',text:'Follow the hospital street to the private Enlace handoff room. Try reviewing an AI extracted fact against the original note.',objective:'Reach the Enlace terminal',button:'Guide me to Enlace',target:V(6.50,.08,-10.82)},
 {chapter:'ROUNDS COMPLETE',title:'Evidence. Judgment. Action.',text:'You checked the evidence and recorded human review. Explore my other projects anytime.',objective:'Case reviewed',button:'Revisit the Enlace station',target:V(6.50,.08,-10.82)}
];
const worldPending=createRenderPending({update:(state,label)=>{const hud=$('#world-loading');setLoadingState(hud,state,label);hud.hidden=state!=='loading';}});let worldToken=null;
function entryLoading(state,label){for(const button of [$('#begin-rounds'),$('#map-begin')])setLoadingState(button,state,label);}
function syncWheelMotion(){document.documentElement.toggleAttribute('data-reduce-motion',reduced)}
syncWheelMotion();
const progress=(text,p)=>{$('#load-label').textContent=text;$('#load-progress').style.width=p+'%';$('.load-track').setAttribute('aria-valuenow',String(Math.round(p)));entryDirty=true};
function updateEntryDirectoryTarget(rect){const b=$('#stage-directory');b.hidden=!rect;b.dataset.anchored=String(!!rect);if(!rect){if(document.activeElement===b)$('#entry-directory').focus({preventScroll:true});return}for(const [property,key] of [['--kiosk-left','left'],['--kiosk-top','top'],['--kiosk-width','width'],['--kiosk-height','height']])b.style.setProperty(property,rect[key]+'px')}
function completeEntry(id){if(entry.phase!=='loading')return;entry.complete(id);progress(entry.progress>=.8?'Preparing the clinical campus…':('Preparing campus · '+entry.completed.size+' of '+entry.total+' checks'),entry.progress*100)}
function beginRounds(){entryDrag=null;if(modal||mapFlow.phase!=='closed'||!entry.start())return;worldToken=worldPending.start('Opening campus…');if(!reduced)$('#game').classList.add('entry-transition');clearInput();$('#loading').hidden=true;$('#hud-layer').inert=modal;entryView?.close();entryView=null;renderer.shadowMap.needsUpdate=true;last=performance.now();dirty=true;$('#route-announcement').textContent='Your rounds have begun. Use W A S D, arrow keys, touch, or Guide me.';syncProjects();if(!modal)$('#auto').focus({preventScroll:true});queueWorldDetail()}
function failEntry(message){if(entry.phase==='fallback')return;worldPending.cancel();entryLoading('error','Campus unavailable');entry.fail();projectMarkers.clear();projectDestination=null;campusHospitalRoot=null;syncProjects();mapFlow.fallback();if(mapFlow.phase!=='closed')mapFocusReturn=$('#entry-directory');clearInput();guided=[];mode='none';velocity.set(0,0,0);$('#auto').disabled=true;$('#fast-route').disabled=true;$('#quality').disabled=true;setDirectoryPhase(false,arrivalSpawn,missionData[0].target);syncDirectoryVisibility();entryView?.close();entryView=null;updateEntryDirectoryTarget(null);$('#loading').classList.remove('has-vignette');$('#entry-rotate').hidden=true;entryDrag=null;ready=false;$('#hud-layer').inert=true;$('#loading').hidden=false;$('#begin-rounds').disabled=true;$('#map-begin').disabled=true;$('#load-label').textContent=message;entryDirty=true;if(!modal){if(mapFlow.active&&!canFocus(document.activeElement))$('#map-resume').focus({preventScroll:true});else if(!mapFlow.active&&!canFocus(document.activeElement))$('#entry-directory').focus({preventScroll:true})}}
function m(color,rough=.68,metal=0){return new T.MeshStandardMaterial({color,roughness:rough,metalness:metal})}
function mesh(geo,mat,x,y,z,parent=scene){const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function box(w,h,d,x,y,z,mat,parent=scene){return mesh(new T.BoxGeometry(w,h,d),mat,x,y,z,parent)}
function sign(text,sub,w,h,x,y,z,opts={}){let c=document.createElement('canvas');c.width=1024;c.height=256;let g=c.getContext('2d');if(opts.bg){g.fillStyle=opts.bg;g.fillRect(0,0,1024,256)}g.fillStyle=opts.fg||'#ecdcbe';g.font='600 84px Georgia';g.textAlign='center';g.textBaseline='middle';g.fillText(text,512,sub?104:128,980);if(sub){g.font='500 26px system-ui';g.fillStyle=opts.subcolor||'#d8c49d';g.fillText(sub,512,191,960)}let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;let material=new T.MeshBasicMaterial({map:t,transparent:!opts.bg,side:T.DoubleSide,depthWrite:false});let o=new T.Mesh(new T.PlaneGeometry(w,h),material);o.position.set(x,y,z);scene.add(o);return o}
function spot(x,y,z,c,p,d=12){let l=new T.PointLight(c,p,d,2);l.position.set(x,y,z);l.layers.enable(reflectionLayer);scene.add(l);return l}
function glowTexture(){let c=document.createElement('canvas');c.width=c.height=128;let g=c.getContext('2d');let gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,205,114,.6)');gr.addColorStop(.3,'rgba(255,166,78,.33)');gr.addColorStop(1,'rgba(255,150,50,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);return new T.CanvasTexture(c)}
function groundGlow(x,z,scale,map){let o=new T.Mesh(new T.PlaneGeometry(scale,scale),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.20}));o.rotation.x=-Math.PI/2;o.position.set(x,.09,z);scene.add(o);courtGlows.push(o)}
function setupRenderer(){scene=new T.Scene();scene.fog=new T.FogExp2(0x526989,.009);camera=new T.PerspectiveCamera(mobile?66:64,1,.08,160);renderer=new T.WebGLRenderer({antialias:!mobile,powerPreference:mobile?'low-power':'high-performance',alpha:false});renderer.setPixelRatio(renderBudget({mobile,dpr:devicePixelRatio,high:quality,saveData}).pixelRatio);renderer.shadowMap.enabled=quality;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;viewport.append(renderer.domElement);
 let pmrem=new T.PMREMGenerator(renderer),env=new RoomEnvironment();let tex=pmrem.fromScene(env,.035);scene.environment=tex.texture;scene.environmentIntensity=.17;env.dispose();pmrem.dispose();
 // Original blue-hour skyline: broader cool horizon, darker upper sky,
 // soft cloud variation and a rough-surface environment generated locally.
 try{blueHourEnvironment=makeBlueHourEnvironment(renderer)}catch(error){console.warn('Dusk reflection environment unavailable; using standard lighting',error)}
 const skyGeo=new T.SphereGeometry(145,40,24),skyMat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{},vertexShader:'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:`
 varying vec3 v;
 void main(){vec3 d=normalize(v);float h=d.y;vec3 horizon=vec3(.24,.34,.55);vec3 medium=vec3(.070,.145,.34);vec3 zenith=vec3(.014,.035,.105);vec3 c=mix(horizon,medium,smoothstep(-.06,.3,h));c=mix(c,zenith,smoothstep(.28,.92,h));float cloud=pow(max(0.,sin(d.x*15.+sin(d.z*8.))*sin(d.z*10.+h*21.)),3.)*exp(-pow((h-.18)*4.,2.));c+=cloud*vec3(.018,.027,.036);gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
 const sky=new T.Mesh(skyGeo,skyMat);sky.layers.enable(reflectionLayer);scene.add(sky);
 const hemi=new T.HemisphereLight(0x96b0de,0x6b5140,.31);hemi.layers.enable(reflectionLayer);scene.add(hemi);
 const moon=new T.DirectionalLight(0x9bbcf8,.31);moon.position.set(-21,27,16);moon.castShadow=true;moon.shadow.mapSize.set(1024,1024);Object.assign(moon.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:1,far:90});moon.shadow.normalBias=.028;moon.shadow.bias=-.0002;moon.shadow.radius=2;moon.layers.enable(reflectionLayer);scene.add(moon);
 const rim=new T.DirectionalLight(0xf0b578,.17);rim.position.set(22,10,-10);rim.layers.enable(reflectionLayer);scene.add(rim);const fill=new T.DirectionalLight(0xf3d1ad,.13);fill.position.set(-5,6,14);fill.layers.enable(reflectionLayer);scene.add(fill);
 const glow=glowTexture();
 // Tiny fixture-local radiance halos (high quality only) rather than a
 // global bloom pass. They stay depth-tested against the real soffit.
 const haloMat=new T.SpriteMaterial({map:glow,transparent:true,depthTest:true,depthWrite:false,opacity:.29,blending:T.AdditiveBlending,toneMapped:false});
 for(const [x,z] of [[-3.65,2.05],[-2.4,2.65],[-.85,2.9],[.85,2.9],[2.4,2.65],[3.65,2.05]]){const halo=new T.Sprite(haloMat);halo.position.set(x,4.925,z);halo.scale.set(.45,.24,1);halo.visible=false;scene.add(halo);fixtureHalos.push(halo)}
 // Local warm practicals under the curved soffit and within the visible lobby.
 function pool(x,y,z,intensity,target,shadowed=false){const light=new T.SpotLight(0xffbd76,intensity,13,Math.PI/3,.70,2);light.position.set(x,y,z);light.target.position.set(target,0,z+.35);light.layers.enable(reflectionLayer);if(shadowed){light.castShadow=true;light.shadow.mapSize.set(512,512);light.shadow.normalBias=.025;light.shadow.bias=-.00015;light.shadow.camera.near=.25;light.shadow.camera.far=13;}scene.add(light,light.target)}
 pool(-2.9,4.76,2.0,57,-2.9,true);pool(2.9,4.76,2.0,57,2.9);
 spot(-1.55,4.04,1.7,0xffad65,17,10);spot(1.55,4.04,1.7,0xffad65,17,10);spot(0,4.55,-2.9,0xffa45c,122,12);spot(0,5.66,-2.8,0xffc179,55,7);spot(0,3.15,-14.2,0xffae6b,47,11);spot(-5.4,3.6,-5,0xffa95b,104,12);spot(2,5,-9,0xffb673,88,14);spot(7.4,3.5,-13,0xc2dbe2,37,10);
 for(let x of [-6,6]){spot(x,3.9,10.4,0xffc18a,27,7);groundGlow(x,10.4,4.0,glow)}
 groundGlow(0,2.8,7.5,glow);groundGlow(8.5,2.35,5.6,glow);for(let x of [-3.8,3.8])for(let z of [2.2,6.6,10.8])groundGlow(x,z,1.6,glow);
 try{wetCourt=mobile?null:makeWetCourtReflection(renderer);if(wetCourt)scene.add(wetCourt)}catch(error){console.warn('Optional planar reflection unavailable',error)}
 resize();
}
function resize(){if(!renderer)return;entryDirty=true;mobile=matchMedia(MOBILE_QUERY).matches;dirty=true;let w=viewport.clientWidth,h=viewport.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=mobile?67:(pos.z<-.5?64:66);camera.updateProjectionMatrix();composer?.setSize(w,h)}
function directionalSign(title,subtitle,x,y,z,rot=0,w=2.6){
 const c=document.createElement('canvas');c.width=768;c.height=256;let g=c.getContext('2d');g.fillStyle='#18353c';g.fillRect(0,0,768,256);g.fillStyle='#a9d6c7';g.fillRect(0,0,12,256);g.fillStyle='#ebd7ad';g.font='600 34px system-ui';g.fillText(subtitle.toUpperCase(),40,65);g.fillStyle='#f2f5e7';g.font='700 66px system-ui';g.fillText(title,40,151,700);g.fillStyle='#91c6bd';g.fillRect(40,192,688,4);let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 let panel=mesh(new T.PlaneGeometry(w,w/3),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}),x,y,z);panel.rotation.y=rot;panel.castShadow=false;return panel;
}
// This authorized local CC0 HDRI is used exclusively as environment lighting,
// never as the visible background. It loads after the playable scene is ready.
async function loadEveningEnvironment(){
 if(!renderer||!ready)return;
 let source=null,pmrem=null;
 try{
  source=await new HDRLoader().loadAsync('/environment/modern_evening_street_1k.hdr');
  if(!ready)return;
  source.mapping=T.EquirectangularReflectionMapping;
  pmrem=new T.PMREMGenerator(renderer);const filtered=pmrem.fromEquirectangular(source).texture;
  const oldSky=blueHourEnvironment;blueHourEnvironment=filtered;
  scene.traverse(o=>{if(!o.isMesh)return;for(const mat of Array.isArray(o.material)?o.material:[o.material])if(mat?.isMeshStandardMaterial&&mat.envMap&&mat.envMap===oldSky){mat.envMap=filtered;mat.envMapIntensity=.46;mat.needsUpdate=true}});
  scene.environment=filtered;scene.environmentIntensity=.18;if(wetCourt)wetCourt.userData.refresh=true;dirty=true;
 }catch(error){console.warn('Optional evening HDRI unavailable; using authored dusk gradient',error)}
 finally{source?.dispose();pmrem?.dispose()}
}
function applyWorldMaterials(root){
 root.traverse(o=>{if(!o.isMesh)return;o.castShadow=true;o.receiveShadow=true;let ms=Array.isArray(o.material)?o.material:[o.material];
  for(let a of ms){enhanceSurface(a,blueHourEnvironment);enhanceGoldenFoliage(a);if(reflectionCandidate(a))o.layers.enable(reflectionLayer);
   if(a.name==='Atrium Glass'){clearArchitecturalGlass(a);a.side=T.DoubleSide;a.color.set(0xafc5ce);o.castShadow=false;o.renderOrder=2;}
   if(a.name==='Powder coated metal'&&!a.roughnessMap)a.roughness=Math.max(.30,Math.min(.42,a.roughness));
   if(a.name==='Terrazzo pale'){a.color.set(0xb9956b);a.roughness=.40;}
   if(a.name==='Terrazzo warm'){a.color.set(0xc2a071);a.roughness=.42;}
   if(a.name==='Terrazzo grey'){a.color.set(0x98816a);a.roughness=.43;}
   if(a.name==='Ceiling light'){a.color.set(0xffd29a);a.emissive.set(0xffbb73);a.emissiveIntensity=2.05;}
   if(a.name==='Marquee warm copper'){a.color.set(0x765334);a.roughness=.59;a.metalness=.46;}
   if(a.name==='Marquee patinated bronze'){a.color.set(0x625044);a.roughness=.40;a.metalness=.72;}
   if(a.name==='Golden entrance warm cove'){a.emissive.set(0xffb65f);a.emissiveIntensity=2.0;}
   if(a.name==='Golden entrance bronze detail'){a.roughness=.43;a.metalness=.64;}
   if(/Golden canopy broadleaf|Golden bough bark|Golden hydrangea bloom/i.test(a.name))o.layers.enable(reflectionLayer);
   if(/^(Leaf card|Plant leaf card|Hydrangea card)/i.test(a.name)&&a.map){a.alphaTest=.47;a.transparent=false;a.depthWrite=true;a.side=T.DoubleSide;a.roughness=.77;a.metalness=0;a.color.set(a.name==='Leaf card green'?0xd4d9be:a.name==='Leaf card red'?0xc6aca7:0xffffff);a.needsUpdate=true;}

  }
 });
}
function bakedContactShadows(){
 const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');const r=g.createRadialGradient(64,64,2,64,64,64);r.addColorStop(0,'rgba(4,8,16,.66)');r.addColorStop(.40,'rgba(4,8,16,.40)');r.addColorStop(1,'rgba(5,12,25,0)');g.fillStyle=r;g.fillRect(0,0,128,128);
 const places=[];for(let x of [-7.8,7.8])for(let z of [-3,-9,-15])places.push([x,z,1.7,1.7]);for(let [x,z] of [[-7.5,-2.6],[7.1,-2.4],[-4,-10],[1.9,-9.8],[-3.3,-16],[3.2,-16.7],[-5.7,5.9],[5.7,5.9],[-10,8],[10,8]])places.push([x,z,1.7,1.5]);for(let [x,z] of [[-5.7,7.2],[6.4,7.2]])places.push([x,z,3.2,3.0]);for(let [x,z] of [[-6.95,4.3],[7.0,4.3]])places.push([x,z,2.7,1.15]);for(let x of [-3.8,3.8])for(let z of [2.2,6.6,10.8])places.push([x,z,.85,.85]);places.push([-11.1,4.6,2.4,4.7],[-3.4,8.25,1.7,.94],[-5.50,.36,1.65,1.45],[5.50,.36,1.65,1.45]);for(let x of [-10.8,10.8])for(let z of [-3.3,-7.4,-14.4])places.push([x,z,1.7,4.0]);places.push([-5.4,-5.45,5.4,2.55],[6.5,-14.8,2.7,3.8],[6.5,-11.9,2.15,1.9],[-8.1,1.05,12.0,3.2],[8.1,1.05,12.0,3.2],[0,-17.8,24,2.2]);
 const tex=new T.CanvasTexture(c),mat=new T.MeshBasicMaterial({map:tex,depthWrite:false,transparent:true,opacity:.85,toneMapped:false});const shade=new T.InstancedMesh(new T.PlaneGeometry(1,1),mat,places.length);const tmp=new T.Object3D();tmp.rotation.x=-Math.PI/2;for(let i=0;i<places.length;i++){const [x,z,w,d]=places[i];tmp.position.set(x,.097,z);tmp.scale.set(w,d,1);tmp.updateMatrix();shade.setMatrixAt(i,tmp.matrix)}shade.renderOrder=4;shade.frustumCulled=false;scene.add(shade);
 // Soft elongated warm reflection under the glazing. Baked approximation,
 // no screen-space or planar reflection pass needed for low quality mode.
 const shine=new T.Mesh(new T.PlaneGeometry(5.3,9.0),new T.MeshBasicMaterial({map:glowTexture(),transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.23}));shine.position.set(0,.093,4.3);shine.rotation.x=-Math.PI/2;scene.add(shine);courtGlows.push(shine);
}
function configureScene(gltf){const hospital=gltf.scene;scene.add(hospital);hospital.updateMatrixWorld(true);bakedContactShadows();
 // Model reference empties establish spatial targets. Until collision geometry
 // is also model-driven, reject mismatched coordinates rather than routing
 // the player into untested space.
 function readAnchor(name,destination){const node=hospital.getObjectByName(name);if(!node)return;const value=node.getWorldPosition(new T.Vector3());if(value.distanceTo(destination)>.20){console.warn('Scene anchor outside tested navigation footprint:',name);return}destination.copy(value)}
 readAnchor('refArrival',arrivalSpawn);readAnchor('refDoor',missionData[0].target);readAnchor('refReception',missionData[1].target);readAnchor('refEnlace',missionData[2].target);missionData[3].target.copy(missionData[2].target);readAnchor('refCareWing',careWaypoint);pos.copy(arrivalSpawn);
 applyWorldMaterials(hospital);
 // Canopy lettering is original modeled brass, not a floating billboard.
 
 
 let screen=sign('ENLACE','EVIDENCE BEFORE ACTION',1.41,.75,6.5,1.62,-11.875,{bg:'#183d43',fg:'#b9ead8'});
 stationScreen=screen;
 const plinth=m(0x756f64,.67,.05),trim=m(0x9c7750,.30,.54);const signBase=box(1.46,.78,.48,4.92,.49,3.42,plinth);signBase.layers.enable(reflectionLayer);box(1.55,.09,.55,4.92,.90,3.42,trim);box(1.55,.71,.19,4.92,1.22,3.44,m(0x183b40,.32,.25));
 const dc=document.createElement('canvas');dc.width=640;dc.height=320;const dg=dc.getContext('2d');dg.fillStyle='#163c3e';dg.fillRect(0,0,640,320);dg.fillStyle='#e2c08a';dg.fillRect(4,4,632,5);dg.fillRect(4,311,632,5);dg.fillStyle='#eee2cc';dg.font='700 62px system-ui';dg.textAlign='left';dg.fillText('CARE',38,95);dg.fillText('TRANSITIONS',38,174);dg.font='500 37px system-ui';dg.fillText('←  VIA ENTRANCE',38,261);const dt=new T.CanvasTexture(dc);dt.colorSpace=T.SRGBColorSpace;const ds=new T.Mesh(new T.PlaneGeometry(1.47,.68),new T.MeshBasicMaterial({map:dt}));ds.position.set(4.92,1.22,3.55);scene.add(ds);
 const lens=new T.MeshStandardMaterial({color:0xf7d398,emissive:0xffc27f,emissiveIntensity:2.2});box(1.38,.038,.14,4.92,.88,3.67,lens).castShadow=false;groundGlow(4.92,3.62,2.1,glowTexture());

 // Architectural direction and inlays are authored in the V3 GLB.
 const metal=m(0x29474d,.35,.3),glass=new T.MeshStandardMaterial({color:0xd4e9eb,transparent:true,opacity:.18,roughness:.08,metalness:.08,depthWrite:false,side:T.DoubleSide});
 for(let s of [-1,1]){let door=new T.Group();door.position.set(s*.96,0,.1);scene.add(door);doors.push({group:door,side:s});clearArchitecturalGlass(glass);let g=box(1.82,3.24,.065,0,1.65,0,glass,door);g.castShadow=false;for(let x of [-.91,.91])box(.055,3.28,.085,x,1.65,0,metal,door);for(let y of [.04,3.28])box(1.84,.08,.09,0,y,0,metal,door);box(1.79,.08,.033,0,1.14,.045,m(0x9ec7bf),door)}
 // Small route light at the objective and in-world wayfinding strips.
 const circle=new T.RingGeometry(.65,.78,64);marker=new T.Mesh(circle,new T.MeshBasicMaterial({color:0xf4c784,side:T.DoubleSide,transparent:true,opacity:.95,depthWrite:false}));marker.rotation.x=-Math.PI/2;marker.position.copy(missionData[stage].target);marker.position.y=.105;scene.add(marker);
 markerHalo=new T.Mesh(new T.CircleGeometry(.64,48),new T.MeshBasicMaterial({color:0xf5bd70,transparent:true,opacity:.13,side:T.DoubleSide,depthWrite:false}));markerHalo.rotation.x=-Math.PI/2;markerHalo.position.copy(marker.position);scene.add(markerHalo);markerLight=spot(missionData[stage].target.x,.4,missionData[stage].target.z,0xffc976,5,3);
 // Architectural atmosphere: light rain outside, slender motion only in high quality.
 let coords=new Float32Array(76*6);for(let i=0;i<76;i++){let x=(Math.random()-.5)*32,y=Math.random()*8,z=Math.random()*18+.5;coords.set([x,y,z,x+.04,y+.24,z+.02],i*6)}let geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(coords,3));weather=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xb9d3e3,transparent:true,opacity:.08,depthWrite:false}));scene.add(weather);
}
function rigParts(root){return createMotionRig(root)}
function animateRig(rig,speed,dt,turnDelta=0,attentionYaw=0,style='default'){return (rig.kind==='rocketbox'?updateRocketboxRig:updateMotionRig)(rig,speed,dt,{reduced,turnDelta,groundY:.08,attentionYaw,style})}
// Inverse depth silhouette: only pixels that are behind opaque scenery show.
// Draw the normal avatar last so its own geometry never creates the effect.
function installPlayerVisibility(root){
 const parts=[];root.traverse(o=>{if(o.isMesh)parts.push(o)});
 const silhouette=new T.MeshBasicMaterial({color:0x9ce2db,transparent:true,opacity:.42,depthFunc:T.GreaterDepth,depthTest:true,depthWrite:false,toneMapped:false});
 for(const part of parts){
  const ghost=part.clone(false);ghost.name='Occlusion silhouette';ghost.material=silhouette;ghost.castShadow=false;ghost.receiveShadow=false;ghost.renderOrder=90;ghost.frustumCulled=false;part.parent.add(ghost);
  const prepare=material=>{const original=material.clone();original.transparent=true;original.depthWrite=true;return original};part.material=Array.isArray(part.material)?part.material.map(prepare):prepare(part.material);part.renderOrder=100;
 }
}
function setupPeople(legacyModel,playable,roundsAsset=null){const legacyReference=legacyModel.scene;const validation=validateRoundsStaff(roundsAsset?.scene,legacyReference);let roundsCandidate=validation.ok?roundsAsset.scene:null;if(roundsAsset&&!roundsCandidate){console.warn('Optional rounds model rejected; using existing character',validation.reason);disposeUnusedRounds(roundsAsset)}doctor=playable.root;scene.add(doctor);doctor.position.copy(pos);doctor.rotation.set(0,headingYaw(0,-1),0);rig=playable.rig||rigParts(doctor);
 doctor.traverse(o=>{if(o.isMesh)o.castShadow=false});
 const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,7,64,64,62);g.addColorStop(0,'rgba(0,0,0,.76)');g.addColorStop(.48,'rgba(0,0,0,.46)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
 contactShadow=new T.Mesh(new T.PlaneGeometry(1.20,.94),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,opacity:.86,toneMapped:false}));contactShadow.rotation.x=-Math.PI/2;contactShadow.renderOrder=6;scene.add(contactShadow);
 // CPU-friendly soft directional shadow; geometry-visible foot contact stays separate.
 const sc=document.createElement('canvas');sc.width=128;sc.height=256;const sd=sc.getContext('2d');sd.filter='blur(10px)';sd.fillStyle='rgba(9,12,19,.52)';sd.beginPath();sd.moveTo(48,230);sd.lineTo(77,230);sd.lineTo(84,175);sd.lineTo(102,99);sd.lineTo(91,68);sd.lineTo(78,66);sd.ellipse(64,48,15,23,0,0,Math.PI*2);sd.lineTo(43,70);sd.lineTo(29,100);sd.lineTo(44,173);sd.closePath();sd.fill();const st=new T.CanvasTexture(sc);castShadow=new T.Mesh(new T.PlaneGeometry(.95,2.25),new T.MeshBasicMaterial({map:st,transparent:true,depthWrite:false,toneMapped:false,opacity:.63}));castShadow.rotation.x=-Math.PI/2;castShadow.renderOrder=5;scene.add(castShadow);
 let npc=clone(legacyReference);npc.position.set(-5.6,.08,-6.55);npc.scale.multiplyScalar(.965);npc.traverse(o=>{if(o.isMesh&&/skin warm/i.test(o.material?.name||'')){o.material=o.material.clone();o.material.color.set(0x9e725b)}if(o.isMesh&&/white lab/i.test(o.material?.name||'')){o.material=o.material.clone();o.material.color.set(0xe4d6bb)}});npc.rotation.set(0,headingYaw(0,1),0);scene.add(npc);let r=rigParts(npc);npcs.push({rig:r,base:V(-5.6,.08,-6.55),stationary:true,staffRole:'reception',routine:createStationRoutine('reception')});
 let npc2=clone(legacyReference);npc2.traverse(o=>{if(o.isMesh&&/white lab|lab coat|coat cotton/i.test(o.material?.name||'')&&!o.material.map){o.material=o.material.clone();o.material.color.set(0x8bb7a9)}if(o.isMesh&&/skin warm/i.test(o.material?.name||'')){o.material=o.material.clone();o.material.color.set(0x7b4938)}});npc2.position.set(9.8,.08,-7.70);npc2.rotation.set(0,headingYaw(0,1),0);npc2.scale.multiplyScalar(.935);scene.add(npc2);npcs.push({rig:rigParts(npc2),base:V(9.8,.08,-7.70),stationary:true,staffRole:'nurse',routine:createStationRoutine('nurse')});
 // Outdoor staff remain on the outer plaza lanes, outside all authored
 // landscape proxies and the central player/guide path. Rounds optionally
 // uses its authored standalone visual; consultant retains the legacy clone.
 function addOutdoorStaff(roleName,palette,scale){
  const behavior=createNpcBehavior(roleName);let premium=roleName==='rounds'&&!!roundsCandidate,staff=premium?roundsCandidate:clone(legacyReference),staffRig;
  const prepare=()=>{staff.scale.multiplyScalar(scale);
   if(!premium)staff.traverse(o=>{if(!o.isMesh||Array.isArray(o.material))return;let key=o.material?.name||'';let tint=/white lab cotton|coat lining|coat seams/i.test(key)?palette.outer:/forest scrubs/i.test(key)?palette.scrubs:/dark teal trousers/i.test(key)?palette.trousers:/skin warm chestnut/i.test(key)?palette.skin:/skin warm shadow/i.test(key)?palette.shadow:/hair curl highlights|^hair$/i.test(key)?palette.hair:null;if(tint&&!o.material.map){o.material=o.material.clone();o.material.color.set(tint)}});
   staff.position.set(behavior.x,.08,behavior.z);staff.rotation.set(0,behavior.yaw,0);return rigParts(staff);
  };
  try{staffRig=prepare()}catch(error){if(!premium)throw error;console.warn('Optional rounds motion rig rejected; using existing character',error);disposeUnusedRounds(roundsAsset);roundsCandidate=null;premium=false;staff=clone(legacyReference);staffRig=prepare()}
  scene.add(staff);const shade=new T.Mesh(contactShadow.geometry,contactShadow.material);shade.rotation.x=-Math.PI/2;shade.scale.set(.83,.83,.83);shade.position.set(staff.position.x,.10,staff.position.z);scene.add(shade);
  npcs.push({rig:staffRig,outdoor:true,shade,behavior,modelVariant:premium?'rounds-staff':'legacy-doctor'});
 }
 addOutdoorStaff('rounds',{outer:0x314f66,scrubs:0x496a7e,trousers:0x253c57,skin:0xb68368,shadow:0x895740,hair:0x2a2728},.94);
 addOutdoorStaff('consultant',{outer:0xcac0b0,scrubs:0x7b6358,trousers:0x263b49,skin:0x83513a,shadow:0x5f3326,hair:0x352927},.98);
 installPlayerVisibility(doctor);
}
function collider(x,y,z,w,h,d){const tuple=[x,y,z,w,h,d];if(retiredPhysicsBoxes.some(b=>b.every((v,i)=>Math.abs(v-tuple[i])<1e-5)))return null;return world.createCollider(RAPIER.ColliderDesc.cuboid(w/2,h/2,d/2).setTranslation(x,y,z))}
function setupPhysics(extraBoxes=[]){world=new RAPIER.World({x:0,y:-9.81,z:0});playerBody=world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(pos.x,.94,pos.z));playerCollider=world.createCollider(RAPIER.ColliderDesc.capsule(.56,.31),playerBody);controller=world.createCharacterController(.035);controller.setApplyImpulsesToDynamicBodies(false);
 collider(-8.1,1.6,-.58,10.5,3.2,1.4);collider(8.1,1.6,-.58,10.5,3.2,1.4);for(let x of [-5.50,5.50])collider(x,1.60,.36,.81,3.20,.69);for(let x of [-2.3,2.3])collider(x,1.7,0,.78,3.4,.12);
 doorCollider=collider(0,1.65,.10,3.70,3.3,.10);
 for(let x of [-12.8,12.8])collider(x,2,-9.3,.4,4,18.6);collider(0,1.5,-18.5,25.8,3,.35);
 // outer limits keep players within the authored experience.
 collider(-15.3,1.5,8,.6,3,17);collider(15.3,1.5,8,.6,3,17);collider(0,1.5,14.3,31,3,.45);
 for(let x of [-7.8,7.8])for(let z of [-3,-9,-15])collider(x,1.5,z,.48,3,.48);
 collider(-5.4,.64,-5.45,4.75,1.3,1.25);for(let x of [-10.8,10.8])for(let z of [-3.3,-7.4,-14.4])collider(x,.6,z,.95,1.2,2.75);
 for(let [x,z] of [[-7.5,-2.6],[7.1,-2.4],[-4,-10],[1.9,-9.8],[-3.3,-16],[3.2,-16.7],[-5.7,5.9],[5.7,5.9],[-10,8],[10,8]])collider(x,.5,z,.8,1,.8);
 // The v3 exterior props share the authored footprint: movement stays
 // constrained to the walkable plaza rather than passing through trees/cabs.
 for(let [x,z] of [[-5.7,7.2],[6.4,7.2]])collider(x,1.85,z,.50,3.7,.50);
 for(let [x,z] of [[-6.95,4.3],[7.0,4.3]])collider(x,.53,z,2.30,1.06,.62);
 for(let x of [-3.8,3.8])for(let z of [2.2,6.6,10.8])collider(x,.45,z,.38,.90,.38);
 collider(-11.1,.75,4.6,1.86,1.5,4.3);collider(4.92,.80,3.42,1.55,1.60,.55);collider(-8.74,.58,7.05,1.0,1.16,1.65);
 collider(3.8,1.7,-10.25,1.1,3.4,.18);collider(10.1,1.7,-10.25,3.8,3.4,.18);collider(2.9,1.7,-14.5,.12,3.4,8.1);
 collider(6.5,.6,-14.8,1.6,1.2,2.8);collider(6.5,1,-12,1.6,2,.64);collider(9,.6,-15,1.1,1.2,.83);for(const [,x,y,z,w,h,d] of interiorPhysicsBoxes)collider(x,y,z,w,h,d);collider(...DIRECTORY.box);for(const box of extraBoxes)collider(...box);world.step();
}
// Each staff member has a small collision capsule. The player KCC and staff
// KCC share the same actual world; no new per-frame physics step is needed.
function installEntranceDoorPhysics(){if(doorCollider)world.removeCollider(doorCollider,true);doorCollider=null;entrancePanelColliders=doors.map(d=>({side:d.side,collider:collider(entranceCenter(d.side,0),ENTRANCE.y,ENTRANCE.z,ENTRANCE.width,ENTRANCE.height,ENTRANCE.depth)}));world.step()}
function tickEntrance(dt){const near=entranceNear(pos.x,pos.z)||entranceOccupied(pos.x,pos.z)||npcs.some(n=>{const p=n.rig.root.position;return entranceOccupied(p.x,p.z)});const before=doorOpen;doorOpen=entranceFraction(doorOpen,near,dt,reduced);if(Math.abs(before-doorOpen)<1e-7)return;for(const d of doors)d.group.position.x=entranceCenter(d.side,doorOpen);for(const d of entrancePanelColliders)d.collider.setTranslation({x:entranceCenter(d.side,doorOpen),y:ENTRANCE.y,z:ENTRANCE.z});world.step();dirty=true;renderer.shadowMap.needsUpdate=true;}
function setupNpcPhysics(){for(const n of npcs){const a=n.rig.root;n.body=world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(a.position.x,.94,a.position.z));n.collider=world.createCollider(RAPIER.ColliderDesc.capsule(.49,.25),n.body);if(n.outdoor||n.routine){n.controller=world.createCharacterController(.035);n.controller.setApplyImpulsesToDynamicBodies(false)}}world.propagateModifiedBodyPositionsToColliders()}
function moveNpc(n,dx,dz){const a=n.rig.root;n.controller.computeColliderMovement(n.collider,{x:dx,y:0,z:dz});const v=n.controller.computedMovement(),p=n.body.translation();if(!resolvedForward(a.rotation.y,v.x,v.z,.70))return 0;n.body.setTranslation({x:p.x+v.x,y:.94,z:p.z+v.z},true);world.propagateModifiedBodyPositionsToColliders();const t=n.body.translation();const actual=Math.hypot(t.x-a.position.x,t.z-a.position.z);a.position.set(t.x,.08,t.z);return actual}
function move(desired,dt){if(!world)return;controller.computeColliderMovement(playerCollider,{x:desired.x*dt,y:0,z:desired.z*dt});let delta=controller.computedMovement(),p=playerBody.translation();if(!resolvedForward(doctor.rotation.y,delta.x,delta.z,.45)){velocity.set(0,0,0);delta={x:0,z:0};}else if(Math.hypot(delta.x,delta.z)>.002){const actual=headingYaw(delta.x,delta.z);doctor.rotation.y=reduced?actual:turnTowards(doctor.rotation.y,actual,dt*8.5);}playerBody.setNextKinematicTranslation({x:p.x+delta.x,y:.94,z:p.z+delta.z});world.step();let t=playerBody.translation();pos.set(t.x,.08,t.z)}
function activeObjective(){if(!projectDestination)return missionData[stage];const p=projectById(projectDestination);return {chapter:p.area.toUpperCase(),objective:'Explore '+p.name,text:'Optional project exhibit. Return to the main rounds any time.',target:V(...p.anchor)}}
function refreshObjective(){const d=activeObjective();setRouteMission(d,stage);setGuideLabel(guided.length>0,false);if(marker){marker.position.set(d.target.x,.105,d.target.z);markerHalo.position.copy(marker.position);markerLight.position.set(d.target.x,.6,d.target.z)}}
function transition(n){if(n===stage)return;dirty=true;stage=n;refreshObjective()}
function syncProjects(){setCampusMapProjects([...projectMarkers.keys()]);syncProjectIndex({markers:projectMarkers,playing:entry.playing&&ready,progress:projectProgress})}
function openProject(id,source,physical=false){if(floorById(id)){if(populateExtraFloor(id))openPanel('#project-panel',source);return}if(physical&&!projectMarkers.has(id))return;if(!projectById(id)||!populateProject(id,physical))return;if(physical){projectProgress.visit(id,true);if(projectDestination===id){projectDestination=null;refreshObjective()}syncProjects()}openPanel('#project-panel',source)}
function guideProject(id){if(!ready||!entry.playing||!projectMarkers.has(id))return;const route=buildProjectRoute(pos,id);if(!route)return;closePopovers(false);projectDestination=id;guided=route.points.map(([x,z])=>V(x,.08,z));mode=route.mode;guideStuckTime=0;refreshObjective();dirty=true;$('#auto').focus({preventScroll:true})}

function reset(){if(!ready)return;dirty=true;closePanels(false);closePopovers(false);clearInput();guided=[];mode='none';projectDestination=null;projectProgress.reset();clearChallenges();badges.reset();syncBadges();syncProjects();physicalCase=false;verified=false;reviewed=false;updateCase();transition(0);refreshObjective();pos.copy(arrivalSpawn);velocity.set(0,0,0);playerBody.setTranslation({x:pos.x,y:.94,z:pos.z},true);playerBody.setNextKinematicTranslation({x:pos.x,y:.94,z:pos.z});world.step();doctor.position.copy(pos);doctor.rotation.set(0,headingYaw(0,-1),0);rig.initialized=false;yaw=mobile?.13:.26;actualBearing=yaw;walkSpeed=0;camera.position.copy(cameraCandidate(pos,yaw,false,mobile).position);look.set(0,1.7,4);camera.lookAt(look);cameraStep(1);setGuideLabel(false,false);toast('Back at the entrance.')}
function guide(toStation=false){if(!ready||!entry.playing)return;dirty=true;if(projectDestination){projectDestination=null;refreshObjective();}if(modal)closePanels(false);closePopovers(false);const route=buildCampusCoreRoute(pos,stage,toStation,projectMarkers.size>0);guided=route.points.map(([x,z])=>V(x,.08,z));mode=route.mode;guideStuckTime=0;if(mode==='station'&&stage>0&&stage<2)transition(2);setGuideLabel(true,false);}
function stopGuide(){guided=[];mode='none';guideStuckTime=0;dirty=true;setGuideLabel(false,nearTarget()&&stage!==0)}
function toast(text){let t=$('#toast');t.textContent=text;t.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.hidden=true,2500)}
function nearTarget(){let target=activeObjective().target;return Math.hypot(pos.x-target.x,pos.z-target.z)<(stage===1?1.50:1.35)}
function interactionContext(){
 if(!ready||!entry.playing)return null;
 if(directoryMesh){const visible=directoryEligible({player:pos,camera,wasNear:directoryNear,clearDistance});directoryNear=visible;if(visible&&!guided.length){const point=directoryPoint();return{kind:'directory',label:'Campus directory',position:point,height:point.y}}}
 if(stage===0)return null;
 const project=physicalProjectContext({markers:projectMarkers,player:pos,camera,clearDistance,root:campusHospitalRoot});if(project&&!guided.length)return project;
 let reception=missionData[1].target,station=missionData[2].target;
 if(Math.hypot(pos.x-station.x,pos.z-station.z)<1.35)return{kind:'station',label:'Review evidence',position:station,height:2.35};
 if(Math.hypot(pos.x-reception.x,pos.z-reception.z)<1.50)return{kind:'reception',label:stage===1?'Check in & view profile':'Open profile',position:reception,height:2.2};
 return null;
}
function checkIn(){stopGuide();transition(2);toast('Reception checked in. Next: Enlace care wing.');openPanel('#portfolio')}
function interact(){if(modal||!ready||!entry.playing)return;let context=interactionContext();if(context?.kind==='directory'){clearInput();velocity.set(0,0,0);openMap($('#action'));}else if(context?.kind==='project'){openProject(context.id,$('#action'),true)}else if(context?.kind==='reception'){if(stage===1)checkIn();else openPanel('#portfolio')}else if(context?.kind==='station'){if(stage<2)transition(2);openCase($('#action'),true)}else if(stage===0&&pos.z<1.2){transition(1)}else toast('Walk to the illuminated objective or use Guide me.')}
function clearInput(){keys.clear();joy.x=joy.y=0;drag=null;stickID=null;const stickEl=$('#stick');if(stickEl)stickEl.style.transform='translate(-50%,-50%)'}
function canFocus(el){return !!el&&el!==document.body&&el!==document.documentElement&&el.isConnected&&!el.closest('[hidden]')&&!el.disabled&&!el.closest('[inert]')}
function syncDirectoryVisibility(){
 const open=mapFlow.active;$('#map').hidden=!open;
 $('#map-toggle').setAttribute('aria-expanded',String(open));
 $('#entry-directory').setAttribute('aria-expanded',String(open));$('#stage-directory').setAttribute('aria-expanded',String(open));
 $('#hud-layer').inert=modal||mapFlow.phase!=='closed'||!entry.playing;
 $('#loading').inert=modal||mapFlow.phase!=='closed';
}
function openPanel(sel,source=document.activeElement){
 dirty=true;
 if(!modal)focusReturn=source;
 const nested=mapFlow.active?mapFlow.suspend():mapFlow.suspended;if(nested&&mapFlow.suspended&&source?.closest('#map'))nestedMapFocus=source;
 if(!nested){closePopovers(false);stopGuide();}
 modal=true;clearInput();velocity.set(0,0,0);syncDirectoryVisibility();
 $('#portfolio').hidden=sel!=='#portfolio';$('#case').hidden=sel!=='#case';$('#project-panel').hidden=sel!=='#project-panel';let p=$(sel);activePanel=p;p.hidden=false;
 p.scrollTop=0;p.focus({preventScroll:true});
}
function closePanels(restore=true){disposeExtraFloor();
 const wasOpen=modal;dirty=true;entryDirty=true;modal=false;activePanel=null;$('#portfolio').hidden=true;$('#case').hidden=true;$('#project-panel').hidden=true;physicalCase=false;
 clearInput();
 if(mapFlow.suspended){
   if(restore){mapFlow.resume();syncDirectoryVisibility();if(entry.playing&&ready&&doctor)updateHUD();(canFocus(nestedMapFocus)?nestedMapFocus:$('#map-resume')).focus({preventScroll:true});nestedMapFocus=null;focusReturn=null;return}
   mapFlow.close();mapFocusReturn=null;nestedMapFocus=null;
 }
 syncDirectoryVisibility();
 if(wasOpen&&restore){let target=canFocus(focusReturn)?focusReturn:$('#loading').hidden?$('#resume'):$('#skip-load');target?.focus({preventScroll:true});}
 focusReturn=null;
}
function openCase(source=document.activeElement,physical=false){$('#case-badge').replaceChildren();renderBadgeButton($('#case-badge'),'enlace',physical);if(physical&&reviewed&&stage!==3){reviewed=false;verified=false;}physicalCase=physical;openPanel('#case',source);updateCase()}
function closePopovers(restore=true){
 let target=null;if(mapFlow.active)target=mapFocusReturn||(entry.playing?$('#map-toggle'):$('#entry-directory'));if(!$('#settings').hidden)target=$('#settings-toggle');
 mapFlow.close();mapFocusReturn=null;$('#settings').hidden=true;$('#settings-toggle').setAttribute('aria-expanded','false');syncDirectoryVisibility();dirty=true;entryDirty=true;
 if(restore&&target){if(entry.playing&&ready&&doctor)updateHUD();(canFocus(target)?target:entry.playing?$('#map-toggle'):$('#entry-directory'))?.focus({preventScroll:true})}
}
function openMap(source){
 if(modal)return;if(mapFlow.active){closePopovers();return}
 closePopovers(false);if(!mapFlow.open(entry.playing))return;mapFocusReturn=source;clearInput();velocity.set(0,0,0);
 setDirectoryPhase(entry.playing,arrivalSpawn,missionData[0].target);syncDirectoryVisibility();syncProjects();
 if(entry.playing&&ready&&doctor)updateHUD();
 $('#map .map-scroll').scrollTop=0;$('#map').focus({preventScroll:true});dirty=true;
}
function togglePopover(panel,toggle){let open=$(panel).hidden;closePopovers(false);if(open){$(panel).hidden=false;$(toggle).setAttribute('aria-expanded','true');$(panel).focus({preventScroll:true});}else $(toggle).focus({preventScroll:true})}
function updateCase(){let result=$('#case-result');result.hidden=true;$('#review').hidden=!verified||reviewed;$('#review-result').hidden=!reviewed;for(const b of document.querySelectorAll('[data-choice]'))b.setAttribute('aria-pressed',String(verified&&b.dataset.choice==='exact'));if(verified){result.hidden=false;result.classList.remove('error');result.textContent=handoffDecision('exact').feedback}if(reviewed){const receipt=reviewReceipt(verified);const out=$('#review-result');out.replaceChildren();for(const [label,value] of Object.entries(receipt)){const row=document.createElement('div'),key=document.createElement('strong');key.textContent=label+': ';row.append(key,document.createTextNode(value));out.append(row)}out.hidden=false}}
for(let b of document.querySelectorAll('[data-choice]'))b.addEventListener('click',()=>{const decision=handoffDecision(b.dataset.choice);verified=decision.verified;reviewed=false;updateCase();b.setAttribute('aria-pressed','true');let r=$('#case-result');r.hidden=false;r.classList.toggle('error',!verified);r.textContent=decision.feedback})
$('#review').onclick=()=>{if(!verified)return;reviewed=true;finishChallenge('enlace');updateCase();if(completesCoreReview({playing:entry.playing,physicalCase,atStation:Math.hypot(pos.x-missionData[2].target.x,pos.z-missionData[2].target.z)<1.35,verified})){transition(3);toast('Rounds complete. Human review recorded.')}else toast('Illustrative review recorded. Your hospital rounds are unchanged.')}
function updateDirectory(){if(!directoryTexture)return;const target=activeObjective().target,key=[Math.round(pos.x*5),Math.round(pos.z*5),Math.round(doctor.rotation.y*12),stage,projectDestination,guided.length].join(':');if(key===directoryKey||Math.hypot(pos.x-DIRECTORY.x,pos.z-DIRECTORY.z)>8)return;directoryKey=key;drawDirectory(directoryCanvas,{position:pos,yaw:doctor.rotation.y,route:guided,target,projectIds:[...projectMarkers.keys()]});directoryTexture.needsUpdate=true;}
function installDirectory(asset){if(asset){asset.position.set(DIRECTORY.x,.08,DIRECTORY.z);scene.add(asset);applyWorldMaterials(asset);}else{const fallback=new T.Group();fallback.position.set(DIRECTORY.x,.08,DIRECTORY.z);scene.add(fallback);box(1.2,.1,.46,0,.05,0,m(0x3b4948),fallback);box(1.06,1.64,.32,0,.87,0,m(0x606c60,.52,.45),fallback);}
 directoryCanvas=createDirectoryCanvas();directoryTexture=new T.CanvasTexture(directoryCanvas);directoryTexture.colorSpace=T.SRGBColorSpace;directoryMesh=new T.Mesh(new T.PlaneGeometry(DIRECTORY.width,DIRECTORY.height),new T.MeshBasicMaterial({map:directoryTexture,toneMapped:false}));directoryMesh.position.set(DIRECTORY.x,DIRECTORY.faceY+.08,DIRECTORY.z+DIRECTORY.faceZ);scene.add(directoryMesh);drawDirectory(directoryCanvas,{position:pos,yaw:Math.PI,target:missionData[0].target});directoryTexture.needsUpdate=true;}
function updateHUD(){updateDirectory();updateRouteHUD({data:activeObjective(),stage,pos,projectDestination,yaw:doctor.rotation.y,waypoints:guided,context:$('#map').hidden?interactionContext():null,modal,camera})}
function cameraStep(dt){
 const indoor=pos.z<-.5,desiredFov=mobile?67:(indoor?64:66);if(Math.abs(camera.fov-desiredFov)>.06){camera.fov=T.MathUtils.lerp(camera.fov,desiredFov,reduced?1:1-Math.exp(-dt*5));camera.updateProjectionMatrix();}const target=cameraCandidate(pos,yaw,indoor,mobile), pivot=target.pivot;
 const old=camera.position.clone();
 const ease=reduced?1:1-Math.exp(-dt*7.0);
 let next=old.clone().lerp(target.position,ease);
 // Clamp the interpolated position as well as the destination: when turning
 // around a corner, smoothing must never carry the camera through the wall.
 next=keepCameraClear(pivot,next);
 // If the previous bearing was pinned against the wall, switch to the clear
 // side immediately rather than easing through the character's head.
 if(next.distanceTo(pivot)<2.45&&target.distance>next.distanceTo(pivot)+.28)next.copy(target.position);
 camera.position.copy(next);
 const dx=next.x-pos.x,dz=next.z-pos.z;
 actualBearing=Math.atan2(dx,dz);
 const horizontal=Math.hypot(dx,dz),lead=indoor?Math.min(1.3,horizontal*.25):Math.min(.60,horizontal*.14);
 const exteriorHeight=1.56+Math.min(1,Math.max(0,(horizontal-3.25)/1.03))*(mobile?.38:.50);
 const aim=pos.clone().add(V(-Math.sin(actualBearing)*lead,indoor?(mobile?1.37:1.22):exteriorHeight,-Math.cos(actualBearing)*lead));
 // Keep the avatar anchored inside the visible frame even on a close approach.
 // Camera orientation updates directly; position alone provides the smoothing.
 look.copy(aim);camera.lookAt(look);
 cameraMoving=old.distanceTo(next)>.008;
}
function tick(now){requestAnimationFrame(tick);if(document.hidden)return;if(!entry.playing){const t=entryLast?Math.min(.10,(now-entryLast)/1000):1/60;entryLast=now;if(entryView&&(entryDirty||entryView.moving)&&!modal&&!mapFlow.active){entryView.render(entry.progress,reduced,t);updateEntryDirectoryTarget(entryView.directoryProjection());entryDirty=false}return}if(!ready)return;let elapsed=(now-last)/1000||.016;let dt=Math.min(.105,elapsed);last=now;clock+=dt;
 if(elapsed>.16&&clock>1)slowFrames++;else slowFrames=Math.max(0,slowFrames-1);
 if(qualityMode==='auto'&&quality&&slowFrames>4){applyQuality(false,.60);slowFrames=0}
 // A deliberately selected high tier stays selected despite ordinary slow
 // frames; protect only against sustained extreme rendering latency.
 if(qualityMode==='high'&&elapsed>1.4&&clock>2)severeFrames++;else severeFrames=Math.max(0,severeFrames-1);
 if(qualityMode==='high'&&severeFrames>=9){qualityMode='auto';applyQuality(false,.60);slowFrames=0;severeFrames=0;toast('High quality paused to preserve controls.')}
 
 let priorPos=pos.clone(),priorYaw=doctor.rotation.y;
 if(!modal&&$('#map').hidden){
  let x=(keys.has('d')||keys.has('ArrowRight')?1:0)-(keys.has('a')||keys.has('ArrowLeft')?1:0)+joy.x,z=(keys.has('s')||keys.has('ArrowDown')?1:0)-(keys.has('w')||keys.has('ArrowUp')?1:0)+joy.y;
  let desired=V(0,0,0),manual=Math.hypot(x,z)>.12;if(manual){if(guided.length){stopGuide();if(projectDestination){projectDestination=null;refreshObjective()}}desired.set(x*Math.cos(actualBearing)+z*Math.sin(actualBearing),0,-x*Math.sin(actualBearing)+z*Math.cos(actualBearing));if(desired.length()>1)desired.normalize();desired.multiplyScalar(keys.has('Shift')?MOTION_TEMPO.quickWalk:MOTION_TEMPO.walk)}
  else if(guided.length){let dest=guided[0],d=dest.clone().sub(pos);d.y=0;if(d.length()<.25){guided.shift();if(!guided.length){let previous=mode;stopGuide();if(previous==='arrival')transition(1);if(previous==='reception'&&nearTarget())toast('Reception reached. Select Check in to continue.');if(previous==='station'&&nearTarget())toast('Enlace reached. Select Review evidence to continue.');if(previous.startsWith('project:')){velocity.set(0,0,0);const id=previous.slice(8),bearing=chooseProjectBearing({markers:projectMarkers,projectId:id,player:pos,camera,yaw,mobile,cameraCandidate,clearDistance,root:campusHospitalRoot});if(bearing!==null){yaw=bearing;dirty=true}toast('Exhibit reached. Select Explore, or rotate to see the plaque.')}}}else{let distance=d.length();desired.copy(d.normalize()).multiplyScalar(guideApproachSpeed(distance))}}
  stepFacingMotion(doctor,velocity,desired,dt,reduced);if(velocity.length()<.035)velocity.set(0,0,0);
  // Each real sliding leaf owns its moving collision shape, preserving actual aperture.
  tickEntrance(dt);
  if(velocity.length()>.02){for(let k=0,n=Math.max(1,Math.ceil(dt/.055));k<n;k++)move(velocity,dt/n)}
  else{world.step()}
  if(guided.length){const advance=priorPos.distanceTo(pos);guideStuckTime=advance<.002?guideStuckTime+dt:Math.max(0,guideStuckTime-dt*3);if(guideStuckTime>2.5){stopGuide();if(projectDestination){projectDestination=null;refreshObjective()}toast('Guide path blocked. Move to the open hospital street, or use Resume.');}}
  if(stage===0&&pos.z<-.75){transition(1);if(mode==='arrival'){stopGuide()}else if(mode==='station'){transition(2)}}
  // Manual explorers can walk to terminal even if they bypassed reception.
  if(stage===1&&pos.z<-9&&pos.x>3.8){transition(2)}
 }
 const actualSpeed=(modal||!$('#map').hidden)?0:priorPos.distanceTo(pos)/Math.max(dt,.015);walkSpeed=T.MathUtils.lerp(walkSpeed,actualSpeed,1-Math.exp(-dt*13));
 doctor.position.copy(pos);
 const turnDelta=Math.atan2(Math.sin(doctor.rotation.y-priorYaw),Math.cos(doctor.rotation.y-priorYaw));animateRig(rig,actualSpeed,dt,turnDelta);
 if(contactShadow){contactShadow.position.set(pos.x,.10,pos.z);contactShadow.scale.setScalar(1+walkSpeed*.035)}if(castShadow){castShadow.visible=pos.z>.6;castShadow.position.set(pos.x+.09,.1005,pos.z+.80);castShadow.rotation.z=-.10;}
 // Staff remain in the same world, including through the entry glass. No
 // hard z-triggered disappearance; measured KCC delta drives foot contact.
 for(let n of npcs){const a=n.rig.root,beforeYaw=a.rotation.y;
   if(n.outdoor){const result=advanceNpc(a,n.behavior,dt,{visitor:pos,reduced,move:(dx,dz)=>moveNpc(n,dx,dz)});const turn=Math.atan2(Math.sin(a.rotation.y-beforeYaw),Math.cos(a.rotation.y-beforeYaw));animateRig(n.rig,result.speed,dt,turn,result.attentionYaw,'staff');n.ambientMoving=!reduced&&(result.speed>.025||Math.abs(turn)>.0009);n.shade.position.set(a.position.x,.10,a.position.z);}
   else if(n.routine){const result=advanceStation(a,n.routine,dt,{visitor:pos,reduced,move:(dx,dz)=>moveNpc(n,dx,dz)});const turn=Math.atan2(Math.sin(a.rotation.y-beforeYaw),Math.cos(a.rotation.y-beforeYaw));animateRig(n.rig,result.speed,dt,turn,result.attentionYaw,'staff');applyStationPose(n.rig,result.pose);n.ambientMoving=!reduced&&(result.speed>.019||Math.abs(turn)>.0009||Math.abs(result.pose?.rightFore||0)>.005);}
 }
 if(weather){weather.visible=quality&&!reduced&&pos.z>-.6;if(weather.visible){const a=weather.geometry.attributes.position.array;for(let i=0;i<a.length;i+=6){a[i+1]-=dt*7;a[i+4]-=dt*7;if(a[i+1]<.0){a[i+1]=8;a[i+4]=8.24}}weather.geometry.attributes.position.needsUpdate=true}}
 if(marker){marker.visible=!modal;markerHalo.visible=!modal;marker.material.opacity=reduced?.95:.83+.12*Math.sin(clock*3);markerHalo.material.opacity=reduced?.12:.10+.04*Math.sin(clock*3)}
 cameraStep(dt);
 // Only on-screen moving ambient actors require an interactive draw pace.
 // Keep their simulation and scene visibility continuous; no pop-out.
 let ambientActive=false;if(!modal&&!reduced&&npcs.some(n=>n.ambientMoving)){camera.updateMatrixWorld();ambientFrustum.setFromProjectionMatrix(ambientViewProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));ambientActive=npcs.some(n=>{if(!n.ambientMoving)return false;ambientSphere.center.copy(n.rig.root.position);ambientSphere.center.y+=1.04;return ambientFrustum.intersectsSphere(ambientSphere)})}
 if(wetCourt){wetCourt.visible=pos.z>-.45;wetCourt.userData.high=quality;wetCourt.userData.moving=($('#map').hidden&&(guided.length>0||velocity.length()>.07))||cameraMoving||drag!==null;}for(const halo of fixtureHalos)halo.visible=quality&&pos.z>-.8;
 let active=($('#map').hidden&&(guided.length||keys.size||Math.hypot(joy.x,joy.y)>.12||velocity.length()>.07))||drag!==null||cameraMoving||ambientActive;
 if(!quality&&!mobile){
   if(active||modal){idleSince=0;if(sharpIdle){sharpIdle=false;renderer.setPixelRatio(lowMotionRatio);resize()}}
   else {if(!idleSince)idleSince=now;if(!sharpIdle&&now-idleSince>1100){sharpIdle=true;renderer.setPixelRatio(Math.min(devicePixelRatio,.85));resize()}}
 }
 // Low tier is explicitly an interaction-first renderer: while idle leave the
 // main thread time for input, and while moving bound submissions. The high
 // tier retains its usual cinematic ambient animation.
 const renderInterval=modal?4000:reduced?2400:quality?110:2400;
 if((!mobile||lastDraw<0||now-lastDraw>=renderBudget({mobile,dpr:devicePixelRatio,high:quality,saveData}).drawInterval)&&(dirty||(!modal&&active&&(quality||now-lastDraw>105))||(!modal&&now-lastDraw>renderInterval))){updateHUD();try{renderer.render(scene,camera)}catch(error){console.error('Campus render failed',error);failEntry('3D could not render. Your résumé and Enlace case are still available.');return}worldPending.finish(worldToken);lastDraw=now;dirty=false}
}
function updateQualityLabel(){const label=qualityMode==='auto'?`Quality: auto (${quality?'high':'low'})`:`Quality: ${qualityMode} (manual)`;$('#quality').textContent=label;}
function applyQuality(high,lowRatio=.70){quality=high;lowMotionRatio=lowRatio;sharpIdle=false;idleSince=0;renderer.shadowMap.enabled=high;renderer.shadowMap.needsUpdate=high;renderer.setPixelRatio(mobile?renderBudget({mobile,dpr:devicePixelRatio,high,saveData}).pixelRatio:high?Math.min(devicePixelRatio,1.12):lowRatio);updateQualityLabel();resize()}
function setQuality(){if(!ready)return;slowFrames=0;severeFrames=0;if(qualityMode==='auto'){qualityMode='high';applyQuality(true)}else if(qualityMode==='high'){qualityMode='low';applyQuality(false)}else{qualityMode='auto';applyQuality(!mobile)}}
$('#auto').onclick=()=>{if(guided.length){stopGuide();if(projectDestination){projectDestination=null;refreshObjective()}}else if(projectDestination){if(nearTarget())interact();else guideProject(projectDestination)}else if(nearTarget()&&stage!==0)interact();else guide()};$('#action').onclick=interact;$('#reset').onclick=reset;$('#quality').onclick=setQuality;
$('#motion').onclick=()=>{reduced=!reduced;syncWheelMotion();$('#motion').setAttribute('aria-pressed',String(reduced));$('#motion').textContent=reduced?'Restore motion':'Reduce motion';dirty=true};
$('#resume').onclick=()=>openPanel('#portfolio',$('#resume'));$('#portfolio-close').onclick=()=>closePanels();$('#project-close').onclick=()=>closePanels();mountProjectIndex({open:openProject,guide:guideProject});syncProjects();$('#case-close').onclick=()=>closePanels();$('#open-case').onclick=()=>openCase($('#open-case'));$('#skip-load').onclick=()=>openPanel('#portfolio',$('#skip-load'));$('#entry-case').onclick=()=>openCase($('#entry-case'));$('#begin-rounds').onclick=beginRounds;$('#entry-motion').onclick=()=>{reduced=!reduced;syncWheelMotion();$('#entry-motion').setAttribute('aria-pressed',String(reduced));$('#entry-motion').textContent=reduced?'Restore motion':'Reduce motion';$('#motion').setAttribute('aria-pressed',String(reduced));$('#motion').textContent=reduced?'Restore motion':'Reduce motion';entryDirty=true};
$('#map-toggle').onclick=()=>openMap($('#map-toggle'));function rotateEntry(delta){if(!entryView||entry.playing||modal||mapFlow.active)return;entryView.rotate(delta);entryDirty=true}
function resetEntryRotation(){if(!entryView||entry.playing||modal||mapFlow.active)return;entryView.resetRotation();entryDirty=true}
$('#entry-left').onclick=()=>rotateEntry(-Math.PI/6);$('#entry-right').onclick=()=>rotateEntry(Math.PI/6);$('#entry-reset').onclick=resetEntryRotation;
const entrySurface=$('#loading');entrySurface.addEventListener('pointerdown',e=>{if(!entryView||entry.playing||modal||mapFlow.active||e.button!==0||e.target.closest('button,nav,a'))return;entryDrag={id:e.pointerId,x:e.clientX};entrySurface.setPointerCapture(e.pointerId)});
entrySurface.addEventListener('pointermove',e=>{if(entryDrag?.id!==e.pointerId)return;const dx=e.clientX-entryDrag.x;entryDrag.x=e.clientX;rotateEntry(dx*.008)});
for(const event of ['pointerup','pointercancel','lostpointercapture'])entrySurface.addEventListener(event,e=>{if(entryDrag?.id===e.pointerId)entryDrag=null});
$('#entry-directory').onclick=()=>openMap($('#entry-directory'));$('#stage-directory').onclick=()=>openMap($('#stage-directory'));$('#map-close').onclick=()=>closePopovers();$('#map-begin').onclick=()=>{if(entry.phase!=='await-start')return;closePopovers(false);beginRounds()};$('#fast-route').onclick=()=>{if(!mapFlow.canGuide||!entry.playing)return;closePopovers(false);guide(true);$('#auto').focus({preventScroll:true})};$('#map-resume').onclick=()=>openPanel('#portfolio',$('#map-resume'));
$('#settings-toggle').onclick=()=>togglePopover('#settings','#settings-toggle');$('#settings-close').onclick=()=>closePopovers();$('#direction-buttons').onclick=()=>{const show=$('#game').classList.toggle('show-dpad');$('#direction-buttons').setAttribute('aria-pressed',String(show));$('#direction-buttons').textContent=show?'Hide directional buttons':'Show directional buttons'};
function trapFocus(e,panel){const items=[...panel.querySelectorAll('button:not([disabled]),a[href],[tabindex="0"]')].filter(canFocus);if(!items.length){e.preventDefault();panel.focus();return}const first=items[0],last=items.at(-1);if(e.shiftKey&&(document.activeElement===first||document.activeElement===panel)){e.preventDefault();last.focus()}else if(!e.shiftKey&&(document.activeElement===last||document.activeElement===panel)){e.preventDefault();first.focus()}}
window.addEventListener('keydown',e=>{let k=e.key.length===1?e.key.toLowerCase():e.key;
 if(k==='Escape'){if(modal){e.preventDefault();closePanels()}else closePopovers();return}
 if(modal){if(k==='Tab'&&activePanel)trapFocus(e,activePanel);return}
 if(mapFlow.active){if(k==='Tab')trapFocus(e,$('#map'));if(k==='m'&&!e.repeat){e.preventDefault();closePopovers()}return}
 if(!entry.playing){
  if(!e.repeat&&!e.target.closest?.('button,a,input,nav')&&['ArrowLeft','ArrowRight','Home'].includes(k)){e.preventDefault();if(k==='Home')resetEntryRotation();else rotateEntry(k==='ArrowLeft'?-Math.PI/6:Math.PI/6);return}
  if(!e.repeat&&(k==='m'||(k==='e'&&(e.target===$('#entry-directory')||!e.target.closest?.('button,a'))))){e.preventDefault();openMap($('#entry-directory'));return}
  if(k==='Enter'&&!e.repeat&&entry.phase==='await-start'&&(e.target===document.body||e.target===document||e.target===document.documentElement)){e.preventDefault();beginRounds()}return;
 }
 if(k==='m'&&!e.repeat){e.preventDefault();openMap($('#map-toggle'));return}
 if(e.target.closest?.('#map,#settings'))return;
 if(e.target.closest?.('button,a')&&(k==='Enter'||k===' '))return;
 if(['w','a','s','d','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Shift'].includes(k)&&ready){e.preventDefault();keys.add(k)}
 if(k==='e'&&!e.repeat){e.preventDefault();interact()}
});window.addEventListener('keyup',e=>keys.delete(e.key.length===1?e.key.toLowerCase():e.key));window.addEventListener('blur',clearInput);document.addEventListener('visibilitychange',()=>{if(document.hidden)clearInput()});
for(let b of document.querySelectorAll('[data-key]')){b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(b.dataset.key)});for(let name of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(name,()=>keys.delete(b.dataset.key));b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();keys.add(b.dataset.key)}});b.addEventListener('keyup',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();keys.delete(b.dataset.key)}});b.addEventListener('blur',()=>keys.delete(b.dataset.key));}
const joystick=$('#joystick'),stick=$('#stick');let stickID=null;function joystickMove(e){if(e.pointerId!==stickID)return;let r=joystick.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,len=Math.hypot(dx,dy),max=r.width*.32;let f=len>max?max/len:1;dx*=f;dy*=f;joy.x=dx/max;joy.y=dy/max;stick.style.transform='translate(calc(-50% + '+dx+'px),calc(-50% + '+dy+'px))'}
joystick.addEventListener('pointerdown',e=>{e.preventDefault();stickID=e.pointerId;joystick.setPointerCapture(e.pointerId);joystickMove(e)});joystick.addEventListener('pointermove',joystickMove);for(let ev of ['pointerup','pointercancel','lostpointercapture'])joystick.addEventListener(ev,e=>{stickID=null;joy.x=joy.y=0;stick.style.transform='translate(-50%,-50%)'});
const kioskRaycaster=new T.Raycaster(),kioskNdc=new T.Vector2();
viewport.addEventListener('pointerdown',e=>{if(modal||mapFlow.active||!entry.playing)return;viewport.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,startX:e.clientX,startY:e.clientY,moved:false};});
viewport.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;drag.moved ||= Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)>6;yaw-=(e.clientX-drag.x)*.004;drag.x=e.clientX;dirty=true});
viewport.addEventListener('pointerup',e=>{if(drag?.id!==e.pointerId)return;const tap=pointerTap(drag,e);drag=null;if(!tap||modal||mapFlow.active||!entry.playing||!ready||!directoryMesh)return;const r=viewport.getBoundingClientRect();kioskNdc.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);if(directoryPointerHit({player:pos,camera,screen:directoryMesh,scene,ndc:kioskNdc,clearDistance,raycaster:kioskRaycaster})){const trigger=interactionContext()?.kind==='directory'&&canFocus($('#action'))?$('#action'):$('#map-toggle');openMap(trigger)}});
for(let ev of ['pointercancel','lostpointercapture'])viewport.addEventListener(ev,()=>drag=null);
function queueWorldDetail(){if(worldDetailQueued||!ready)return;worldDetailQueued=true;if(initialMobile){
 if(saveData)return;
 const lazy=makeLocalModelLoader(new GLTFLoader(),{mobile:true,timeoutMs:12000});
 Promise.allSettled([lazy.loadAsync('/models/landscape.glb'),lazy.loadAsync('/models/urban-context.glb')]).then(results=>{for(const result of results){if(result.status!=='fulfilled')continue;const asset=result.value;if(!ready){disposeCampusAsset(asset);continue}scene.add(asset.scene);applyWorldMaterials(asset.scene)}dirty=true});
 return;
 }
 requestAnimationFrame(()=>{if(!ready)return;setTimeout(()=>{if(ready)Promise.allSettled([loadOriginalAtlases(),loadGoldenSlate()]).then(()=>{if(ready)dirty=true})},50);setTimeout(()=>{if(ready)loadEveningEnvironment()},285);setTimeout(()=>{if(ready)loadCourtIrradiance().then(ok=>{if(ok&&ready){for(const mesh of courtGlows)mesh.material.opacity*=.58;dirty=true}})},350)});
}
async function init(){let optionalRoundsAsset=null,optionalHeroAsset=null,optionalRocketboxAsset=null,goldenDetails=null,heroMounted=false,campusOptional=null,receptionSeating=null,oakPair=null,planterOak=null;try{
 setupRenderer();renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();failEntry('3D is unavailable. Your résumé and Enlace case are still available.')});entryView=createEntryScene(renderer);$('#loading').classList.add('has-vignette');resize();new ResizeObserver(resize).observe(viewport);requestAnimationFrame(tick);
 const reportBytes=bytes=>{networkBytes+=bytes;const now=performance.now();if(entry.phase==='loading'&&now-lastNetworkStatus>300){lastNetworkStatus=now;$('#load-label').textContent='Preparing campus · '+(networkBytes/1048576).toFixed(1)+' MB received · '+entry.completed.size+' of '+entry.total+' checks';}};
 const parser=new GLTFLoader(),loader=makeLocalModelLoader(parser,{mobile:initialMobile,timeoutMs:45000,onBytes:reportBytes}),optionalLoader=makeLocalModelLoader(parser,{mobile:initialMobile,timeoutMs:initialMobile?15000:6500,onBytes:reportBytes});
 const task=(id,promise,optional=false)=>promise.then(v=>{completeEntry(id);return v}).catch(error=>{if(!optional)throw error;console.warn('Optional visual detail unavailable',id,error);completeEntry(id);return null});
 const vignettePromise=task('vignette',Promise.resolve(true));
 const legacyPromise=loader.loadAsync('/models/doctor.glb');
 const heroPromise=(initialMobile?Promise.resolve(null):loadOptionalHero(optionalLoader,{onFallback:message=>console.warn(message)})).then(v=>{if(entry.phase!=='loading'){disposeUnusedHero(v);return null}optionalHeroAsset=v;return v});
 const rocketboxPromise=loadOptionalRocketbox(optionalLoader,{timeoutMs:initialMobile?15000:6000,onFallback:message=>console.warn(message)}).then(v=>{if(entry.phase!=='loading'){disposeUnusedHero(v);return null}optionalRocketboxAsset=v;return v});
 const selectedPromise=Promise.all([legacyPromise,heroPromise,rocketboxPromise]).then(([legacy,hero,rocketbox])=>{if(entry.phase!=='loading'){disposeUnusedHero(hero);disposeUnusedHero(rocketbox);optionalHeroAsset=null;optionalRocketboxAsset=null;return [legacy,null]}const selected=selectRocketboxHero(legacy,hero,rocketbox,message=>console.warn(message));optionalHeroAsset=selected.asset;optionalRocketboxAsset=null;if(entryView){entryView.setDoctor(selected.root);entryDirty=true}return [legacy,selected]});
 const staffPromise=(initialMobile?Promise.resolve(null):loadOptionalRoundsStaff(optionalLoader,{onFallback:message=>console.warn(message)})).then(v=>{if(entry.phase!=='loading'){disposeUnusedRounds(v);return null}optionalRoundsAsset=v;return v});
 // One honest preparation check: mandatory neutral legacy rig + bounded optional hero and rounds.
 // The selected playable model is validated once before its first visible intro/world mount.
 const characterPromise=task('doctor',Promise.all([selectedPromise,staffPromise]));
 const directoryPromise=task('directory',optionalLoader.loadAsync('/models/b1-directory.glb'),true).then(v=>{if(entryView&&v){entryView.setDirectory(v.scene);entryDirty=true}return v});
 const seatingPromise=(initialMobile?Promise.resolve(null):loadReceptionSeating(optionalLoader)).then(v=>{if(entry.phase!=='loading'){disposeReceptionSeating(v);return null}receptionSeating=v;return v});
 const pairPromise=(initialMobile?Promise.resolve(null):loadOakPair(optionalLoader)).then(v=>{if(entry.phase!=='loading'){disposeOakPair(v);return null}oakPair=v;return v});
 const oakPromise=(initialMobile?Promise.resolve(null):loadPlanterOak(optionalLoader)).then(v=>{if(entry.phase!=='loading'){disposePlanterOak(v);return null}planterOak=v;return v});
 const detailsPromise=(initialMobile?Promise.resolve(null):loadGoldenDetails(optionalLoader)).then(v=>{if(entry.phase!=='loading'){disposeGoldenDetails(v);return null}goldenDetails=v;return v});
 const hospitalPromise=loadOptionalCampusAsset(loader,{timeoutMs:45000,onFallback:message=>console.warn(message)}).then(async candidate=>{if(candidate){if(entry.phase!=='loading'){disposeCampusAsset(candidate);throw Error('Campus preparation ended')}const validation=validateCampusAssetAgainstReference(candidate);if(validation.ok){projectMarkers=validation.markers;return candidate}console.warn('Campus variant rejected:',validation.reason);disposeCampusAsset(candidate)}return loader.loadAsync('/models/hospital.glb')});
 const [[hospital,seating],characters,landscapeGroup,urban,directory]=await Promise.all([task('hospital',Promise.all([hospitalPromise,seatingPromise])),characterPromise,task('landscape',Promise.all([(initialMobile?Promise.resolve(null):optionalLoader.loadAsync('/models/landscape.glb')).catch(e=>{console.warn('Optional landscape unavailable',e);return null}),detailsPromise,oakPromise,pairPromise]),true),task('streetscape',initialMobile?Promise.resolve(null):optionalLoader.loadAsync('/models/urban-context.glb'),true),directoryPromise,task('physics',withDeadline(RAPIER.init(),25000,'Physics')),vignettePromise]);
 if(entry.phase!=='loading'){disposeCampusAsset(campusOptional);campusOptional=null;disposeUnusedRounds(optionalRoundsAsset);disposeUnusedHero(optionalHeroAsset);disposeUnusedHero(optionalRocketboxAsset);disposeGoldenDetails(goldenDetails);disposeReceptionSeating(receptionSeating);disposeOakPair(oakPair);disposePlanterOak(planterOak);receptionSeating=null;oakPair=null;planterOak=null;optionalRoundsAsset=null;optionalHeroAsset=null;optionalRocketboxAsset=null;goldenDetails=null;return}
 configureScene(hospital);if(seating){const plan=prepareReceptionSeating(hospital.scene,seating);if(plan.ok)plan.apply(scene);else disposeReceptionSeating(seating)}receptionSeating=null;if(projectMarkers.size){campusHospitalRoot=hospital.scene;setCampusCameraBoxes(CAMPUS_CAMERA_BOXES);spot(9.75,2.55,-15.65,0xdbe8ed,20,5);spot(9.35,2.7,-5.0,0xffdfae,12,5);spot(-7.2,2.7,-11.8,0xffd7a1,18,5)}const [landscape,details,oak,pair]=landscapeGroup||[];if(pair){const replacement=prepareOakPair({landscape:landscape?.scene,golden:details?.scene,urban:urban?.scene},pair);if(replacement.ok)replacement.apply(scene);else disposeOakPair(pair)}oakPair=null;if(landscape){scene.add(landscape.scene);applyWorldMaterials(landscape.scene);if(!details)extendForegroundCanopy(landscape.scene,scene)}if(details&&landscape){scene.add(details.scene);applyWorldMaterials(details.scene);}else if(details){disposeGoldenDetails(details);}goldenDetails=null;if(oak&&landscape)mountPlanterOak(oak,scene);else disposePlanterOak(oak);planterOak=null;if(urban){scene.add(urban.scene);applyWorldMaterials(urban.scene);}installDirectory(directory?.scene);heroMounted=true;setupPeople(characters[0][0],characters[0][1],characters[1]);optionalRoundsAsset=null;optionalHeroAsset=null;setupPhysics(projectMarkers.size?CAMPUS_PHYSICS_BOXES:[]);installEntranceDoorPhysics();setupNpcPhysics();yaw=mobile?.13:.26;actualBearing=yaw;camera.position.copy(cameraCandidate(pos,yaw,false,mobile).position);look.set(0,1.7,4);camera.lookAt(look);cameraStep(1);ready=true;syncProjects();updateQualityLabel();$('#auto').disabled=false;$('#fast-route').disabled=false;$('#quality').disabled=false;setRouteMission(missionData[stage],stage);if(!entry.ready())throw new Error('Entry preparation is incomplete');progress('Campus ready. Begin when you are.',100);entryLoading('ready','Begin rounds →');
 for(const selector of ['#motion','#entry-motion']){$(selector).setAttribute('aria-pressed',String(reduced));$(selector).textContent=reduced?'Restore motion':'Reduce motion';}
 if(!initialMobile)queueWorldDetail();

 }catch(e){disposeCampusAsset(campusOptional);disposeUnusedRounds(optionalRoundsAsset);disposeGoldenDetails(goldenDetails);disposeReceptionSeating(receptionSeating);disposeOakPair(oakPair);disposePlanterOak(planterOak);optionalRoundsAsset=null;goldenDetails=null;console.error('Scene setup failed',e);failEntry('3D could not start. Your résumé and Enlace case are still available.');if(!heroMounted){disposeUnusedHero(optionalHeroAsset);disposeUnusedHero(optionalRocketboxAsset)}optionalHeroAsset=null;optionalRocketboxAsset=null;}}
init();
