"""Original playable clinician anatomical upgrade. Rebuild: blender -b assets/doctor-v5.blend
 -t 4 --python assets/build_playable_doctor.py
Only writes isolated playable-doctor.blend / playable-doctor.glb. Original V5 source read only.
CC0 MPFB source portions in rounds-staff-anatomy.json, provenance in notes.
"""
import bpy,bmesh,math,json,os,random
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from collections import defaultdict
from math import sin,cos,pi,exp
ROOT=os.path.dirname(os.path.abspath(__file__))
MODELS=os.path.join(ROOT,'..','public','models')
D=json.load(open(os.path.join(ROOT,'rounds-staff-anatomy.json')))
random.seed(1901)
def P(x,y,z):return Vector((x,-z,y))
def srgb(s):
 def l(v):return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
 return tuple(l(int(s[i:i+2],16)/255) for i in (0,2,4))
def smooth(a,b,x):t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)
scene=bpy.context.scene
rig=next(o for o in scene.objects if o.type=='ARMATURE')
for o in list(scene.objects):
 if o.type!='MESH' and o!=rig:bpy.data.objects.remove(o,do_unlink=True)
# Replace old head and old hands only. All existing shoes/trousers/armature are preserved.
for o in list(scene.objects):
 if o.type!='MESH':continue
 if (len(o.vertex_groups)>0 and all(g.name=='Head' for g in o.vertex_groups)) or o.name=='Neck' or o.name.startswith(('Hand palm','Hand thumb','Fingertip','Trouser sideseam')):
  bpy.data.objects.remove(o,do_unlink=True)
for n in ['Eye whites','Eyes','Hair','Hair curl highlights','Skin warm chestnut','Skin warm shadow','Lips']:
 m=bpy.data.materials.get(n)
 if m:m.name='Unused prior '+n
def material(n,c,r=.5):
 m=bpy.data.materials.new(n);m.use_nodes=True;bs=m.node_tree.nodes.get('Principled BSDF');co=srgb(c);bs.inputs['Base Color'].default_value=(*co,1);bs.inputs['Roughness'].default_value=r;m.diffuse_color=(*co,1);return m
def normal_texture(name,hair=False):
 # Original periodic fine pore/comb normal map; explicit portable glTF image (not Blender procedural nodes).
 n=128 if hair else 256;rng=np.random.default_rng(301 if hair else 292);y,x=np.mgrid[0:n,0:n];base=rng.random((n,n))
 a=(.55*base+.28*np.roll(base,1,0)+.17*np.roll(base,1,1))
 if hair:
  # Small irregular ringlets in periodic normal texture, not long comb lines.
  a=np.zeros((n,n),np.float64)
  for i in range(135):
   cx,cy=rng.uniform(0,n,2);rx=(x-cx+n/2)%n-n/2;ry=(y-cy+n/2)%n-n/2
   rad=np.sqrt(rx*rx+ry*ry);ang=np.arctan2(ry,rx)
   a+=np.exp(-((rad-rng.uniform(1.5,4.0))/.8)**2)*(.65+.35*np.cos(ang+rng.uniform(0,2*pi)))
  a=a/(a.max()+1e-8)*.82+.18*base

 dx=(np.roll(a,-1,axis=1)-np.roll(a,1,axis=1))*(.55 if hair else .095)
 dy=(np.roll(a,-1,axis=0)-np.roll(a,1,axis=0))*(.55 if hair else .095)
 zz=np.ones_like(dx);norm=np.sqrt(dx*dx+dy*dy+zz*zz)
 rgba=np.stack((.5-.5*dx/norm,.5-.5*dy/norm,.5+.5*zz/norm,np.ones_like(dx)),axis=-1).astype(np.float32)
 im=bpy.data.images.new(name,width=n,height=n,alpha=False);im.colorspace_settings.name='Non-Color';im.pixels.foreach_set(rgba.ravel());im.update();im.pack();return im
