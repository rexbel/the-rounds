import {projectById} from './campus-projects.js';
import {buildGuideRoute,directoryExitRoute} from './guide-route.js';
import {WEST_SPAWN_PATH,westSpawnApproach} from './west-spawn-layout.js';
import {westStop,westEgress,westRoute,isWestPosition} from './west-wing.js';
/** Candidate optional routes use existing authored doorways. Exact geometry
 * and physical test gates are required before exposure in map controls. */
export function campusEgress(p,westDirect=false,spawnLane=false){
 const exit=isWestPosition(p,westDirect)?westEgress(p,spawnLane):[];if(exit.length)return spawnLane?[...exit,[0,4],[0,-1.3],[0,-4.2]]:[...exit,[-7.8,3.2],[-3,3.3],[0,4],[0,-1.3],[0,-4.2]];
 const points=[];
 if(spawnLane&&p.x<-4.5&&p.z>=.4){const join=westSpawnApproach(p);if(join)return [...join.points,...WEST_SPAWN_PATH.slice(0,join.offset).reverse(),[0,4],[0,-1.3],[0,-4.2]];}
 if(westDirect&&p.x<-7.8&&p.z>=2&&p.z<=6.5)return [[p.x,3.2],[-7.8,3.2],[-3,3.3],[0,4],[0,-1.3],[0,-4.2]];
 points.push(...directoryExitRoute(p,spawnLane));
 if(p.z>0){if(p.x>9.5&&p.z>10.8)points.push([8.5,12.5],[0,12.5]);return [...points,[0,4],[0,-1.3],[0,-4.2]];}
 if(p.x>7.69&&p.z<-12.68){if(p.z<-14.28)points.push([p.x<10?8.85:11.28,-14.1]);points.push([10.4,-13.72],[10.4,-12.0],[10.4,-10.8],[9.7,-8.6],[6.5,-7.4]);}
 else if(p.x>9.25&&p.z<-8.75)points.push([10.4,Math.min(-8.65,Math.max(p.z,-12))],[10.4,-10.8],[9.7,-8.6],[6.5,-7.4]);
 else if(p.x>3.2&&p.x<9.25&&p.z<-9.0&&p.z>=-12.68)points.push([6.5,-9.25],[6.5,-7.4]);
 else if(p.x>7.8&&p.z>-8.75&&p.z<-4.0){if(p.z<-7.31)points.push([p.x,-8.15],[7.25,-8.15],[7.25,-4.2]);else points.push([9.8,-4.2],[6.5,-4.2]);}
 else if(p.x<-5.0&&p.z<-8.0){if(p.x<-9.45&&p.z<-15.9){points.push([p.x,-17.2],[-9.2,-17.2],[-5.55,-17.2]);}else if(p.x<-8.35){const bypass=p.z<-12?-13.7:-10.35;points.push([p.x,bypass],[-6.1,bypass]);}points.push([-5.8,-12.0],[-2.5,-11.2],[0,-10.8],[0,-7.4]);}
 else if(p.z<-9){if(p.z<-12.68)points.push([0,-12.1]);points.push([0,-7.4]);}
 else if(p.z<-4.5)points.push([0,-4.2]);
 return [...points,[0,-4.2]];
}
export function buildProjectRoute(p,id,westDirect=false,spawnLane=false){const project=projectById(id);if(!project)return null;if(westStop(id)){const direct=westRoute(p,id,spawnLane);if(!direct)return null;if(isWestPosition(p,westDirect))return direct;if(spawnLane){const inside=p.z<.4,approach=inside?[...campusEgress(p,westDirect,true),[0,-1.3],[0,4]]:[],join=westSpawnApproach(inside?{x:0,z:4}:p);if(!join)return null;return{...direct,points:[...approach,...join.points,...WEST_SPAWN_PATH.slice(join.offset+1),...direct.points]}}if(westDirect&&p.x<-7.8&&p.z>=2&&p.z<=6.5){const approach=p.x<-12.7?[[p.x,4.1]]:[[p.x,3.2],[-12.7,4.1]];return{...direct,points:[...approach,[-16,4.1],...direct.points]}}const start=p.z>0?[[0,4]]:[...campusEgress(p,westDirect,spawnLane),[0,-1.3],[0,4]];return{...direct,points:[...start,[-3,3.3],[-7.8,3.2],[-12.7,4.1],[-16,4.1],...direct.points]}}if(isWestPosition(p,westDirect)&&!westEgress(p,spawnLane).length)return null;const prefix=campusEgress(p,westDirect,spawnLane);let suffix=[];if(id==='crowd-dx')suffix=[[6.5,-7.4],[9.7,-8.6],[10.4,-10.8],[10.4,-12.0],[10.4,-13.72]];if(id==='molt')suffix=[[6.5,-4.2],[9.8,-4.2]];if(id==='rooftop-ideas')suffix=[[0,-10.8],[0,-14]];if(id==='metric-lab')suffix=[[0,-10.8],[-2.5,-11.2],[-5.8,-12.0],[-5.5,-14.0]];if(id==='landingpad')suffix=[[0,-10.8],[-2.5,-11.2],[-5.8,-12.0]];return{mode:'project:'+id,points:[...prefix,...suffix,[project.anchor[0],project.anchor[2]]]}}

export function buildCampusCoreRoute(p,stage,toStation=false,active=false,westDirect=false,spawnLane=false){if(isWestPosition(p,westDirect)&&!westEgress(p,spawnLane).length)return{mode:'none',points:[]};const inWest=isWestPosition(p,westDirect)||spawnLane&&p.x<-4.5&&p.z>=.4||westDirect&&p.x<-7.8&&p.z>=2&&p.z<=6.5||p.x<-5&&p.z<-8,inOps=p.x>7.8&&p.z>-8.75&&p.z<-4,inWard=p.x>7.69&&p.z<-12.68;if(!isWestPosition(p,westDirect)&&(!active||!(inWest||inOps||(inWard&&stage<2&&!toStation))))return buildGuideRoute(p,stage,toStation,spawnLane);const points=campusEgress(p,westDirect,spawnLane);if(stage===0&&!toStation)return{mode:"arrival",points:[...points,[0,-1.2]]};if(stage===1&&!toStation)return{mode:"reception",points:[...points,[0,-2],[-1.8,-2.6],[-3.45,-3.8]]};return{mode:"station",points:[...points,[6.5,-7.4],[6.5,-10.82]]}}
