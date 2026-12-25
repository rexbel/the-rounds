import bpy,os,math,json
from mathutils import Vector
from collections import defaultdict
R=os.path.dirname(os.path.abspath(__file__));bpy.ops.wm.read_factory_settings(use_empty=True)
def P(x,y,z):return Vector((x,-z,y))
def lin(v):return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
def rgb(s):return tuple(lin(int(s[i:i+2],16)/255) for i in (0,2,4))
def mat(n,c,r=.72,m=0,e=0):
 a=bpy.data.materials.new(n);a.use_nodes=True;bs=a.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=(*rgb(c),1);bs.inputs['Roughness'].default_value=r;bs.inputs['Metallic'].default_value=m
 if e:bs.inputs['Emission Color'].default_value=(*rgb(c),1);bs.inputs['Emission Strength'].default_value=e
 return a
wood=mat('Lab warm walnut authored matte','6b4935',.65);woodEdge=mat('Lab dark walnut edge','48382d',.65);dark=mat('Exhibit graphite polymer','263538',.63);steel=mat('Exhibit satin steel','9baaa8',.41,.64);brass=mat('Exhibit warm brass trim','b39a63',.43,.58);cream=mat('Exhibit ivory screen paper','e7e2cf',.68,0,.10);teal=mat('Exhibit muted teal','275356',.70);tealLight=mat('Exhibit desaturated accent','87b3ad',.62,0,.10);black=mat('Exhibit dark text','20383a',.7);white=mat('Exhibit bright readable type','f3ead5',.7,0,.13);grey=mat('Exhibit soft document grey','a4b2a8',.8);amber=mat('Exhibit warning amber','c89348',.7,0,.08)
def cube(n,x,y,z,w,h,d,m,b=.02):
 bpy.ops.mesh.primitive_cube_add(size=1,location=P(x,y,z));o=bpy.context.object;o.name=n;o.scale=(w,d,h);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(m)
 if b:mod=o.modifiers.new('Manufactured rounded edge','BEVEL');mod.width=min(b,w/4,h/4,d/4);mod.segments=3;bpy.ops.object.modifier_apply(modifier=mod.name)
 for p in o.data.polygons:p.use_smooth=True
 mod=o.modifiers.new('Balanced normals','WEIGHTED_NORMAL');return o
def text(n,t,x,y,z,sz,m,side=False):
 c=bpy.data.curves.new(n,'FONT');c.body=t;c.align_x='CENTER';c.align_y='CENTER';c.size=sz;c.resolution_u=2;c.extrude=0;o=bpy.data.objects.new(n,c);bpy.context.collection.objects.link(o);o.location=P(x,y,z);o.rotation_euler=(math.pi/2,0,math.pi/2 if side else 0);c.materials.append(m);bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.convert(target='MESH');o.select_set(False);return o
# Existing nurse touchdown identity remains unchanged. Only old CARE TEAM lower line is replaced, no clinical chart content.
text('MOLT existing lower plaque lettering','MOLT  /  PRODUCT OPS',9.8,.66,-6.211,.066,white)
# Physical small visitor-facing monitor, behind front edge of existing walnut worktop. No new floor obstacle.
cube('MOLT small monitor foot',9.10,1.091,-6.54,.34,.035,.18,steel,.015)
cube('MOLT small monitor neck',9.10,1.156,-6.55,.075,.12,.07,steel,.012)
cube('MOLT editorial display bezel',9.10,1.29,-6.53,.58,.31,.095,dark,.028)
cube('MOLT editorial display face',9.10,1.29,-6.479,.53,.263,.008,cream,.012)
cube('MOLT editorial title bar',9.10,1.385,-6.472,.50,.060,.005,teal,.006)
text('MOLT screen title','MOLT',9.10,1.385,-6.468,.043,white)
text('MOLT editorial subtitle','EDITORIAL DESIGN STUDY',9.10,1.337,-6.468,.023,black)
for i,(cx,label) in enumerate([(8.965,'CONTEXT'),(9.10,'LAYOUT'),(9.235,'ORDER')]):
 cube('MOLT screen workflow card '+label,cx,1.265,-6.471,.122,.078,.004,grey if i<2 else tealLight,.006)
 text('MOLT workflow '+label,label,cx,1.28,-6.467,.020,black)
 for j in range(2):cube('MOLT synthetic document line',cx,1.25-j*.015,-6.467,.085,.006,.003,black,0)
# Existing open west waiting bay, additive physically usable workbench, no new wall; fits exact agreed collider.
# Tapered slim legs, lower rear cable supports, recessed modesty panel and two-part tabletop with beveled edges.
x=-7.85;z=-12.0
cube('LandingPad lab walnut worktop',x,.89,z,.72,.075,2.05,wood,.035)
cube('LandingPad lab worktop dark leading edge',-7.495,.858,z,.018,.041,1.95,woodEdge,.006)
for a in [-.26,.26]:
 for b in [-.88,.88]:cube('LandingPad lab frame upright',x+a,.455,z+b,.065,.74,.065,dark,.014);cube('LandingPad lab adjustable foot',x+a,.102,z+b,.095,.042,.095,steel,.009)