def attach_normal(mat,img,strength=.3):
 n=mat.node_tree.nodes;l=mat.node_tree.links;tex=n.new('ShaderNodeTexImage');tex.image=img;tex.interpolation='Linear';norm=n.new('ShaderNodeNormalMap');norm.inputs['Strength'].default_value=strength;l.new(tex.outputs['Color'],norm.inputs['Color']);l.new(norm.outputs['Normal'],n.get('Principled BSDF').inputs['Normal'])
skin=material('Hero skin PBR','69412D',.52)
# glTF exporter consumes explicit vertex color and normal texture. No procedural-only shader.
sn=skin.node_tree.nodes;sl=skin.node_tree.links;vc=sn.new('ShaderNodeVertexColor');vc.layer_name='skinTone';sl.new(vc.outputs['Color'],sn.get('Principled BSDF').inputs['Base Color'])
attach_normal(skin,normal_texture('Original hero skin pores normal'),.35)
hair=material('Hero dark curl groom','191513',.80);attach_normal(hair,normal_texture('Original hero curled hair normal',True),.72)
hairlight=material('Hero curl highlights','241C18',.82)
brow=material('Hero brows','201714',.86)
ivory=material('Eye whites','DCD4C6',.41);iris=material('Eyes','302018',.40);pupil=material('Hero eye pupil','161716',.31)
def bind(o,fn):
 groups={}
 for v in o.data.vertices:
  weights=fn(v.co)
  total=sum(weights.values())
  for n,w in weights.items():
   if w<=1e-7:continue
   if n not in groups:groups[n]=o.vertex_groups.new(name=n)
   groups[n].add([v.index],w/total,'REPLACE')
 mod=o.modifiers.new('Original 13-joint armature','ARMATURE');mod.object=rig;o.parent=rig
def mesh(name,pts,faces,mat,uv=None,color=None,fn=None):
 d=bpy.data.meshes.new(name);d.from_pydata(pts,[],faces);d.update()
 # assign UVs before winding correction so BMesh carries them along with each loop
 if uv:
  layer=d.uv_layers.new(name='PortableUV')
  for poly,coords in zip(d.polygons,uv):
   for loop,v in zip(poly.loop_indices,coords):layer.data[loop].uv=v
 bm=bmesh.new();bm.from_mesh(d);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(d);bm.free()
 o=bpy.data.objects.new(name,d);bpy.context.collection.objects.link(o);d.materials.append(mat)
 for p in d.polygons:p.use_smooth=True
 if color:
  a=d.color_attributes.new(name='skinTone',type='FLOAT_COLOR',domain='POINT')
  for i,c in enumerate(color):a.data[i].color=(*c,1)
  d.color_attributes.active_color=a
 if fn:bind(o,fn)
 return o
def sphere(name,x,y,z,rx,ry,rz,m,seg=20,rings=12):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=rings,location=P(x,y,z))
 o=bpy.context.object;o.name=name;o.scale=(rx,rz,ry);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(m)
 for p in o.data.polygons:p.use_smooth=True
 bind(o,lambda v:{'Head':1});return o
def curve(name,pts,r,m):
 d=bpy.data.curves.new(name,'CURVE');d.dimensions='3D';d.resolution_u=3;d.bevel_depth=r;d.bevel_resolution=1
 sp=d.splines.new('POLY');sp.points.add(len(pts)-1)
 for p,v in zip(sp.points,pts):p.co=(*v,1)
 o=bpy.data.objects.new(name,d);bpy.context.collection.objects.link(o);o.data.materials.append(m)
 bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.convert(target='MESH');bind(o,lambda v:{'Head':1});return o
