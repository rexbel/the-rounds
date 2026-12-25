"""B2.1 original rounds clinician. Rebuild: blender -b assets/doctor-v5.blend
 -t 4 --python assets/build_rounds_staff.py
Only writes isolated rounds-staff.blend / rounds-staff.glb. Original V5 source read only.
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
random.seed(832)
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
 if hair:a=.15*a+.85*(.5+.5*np.sin(2*pi*(x*47+y*3)/n+.22*np.sin(y*2*pi*4/n)))
 dx=(np.roll(a,-1,axis=1)-np.roll(a,1,axis=1))*(.13 if hair else .095)
 dy=(np.roll(a,-1,axis=0)-np.roll(a,1,axis=0))*(.13 if hair else .095)
 zz=np.ones_like(dx);norm=np.sqrt(dx*dx+dy*dy+zz*zz)
 rgba=np.stack((.5-.5*dx/norm,.5-.5*dy/norm,.5+.5*zz/norm,np.ones_like(dx)),axis=-1).astype(np.float32)
 im=bpy.data.images.new(name,width=n,height=n,alpha=False);im.colorspace_settings.name='Non-Color';im.pixels.foreach_set(rgba.ravel());im.update();im.pack();return im
def attach_normal(mat,img,strength=.3):
 n=mat.node_tree.nodes;l=mat.node_tree.links;tex=n.new('ShaderNodeTexImage');tex.image=img;tex.interpolation='Linear';norm=n.new('ShaderNodeNormalMap');norm.inputs['Strength'].default_value=strength;l.new(tex.outputs['Color'],norm.inputs['Color']);l.new(norm.outputs['Normal'],n.get('Principled BSDF').inputs['Normal'])
skin=material('Rounds skin PBR','997057',.50)
# glTF exporter consumes explicit vertex color and normal texture. No procedural-only shader.
sn=skin.node_tree.nodes;sl=skin.node_tree.links;vc=sn.new('ShaderNodeVertexColor');vc.layer_name='skinTone';sl.new(vc.outputs['Color'],sn.get('Principled BSDF').inputs['Base Color'])
attach_normal(skin,normal_texture('Original rounds skin pores normal'),.35)
hair=material('Rounds groom dark crop','352820',.73);attach_normal(hair,normal_texture('Original rounds brushed hair normal',True),.38)
hairlight=material('Rounds groom subtle highlights','3D3028',.72)
brow=material('Rounds brows','372820',.82)
ivory=material('Eye whites','E7E2D8',.36);iris=material('Eyes','3D2D22',.38);pupil=material('Rounds eye pupil','161716',.31)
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
base=srgb('997057');lip=srgb('9B655D');cheek=srgb('AB785F')
def cv(v):
 x,y,z=v;x*=1+.040*exp(-((y-6.62)/.27)**2)
 lid=exp(-((abs(x)-.31)/.19)**2)*smooth(1.18,1.39,z)
 yw=y+lid*(-.010*exp(-((y-7.35)/.07)**2)+.005*exp(-((y-7.20)/.065)**2))
 return P(x*.142,.8837+yw*.142,(z-.68)*.142+.065*(1-smooth(5.74,6.35,y)))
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
 cx,cy,cz=c[0]*.142,.8837+c[1]*.142,(c[2]-.68)*.142;rr=.138*.142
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
   t=i/9;x=side*(.020+.054*t);y=1.949+.009*sin(pi*t)-.006*t+strand*.0013;v=front(x,y)
   if v:points.append(v+Vector((0,-.0015,0)))
  if len(points)>3:curve('Shaped eyebrow',points,.00065,brow)
# Smooth cap sampled from actual cranial surface, with UV and original brushed fine normal.
N=64;R=13;hp=[];hUV=[]
for j in range(R):
 t=j/(R-1)
 for i in range(N):
  a=2*pi*i/N;dx,dz=sin(a),cos(a);y0=1.931+.054*smooth(-.55,.90,dz)-.004*cos(3*a)*smooth(.1,1,dz)+.006*exp(-((abs(dx)-.58)/.23)**2)*smooth(.25,.8,dz)
  y=y0+(2.083-y0)*t;outward=Vector((dx,-dz,0));v,_,_,_=bvh.ray_cast(P(0,y,-.026),outward,.5)
  if v is None:v=P(dx*.025,y,-.026+dz*.022)
  amount=.0025+.006*smooth(1.987,2.083,y);v=v+outward*(amount+.0010*sin(a*15+t*8)*smooth(.25,1,t));v.z+=.004*t;hp.append(v)
hf=[];huv=[]
for j in range(R-1):
 for i in range(N):
  k=(i+1)%N;hf.append((j*N+i,j*N+k,(j+1)*N+k,(j+1)*N+i));huv.append(((i/N,j/(R-1)),((i+1)/N,j/(R-1)),((i+1)/N,(j+1)/(R-1)),(i/N,(j+1)/(R-1))))
top=max(pts,key=lambda v:v.z).copy();top.z+=.008;hp.append(top)
for i in range(N):hf.append(((R-1)*N+i,(R-1)*N+(i+1)%N,len(hp)-1));huv.append(((i/N,.99),((i+1)/N,.99),((i+.5)/N,1)))
cap=mesh('Original fitted cropped groom',hp,hf,hair,huv,fn=lambda v:{'Head':1})
# Small geometry sweep sections merge to one material batch; not strand physics.
scalp_tree=BVHTree.FromPolygons(hp,hf,all_triangles=False)
for j in range(10):
 x0=-.081+.162*j/9;points=[]
 for i in range(17):
  t=i/16;z=-.078+.145*t;x=x0+.027*sin(t*pi/1.8);hit,_,_,_=scalp_tree.ray_cast(P(x,2.25,z),Vector((0,0,-1)),.4)
  if hit and hit.z>2.005:points.append(hit+Vector((0,0,.00022)))
 if len(points)>5:curve('Original brushed crop texture',points,.00053,hairlight)
# Existing original coat becomes a tailored HIP-LENGTH jacket, not a recolor-only clone.
# Remap lower tailoring and pocket geometry consistently; reduce lower hip-driven
# deformation after shortening while preserving existing arm weights and rig.
jacketprefix=('Tailored long welded coat','Turned hem','Front coat facing','Back coat seam','Rear waist','Waist belt','Patch pocket','Waist rear dart','Coat shell button')
for o in scene.objects:
 if o.type!='MESH':continue
 if o.name.startswith(jacketprefix):
  for v in o.data.vertices:
   old=v.co.z
   if old<1.18:
    v.co.z=1.00+(old-.82)*(.18/.36)
    # near the shortened hem, lower panels now follow pelvis and a restrained
    # hip contribution rather than long lab-coat thigh rotation.
    t=smooth(1.055,1.18,v.co.z);oldweights={o.vertex_groups[g.group].name:g.weight for g in v.groups}
    hip=sum(oldweights.get(k,0) for k in ('Hip_L','Hip_R'));retain=.40+.60*t
    if hip>1e-5:
     for k in ('Hip_L','Hip_R'):
      if k in oldweights:o.vertex_groups[k].add([v.index],oldweights[k]*retain,'REPLACE')
     rootw=oldweights.get('Root',0)+hip*(1-retain)
     if 'Root' not in o.vertex_groups:o.vertex_groups.new(name='Root')
     o.vertex_groups['Root'].add([v.index],rootw,'REPLACE')
 elif o.name.startswith('Tailored long sleeve'):
  sign=-1 if o.name.endswith('L') else 1
  for v in o.data.vertices:
   y=v.co.z;cx=sign*(.332-.087*smooth(1.30,1.66,y));t=smooth(1.05,1.20,y)
   v.co.x=cx+(v.co.x-cx)*(1-.055*t);v.co.y*=1-.045*t
# Original packed woven cloth normal texture from V5 retained. Navy palette and separate matte trim.
for m in bpy.data.materials:
 n=m.name.lower();new=None;rename=None
 if n=='white lab cotton':new='294D64';rename='Rounds navy clinic cotton'
 elif n=='coat lining':new='263D4E';rename='Rounds navy garment lining'
 elif n=='coat seams':new='395D70';rename='Rounds sewn jacket trim'
 elif n=='forest scrubs':new='719DAE';rename='Rounds soft blue scrub'
 elif n=='dark teal trousers':new='38444C';rename='Rounds graphite trousers'
 elif n=='unused prior eyes':new='231E1B';rename='Rounds badge ink'
 elif n=='unused prior skin warm chestnut':new='997057';rename='Rounds badge portrait'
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
scene['asset']='B2.1 rounds clinician original design with CC0 fitted head and hands'
scene['runtime_axes']='GLB +Y up +Z anatomical front; original V5 sole and bind contract'
meshes=[o for o in scene.objects if o.type=='MESH']
for o in meshes:
 assert o.parent==rig,o.name
 assert len(o.data.materials)==1,o.name
 for v in o.data.vertices:
  assert abs(sum(g.weight for g in v.groups)-1)<2e-5,(o.name,v.index,sum(g.weight for g in v.groups))
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT,'rounds-staff.blend'),compress=True)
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
bpy.ops.export_scene.gltf(filepath=os.path.join(MODELS,'rounds-staff.glb'),export_format='GLB',export_animations=False,export_materials='EXPORT',export_yup=True)
print('B2.1 asset',os.path.getsize(os.path.join(MODELS,'rounds-staff.glb')),'bytes','meshes',len(meshes),'verts',sum(len(o.data.vertices) for o in meshes),'triangles',sum(sum(len(p.vertices)-2 for p in o.data.polygons) for o in meshes))