for b in [-.88,.88]:cube('LandingPad lab steel cross member',x,.80,z+b,.58,.04,.055,steel,.008)
cube('LandingPad lab rear cable raceway',-8.10,.70,z,.065,.16,1.77,dark,.012)
cube('LandingPad lab modesty panel',-8.095,.435,z,.045,.33,1.78,woodEdge,.008)
# Narrow premium brass edge and physical lab title plate on workbench face; not floor-protruding.
cube('LandingPad brass table accent',-7.482,.874,z,.016,.024,1.91,brass,.005)
# Visitor-facing actual screen on tabletop, support rooted in desk. Display is synthetic travel recovery, no clinical claims.
cube('LandingPad monitor wide stand base',-7.76,.942,z,.31,.03,.55,steel,.015)
cube('LandingPad monitor articulated stand',-7.69,1.09,z,.09,.28,.10,steel,.014)
cube('LandingPad wide display enclosure',-7.55,1.27,z,.15,.63,1.15,dark,.038)
cube('LandingPad matte display surface',-7.468,1.27,z,.014,.565,1.075,cream,.016)
# Scene-authored editorial UI panels mounted on real screen, legible with no real itinerary/passenger data.
cube('LandingPad screen header',-7.459,1.49,z,.006,.088,1.035,teal,.006)
text('LandingPad screen title','LANDINGPAD',-7.455,1.49,z,.075,white,side=True)
text('LandingPad screen subtitle','TRAVEL RECOVERY   /   SYNTHETIC DEMO',-7.455,1.405,z,.039,black,side=True)
for cz,label,detail,m in [(-11.69,'DISRUPTION','Flight changed',amber),(-12.00,'OPTIONS','Compare routes',tealLight),(-12.31,'APPROVAL','Traveler decides',grey)]:
 cube('LandingPad synthetic card '+label,-7.460,1.24,cz,.008,.205,.277,m,.014);text('LandingPad '+label,label,-7.454,1.295,cz,.037,black,side=True);text('LandingPad '+detail,detail,-7.454,1.225,cz,.026,black,side=True)
 for j in range(2):cube('LandingPad abstract data line',-7.453,1.18-j*.025,cz,.003,.010,.176,black,0)
text('LandingPad screen footer','NONCLINICAL INNOVATION LAB',-7.455,1.055,z,.035,black,side=True)
# Two human-scale props: closed folio and compact tactile keypad; both within existing worktop footprint.
cube('LandingPad closed research folio',-7.83,.949,-12.78,.38,.038,.37,teal,.022)
cube('LandingPad compact keyboard housing',-7.81,.949,-11.22,.37,.037,.37,dark,.015)
for i in range(4):
 for j in range(5):cube('LandingPad compact keyboard keys',-7.95+i*.068,.975,-11.36+j*.063,.055,.015,.047,steel,.006)
# Physical interactive destination markers (no visible geometry).
for n,loc in [('refMolt',(9.794,.08,-5.095)),('refMoltSign',(9.8,.82,-6.205)),('refLandingPad',(-6.056,.08,-11.999)),('refLandingPadSign',(-7.45,1.15,-12.0))]:o=bpy.data.objects.new(n,None);o.location=P(*loc);o.rotation_euler[2]=math.pi/2 if n=='refLandingPadSign' else 0;bpy.context.collection.objects.link(o)
# Source retains editable named parts; runtime batches separately by destination/material for efficient draw calls.
bpy.context.view_layer.update();bpy.ops.wm.save_as_mainfile(filepath=R+'/ops-lab-details.blend');groups=defaultdict(list)
for o in list(bpy.context.scene.objects):
 if o.type=='MESH' and len(o.data.materials)==1:groups[(o.name.split()[0],o.data.materials[0].name)].append(o)
for (role,matname),group in groups.items():
 if len(group)<2:continue
 bpy.ops.object.select_all(action='DESELECT')
 for o in group:
  bpy.context.view_layer.objects.active=o;o.select_set(True)
  for mod in list(o.modifiers):
   if mod.type=='WEIGHTED_NORMAL':bpy.ops.object.modifier_apply(modifier=mod.name)
  o.select_set(False)
 for o in group:o.select_set(True)
 bpy.context.view_layer.objects.active=group[0];bpy.ops.object.join();bpy.context.object.name=role+' exhibit batch '+matname
for o in bpy.context.scene.objects:o.select_set(o.type in {'MESH','EMPTY'})
bpy.ops.export_scene.gltf(filepath=R+'/ops-lab-details.glb',export_format='GLB',use_selection=True,export_yup=True,export_animations=False,export_apply=True,export_materials='EXPORT',export_image_format='AUTO',export_vertex_color='MATERIAL')