base=srgb('69412D');lip=srgb('764438');cheek=srgb('87543B')
def cv(v):
 x,y,z=v
 # Independent stylized adult identity: stronger jaw, broader alar region,
 # fuller lower lip, wide brow and slight chin projection. Anatomical topology retained.
 x*=1+.215*exp(-((y-6.57)/.32)**2)+.062*exp(-((y-7.10)/.28)**2)
 if z>1.22:
  x*=1+.31*exp(-((y-7.00)/.14)**2-(x/.33)**2)
  z+=.046*exp(-((y-6.40)/.21)**2-(x/.39)**2)+.029*exp(-((y-6.70)/.08)**2-(x/.25)**4)
 lid=exp(-((abs(x)-.31)/.19)**2)*smooth(1.18,1.39,z)
 yw=y+lid*(-.019*exp(-((y-7.35)/.07)**2)+.008*exp(-((y-7.20)/.065)**2))
 return P(x*.145,.8837+yw*.142,(z-.68)*.142+.062*(1-smooth(5.74,6.35,y)))
h=D['head'];pts=[cv(v) for v in h['vertices']];faces=h['faces'];colors=[]
for x,y,z in h['vertices']:
 lipmix=.64*exp(-(x/.29)**4-((y-6.78)/.145)**2)*smooth(1.32,1.56,z)
 cheekmix=.24*exp(-((abs(x)-.57)/.27)**2-((y-7.04)/.35)**2)*smooth(.72,1.42,z)
 colors.append(tuple((base[k]*(1-lipmix)+lip[k]*lipmix)*(1-cheekmix)+cheek[k]*cheekmix for k in range(3)))
head=mesh('CC0 continuous head and fitted neck',pts,faces,skin,h['uv'],colors,lambda v:{'Head':smooth(1.70,1.79,v.z),'Spine':1-smooth(1.70,1.79,v.z)})
print('head vertices',len(pts),'polygons',len(faces))
# Original MPFB hand sections, transformed rigidly into existing resting wrist envelope.
hd=D['hand'];basis=D['handBasis'];w=Vector(basis['wrist']);long=Vector(basis['longitudinal']);across=Vector(basis['across']);normal=Vector(basis['normal'])
for side,suff in [(-1,'L'),(1,'R')]:
 points=[];col=[]
 for xyz in hd['vertices']:
  v=Vector(xyz)-w;lv=v.dot(long);av=v.dot(across);nv=v.dot(normal)
  # Wrist overshoots cuff slightly; hand axis down. Thumb/index side toward
  # torso and front. Mirroring only final lateral coordinate preserves anatomy.
  x=side*(.332-av*.062*.58-nv*.058*.815)
  y=1.044-lv*.087
  z=.004+av*.062*.815-nv*.058*.58
  points.append(P(x,y,z))
  tint=.13*exp(-((lv-.95)/.50)**2);col.append(tuple(base[i]*(1-tint)+cheek[i]*tint for i in range(3)))
 mesh('CC0 continuous anatomically fitted hand '+suff,points,hd['faces'],skin,hd['uv'],col,lambda v,suff=suff:{'Forearm_'+suff:1})
 print(suff,'hand bounds',[(min(p[i] for p in points),max(p[i] for p in points)) for i in range(3)])
# Proper fitted eye shapes from core helper centers. Helpers themselves excluded.
for c in D['eyeCenters']:
 cx,cy,cz=c[0]*.146,.8837+c[1]*.142,(c[2]-.68)*.142;rr=.138*.142
 sphere('Fitted sclera',cx,cy,cz,rr,rr,rr,ivory,16,10)
 sphere('Fitted umber iris',cx,cy,cz+rr*.935,.0078,.0078,.0014,iris,12,6)
 sphere('Fitted pupil',cx,cy,cz+rr+.0003,.0038,.0038,.0008,pupil,10,6)
bvh=BVHTree.FromPolygons(pts,faces,all_triangles=False)
def front(x,y):
 hit,_,_,_=bvh.ray_cast(P(x,y,.42),Vector((0,1,0)),1.0);return hit
for side in [-1,1]:
 for strand in range(2):
  points=[]
  for i in range(10):
   t=i/9;x=side*(.020+.054*t);y=1.948+.003*sin(pi*t)-.005*t+strand*.002;v=front(x,y)
   if v:points.append(v+Vector((0,-.0015,0)))
  if len(points)>3:curve('Shaped eyebrow',points,.00115,brow)
