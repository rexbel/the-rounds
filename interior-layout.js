/** Phase A original interior proxy contract. Units are meters in Three.js
 * coordinates; the floor is at y=.08. Tuples [id,x,y,z,w,h,d].
 * Keep existing exterior, atrium architecture, reception and route anchors.
 * Camera boxes include opaque decorative frames/rails, never clear glass.
 * Physics boxes include closed glass panes and solid furniture, not headers. */
export const interiorLayoutVersion='phase-a-1';
export const interiorRooms=Object.freeze({
 reception:{bounds:[-11.6,-7.65,-3.05,-1.4],anchor:[-3.45,.08,-3.80],label:'Reception / Career'},
 hospitalStreet:{bounds:[-1.40,-18.1,1.40,-1.2],label:'Hospital street'},
 nurseTouchdown:{bounds:[8.28,-8.75,12.5,-5.9],label:'Nurse touchdown'},
 handoff:{bounds:[3.20,-12.68,9.25,-9.35],door:{z:-9.35,minX:4.70,maxX:8.30},anchor:[6.5,.08,-10.82],label:'Private Enlace handoff'},
 patientRoom:{bounds:[7.70,-18.25,12.55,-12.68],door:{z:-12.68,minX:9.35,maxX:11.45},approach:[10.40,.08,-12.10],label:'Patient room / synthetic care context'}
});
// Existing legacy exact tuples retired. Do not remove unrelated exterior boxes.
export const retiredPhysicsBoxes=[
 [10.8,.6,-7.4,.95,1.2,2.75],[10.8,.6,-14.4,.95,1.2,2.75],
 [3.8,1.7,-10.25,1.1,3.4,.18],[10.1,1.7,-10.25,3.8,3.4,.18],[2.9,1.7,-14.5,.12,3.4,8.1],
 [6.5,.6,-14.8,1.6,1.2,2.8],[9,.6,-15,1.1,1.2,.83]
];
export const retiredCameraBoxes=[
 [10.8,.68,-7.4,1.05,1.36,2.8],[10.8,.68,-14.4,1.05,1.36,2.8],[10.2,.46,-10.6,1.2,.12,2],
 [-6.15,1.72,-5.45,.88,.58,.15],[-4.65,1.72,-5.45,.88,.58,.15],
 [6.5,.75,-14.8,1.75,1.5,2.95],[9,.55,-15,1.1,1.06,.83],
 [3.8,3.4,-10.25,1.1,.08,.15],[10.1,3.4,-10.25,3.8,.08,.15],[2.9,3.4,-14.5,.10,.09,8.1]
];
// Reception conservative footprint and legacy terminal collider stay unchanged.
// Existing camera/physics for remaining sofas, entrance, columns, plant pots,
// side/back walls and external world are retained.
const common=[
 ['directory',-9.55,.91,-2.04,1.65,1.74,.26],
 ['career display panel',-5.45,2.30,-7.02,3.72,1.66,.16],
 ['career support left',-7.17,.79,-7.02,.12,1.48,.16],['career support right',-3.73,.79,-7.02,.12,1.48,.16],
 ['nurse touchdown worktop',9.80,.56,-6.73,2.96,1.04,1.13],
 ['nurse tall supply cabinet',12.10,1.18,-4.95,.80,2.28,2.08],
 ['handoff rear wall',6.225,1.60,-12.68,6.19,3.20,.20],
 ['handoff side evidence table',4.08,.43,-11.46,1.32,.81,.71],
 ['handoff chair',8.52,.65,-12.02,.65,1.25,.76],
 ['patient front right wall',11.985,1.60,-12.68,1.07,3.20,.17],
 ['patient west partition',7.70,1.60,-15.63,.18,3.20,5.70],
 ['patient door parked open',11.48,1.39,-13.19,.12,2.65,1.00],
 ['patient bed',10.16,.74,-16.22,1.72,1.47,3.04],
 ['patient bedside locker',11.90,.63,-16.84,.57,1.10,.71],
 ['patient visitor chair',11.86,.65,-14.60,.65,1.25,.76],
 ['patient bedside monitor',8.89,1.12,-17.25,.55,2.12,.43],
 ['patient sink cabinet',8.28,.57,-13.20,.76,1.03,.64],
 ['patient curtain folded',7.98,1.90,-14.29,.63,1.91,.17]
];
export const interiorPhysicsBoxes=[...common,
 ['handoff west glass/front',3.95,1.56,-9.35,1.50,3.12,.17],['handoff east glass/front',8.775,1.56,-9.35,.95,3.12,.17],
 ['handoff west glass side',3.20,1.56,-10.985,.16,3.12,3.16],['handoff east glass side',9.25,1.56,-10.985,.16,3.12,3.16],
 ['patient door left jamb',9.35,1.46,-12.68,.075,2.88,.195],['patient door right jamb',11.45,1.46,-12.68,.075,2.88,.195]
];
export const interiorCameraBoxes=[...common,
 ['concierge monitor left',-6.20,1.72,-5.45,.81,.54,.13],['concierge monitor right',-4.85,1.72,-5.45,.81,.54,.13],
 ['nurse monitor',10.28,1.40,-6.77,.82,.53,.14],
 ['handoff west privacy base',3.95,.58,-9.35,1.50,1.12,.14],['handoff east privacy base',8.775,.58,-9.35,.95,1.12,.14],
 ...[3.95,8.775].flatMap(x=>{const w=x<5?1.50:.95;return [[`handoff front top rail ${x}`,x,3.11,-9.35,w,.09,.17],[`handoff front mid rail ${x}`,x,1.17,-9.35,w,.075,.16]]}),
 ...[3.20,4.70,8.30,9.25].map(x=>[`handoff front portal jamb ${x}`,x,1.56,-9.35,.075,3.12,.15]),
 ['handoff front lintel+plaque',6.50,2.98,-9.33,3.60,.35,.17],
 ...[3.20,9.25].flatMap(x=>[[`handoff side privacy ${x}`,x,.58,-10.985,.14,1.12,3.13],[`handoff side upper rail ${x}`,x,3.11,-10.985,.15,.09,3.16],[`handoff side lower rail ${x}`,x,1.17,-10.985,.15,.075,3.16],...[ -9.43,-12.55].map(z=>[`handoff side jamb ${x}/${z}`,x,1.56,z,.15,3.12,.08])]),
 ['patient door left jamb',9.35,1.46,-12.68,.075,2.88,.195],['patient door right jamb',11.45,1.46,-12.68,.075,2.88,.195],
 ['patient door lintel',10.40,3.03,-12.68,2.10,.34,.17],
 ['patient bedhead and support',10.16,1.98,-17.95,3.16,1.74,.25],
 ['patient curtain track',9.31,2.95,-14.27,2.94,.047,.055],
 ['spine suspended sign',0,3.61,-6.90,2.90,.38,.15]
];
// Add a real patient-room doorway waypoint for independent walking checks;
// never replace existing guide. No new interaction or clinical content.
export const interiorSupplementaryWaypoints=[[10.4,-10.8],[10.4,-12.0],[10.4,-13.72],[9.25,-14.25]];
