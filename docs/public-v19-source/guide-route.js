/** Authored wayfinding route graph for the actual Phase A rooms.
 * Waypoints are outside opaque colliders and use the patient's real open
 * doorway; the guide never draws a straight line through a room partition.
 * Returns coordinates only; Rapier still decides actual movement.
 */
export function directoryExitRoute(p,spawnLane=false){return spawnLane?(p.x>-3.9&&p.x<-1.45&&p.z>5.23&&p.z<7.1?[[-1.4,p.z],[-1.4,4.2]]:[]):(p.x>-4.5&&p.x<-2.15&&p.z>8.49&&p.z<10.15?[[-2.15,p.z],[-2.15,7.2]]:[])}
export function buildGuideRoute(pos,stage,toStation=false,spawnLane=false){
 const p={x:pos.x,z:pos.z};
 // Front of the physical directory: egress to its east edge before entering
 // the central court. Do not route diagonally through the new kiosk proxy.
 const directoryExit=directoryExitRoute(p,spawnLane);
 if(p.x>9.5&&p.z>10.8)directoryExit.push([8.5,12.5],[0,12.5]);
 if(stage===0&&!toStation)return {mode:'arrival',points:[...directoryExit,[0,4],[0,-1.2]]};
 if(stage===1&&!toStation)return {mode:'reception',points:[...directoryExit,...(p.z>0?[[0,4],[0,-1.3]]:[]),[0,-2],[-1.8,-2.6],[-3.45,-3.8]]};
 let points=[...directoryExit];
 const eastOfHandoff=p.x>9.25 && p.z<-8.75;
 const patientRoom=p.x>7.69&&p.z<-12.68;
 if(patientRoom){
  // Egress around the foot of the bed to the existing patient door approach.
  // West and east aisle positions stay on their side of the bed until north
  // of the footboard; then converge on the open doorway.
  if(p.z<-14.28)points.push([p.x<10.0?8.85:11.28,-14.1]);
  points.push([10.4,-13.72],[10.4,-12.0],[10.4,-10.8],[9.7,-8.6],[6.5,-7.4]);
 }else if(eastOfHandoff){
  points.push([10.4,Math.min(-8.65,Math.max(p.z,-12.0))],[10.4,-10.8],[9.7,-8.6],[6.5,-7.4]);
 }else if(p.z<=-9.0 && p.x<3.2){
  // South/west spine: go around the front of the enclosed office, never
  // diagonally through its rear or west privacy partitions.
  if(p.z<-12.68)points.push([0,-12.1]);
  points.push([0,-7.4],[6.5,-7.4]);
 }else if(p.z<-12.68 && p.x<7.7){
  points.push([2,-14],[1,-10],[0,-7.4],[6.5,-7.4]);
 }else if(p.z>0){
  points.push([0,4],[0,-1.3],[0,-5],[6.5,-7.4]);
 }else if(p.z>-9.0){
  points.push([0,-4.2],[6.5,-7.4]);
 }else{
  points.push([6.5,-9.25]);
 }
 points.push([6.5,-10.82]);
 return {mode:'station',points};
}