# Smooth cap sampled from actual cranial surface, with UV and original brushed fine normal.
N=100;R=30;hp=[];hUV=[]
for j in range(R):
 t=j/(R-1)
 for i in range(N):
  a=2*pi*i/N;dx,dz=sin(a),cos(a);y0=1.938+.044*smooth(-.55,.90,dz)-.003*cos(3*a)*smooth(.1,1,dz)+.008*exp(-((abs(dx)-.58)/.23)**2)*smooth(.25,.8,dz)
  y=y0+(2.083-y0)*t;outward=Vector((dx,-dz,0));v,_,_,_=bvh.ray_cast(P(0,y,-.026),outward,.5)
  if v is None:v=P(dx*.025,y,-.026+dz*.022)
  # Dense irregular compact curl surface; no separate spheres or visibly spaced rows.
  fullness=smooth(.10,.65,t)
  fine=.0012*sin(a*31+t*22+2*sin(t*15))+.0008*cos(a*47-t*38)+random.uniform(-.0011,.0011)
  amount=.0018+.0046*fullness+fine*(.36+.64*fullness)
  v=v+outward*amount;v.z+=.003*t;hp.append(v)
hf=[];huv=[]
for j in range(R-1):
 for i in range(N):
  k=(i+1)%N;hf.append((j*N+i,j*N+k,(j+1)*N+k,(j+1)*N+i));huv.append(((i/N,j/(R-1)),((i+1)/N,j/(R-1)),((i+1)/N,(j+1)/(R-1)),(i/N,(j+1)/(R-1))))
top=max(pts,key=lambda v:v.z).copy();top.z+=.004;hp.append(top)
for i in range(N):hf.append(((R-1)*N+i,(R-1)*N+(i+1)%N,len(hp)-1));huv.append(((i/N,.99),((i+1)/N,.99),((i+.5)/N,1)))
hc=[]
for j in range(R):
 for i in range(N):
  t=j/(R-1);a=2*pi*i/N
  fade=(1-smooth(0,.12,t))*(.14+.22*smooth(.0,1.,-cos(a)))
  ink=srgb('191513');warm=srgb('69412D')
  shade=1+random.uniform(-.1,.12)*smooth(.1,.8,t)
  hc.append(tuple((ink[k]*(1-fade)+warm[k]*fade)*shade for k in range(3)))
hc.append(srgb('191513'))
cap=mesh('Original fitted cropped groom',hp,hf,hair,huv,hc,fn=lambda v:{'Head':1})
hn=hair.node_tree.nodes;hl=hair.node_tree.links;vc=hn.new('ShaderNodeVertexColor');vc.layer_name='skinTone';hl.new(vc.outputs['Color'],hn.get('Principled BSDF').inputs['Base Color'])

# Tapered, continuous compact curl groom uses sculpted micro volume and
# periodically generated ringlet normal texture. No separate bead-like curls.
# Preserve full tailored long white coat, teal scrub top and teal trousers.
# Retain split panel drape, garment seams, pockets and genuine stethoscope.
# Shape only a modest waist contour and shoulder/ease, with stitched parts
# transformed consistently, existing skinning unchanged.
coatprefix=('Tailored long welded coat','Turned hem','Front coat facing','Back coat seam','Rear waist','Waist belt','Patch pocket','Waist rear dart','Coat shell button')
for o in scene.objects:
 if o.type!='MESH':continue
 if o.name.startswith(coatprefix):
  for v in o.data.vertices:
   y=v.co.z
   ease=1-.024*exp(-((y-1.23)/.19)**2)+.014*exp(-((y-.9)/.13)**2)
   v.co.x*=ease;v.co.y*=1-.018*exp(-((y-1.23)/.19)**2)
 elif o.name.startswith('Tailored long sleeve'):
  sign=-1 if o.name.endswith('L') else 1
  for v in o.data.vertices:
   y=v.co.z;cx=sign*(.332-.087*smooth(1.30,1.66,y));t=smooth(1.05,1.20,y)
   v.co.x=cx+(v.co.x-cx)*(1-.025*t);v.co.y*=1-.025*t
