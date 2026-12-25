import {projectById} from './campus-projects.js';
import {buildGuideRoute} from './guide-route.js';
/** Candidate optional routes use existing authored doorways. Exact geometry
 * and physical test gates are required before exposure in map controls. */
export function campusEgress(p){
 const points=[];
 if(p.x>-4.5&&p.x<-2.15&&p.z>8.49&&p.z<10.15)points.push([-2.15,p.z],[-2.15,7.2]);
 if(p.z>0)return [...points,[0,4],[0,-1.3],[0,-4.2]];
 if(p.x>7.69&&p.z<-12.68){if(p.z<-14.28)points.push([p.x<10?8.85:11.28,-14.1]);points.push([10.4,-13.72],[10.4,-12.0],[10.4,-10.8],[9.7,-8.6],[6.5,-7.4]);}
 else if(p.x>9.25&&p.z<-8.75)points.push([10.4,Math.min(-8.65,Math.max(p.z,-12))],[10.4,-10.8],[9.7,-8.6],[6.5,-7.4]);
 else if(p.x>3.2&&p.x<9.25&&p.z<-9.0&&p.z>=-12.68)points.push([6.5,-9.25],[6.5,-7.4]);
 else if(p.x>7.8&&p.z>-8.75&&p.z<-4.0){if(p.z<-7.31)points.push([p.x,-8.15],[7.25,-8.15],[7.25,-4.2]);else points.push([9.8,-4.2],[6.5,-4.2]);}
 else if(p.x<-5.0&&p.z<-8.0){if(p.x<-8.35){const bypass=p.z<-12?-13.7:-10.35;points.push([p.x,bypass],[-6.1,bypass]);}points.push([-5.8,-12.0],[-2.5,-11.2],[0,-10.8],[0,-7.4]);}
 else if(p.z<-9){if(p.z<-12.68)points.push([0,-12.1]);points.push([0,-7.4]);}
 else if(p.z<-4.5)points.push([0,-4.2]);
 return [...points,[0,-4.2]];
}
export function buildProjectRoute(p,id){const project=projectById(id);if(!project)return null;const prefix=campusEgress(p);let suffix=[];if(id==='crowd-dx')suffix=[[6.5,-7.4],[9.7,-8.6],[10.4,-10.8],[10.4,-12.0],[10.4,-13.72]];if(id==='molt')suffix=[[6.5,-4.2],[9.8,-4.2]];if(id==='landingpad')suffix=[[0,-10.8],[-2.5,-11.2],[-5.8,-12.0]];return{mode:'project:'+id,points:[...prefix,...suffix,[project.anchor[0],project.anchor[2]]]}}

export function buildCampusCoreRoute(p,stage,toStation=false,active=false){const inWest=p.x<-5&&p.z<-8,inOps=p.x>7.8&&p.z>-8.75&&p.z<-4,inWard=p.x>7.69&&p.z<-12.68;if(!active||!(inWest||inOps||(inWard&&stage<2&&!toStation)))return buildGuideRoute(p,stage,toStation);const points=campusEgress(p);if(stage===0&&!toStation)return{mode:"arrival",points:[...points,[0,-1.2]]};if(stage===1&&!toStation)return{mode:"reception",points:[...points,[0,-2],[-1.8,-2.6],[-3.45,-3.8]]};return{mode:"station",points:[...points,[6.5,-7.4],[6.5,-10.82]]}}