for m in bpy.data.materials:
 n=m.name.lower();new=None;rename=None
 if n=='white lab cotton':new='E4E5E1';rename='Hero white tailored cotton'
 elif n=='coat lining':new='DCDFDB';rename='Hero cotton garment lining'
 elif n=='coat seams':new='C5CCC8';rename='Hero sewn coat trim'
 elif n=='forest scrubs':new='1F6966';rename='Hero deep teal scrub'
 elif n=='dark teal trousers':new='225B60';rename='Hero teal trousers'
 elif n=='unused prior eyes':new='251C18';rename='Hero badge ink'
 elif n=='unused prior skin warm chestnut':new='69412D';rename='Hero badge portrait'
 if new and m.use_nodes:
  bs=m.node_tree.nodes.get('Principled BSDF');c=srgb(new)
  if bs:bs.inputs['Base Color'].default_value=(*c,1)
  m.diffuse_color=(*c,1);m.name=rename
# Modest LOD reduction on actual clothing and hands only. Preserve exact shoe
# mesh, head/eye topology, skeletal rest and all contact probes.
for o in list(scene.objects):
 if o.type!='MESH':continue
 ratio=1.0
 if o.name.startswith('CC0 continuous anatomically fitted hand'):ratio=.68
 elif o.name.startswith(('Tailored long welded coat','Tailored long sleeve')):ratio=.76
 elif o.name.startswith('Continuous scrub trouser leg'):ratio=.82
 elif o.name.startswith(('Turned hem','Front coat facing seam','Back coat seam','Patch pocket stitch','Waist rear dart','Lapel stitched edge')):ratio=.72
 if ratio<1 and len(o.data.polygons)>32:
  mod=o.modifiers.new('Original optimized game LOD','DECIMATE');mod.ratio=ratio
  bpy.context.view_layer.objects.active=o
  # Move collapse before armature evaluation to preserve original rest.
  bpy.ops.object.modifier_move_up(modifier=mod.name)
  bpy.ops.object.modifier_apply(modifier=mod.name)
  for v in o.data.vertices:
   weights=[(o.vertex_groups[g.group],g.weight) for g in v.groups]
   total=sum(w for group,w in weights)
   if total>0:
    for group,w in weights:group.add([v.index],w/total,'REPLACE')
# Save real editable original and verify all weights before export. Each mesh has
# one material and one original armature; no source body beneath clothing.
scene['asset']='Playable Doctor original design with CC0 fitted head and hands'
scene['runtime_axes']='GLB +Y up +Z anatomical front; original V5 sole and bind contract'
meshes=[o for o in scene.objects if o.type=='MESH']
for o in meshes:
 assert o.parent==rig,o.name
 assert len(o.data.materials)==1,o.name
 for v in o.data.vertices:
  assert abs(sum(g.weight for g in v.groups)-1)<2e-5,(o.name,v.index,sum(g.weight for g in v.groups))
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT,'playable-doctor.blend'),compress=True)
groups=defaultdict(list)
for o in meshes:groups[o.data.materials[0].name].append(o)
for name,objs in groups.items():
 bpy.ops.object.select_all(action='DESELECT')
 for o in objs:o.select_set(True)
 bpy.context.view_layer.objects.active=objs[0]
 if len(objs)>1:bpy.ops.object.join()
 bpy.context.object.name=name+' skinned'
meshes=[o for o in scene.objects if o.type=='MESH']
# Export all skinned mesh and original rig, no camera/light or animation clips.
os.makedirs(MODELS,exist_ok=True)
bpy.ops.export_scene.gltf(filepath=os.path.join(MODELS,'playable-doctor.glb'),export_format='GLB',export_animations=False,export_materials='EXPORT',export_yup=True)
print('Playable doctor asset',os.path.getsize(os.path.join(MODELS,'playable-doctor.glb')),'bytes','meshes',len(meshes),'verts',sum(len(o.data.vertices) for o in meshes),'triangles',sum(sum(len(p.vertices)-2 for p in o.data.polygons) for o in meshes))
