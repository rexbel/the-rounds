"""Golden Entrance world-space original geometry-aware irradiance/contact field.
Same existing linear RG/B meanings and 28m x15.5m mapping as court-lighting.js.
Run blender -b -t 4 --python assets/bake_golden_court.py -- <accepted baseline root>.
"""
import bpy,os,sys,math,struct,zlib
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from statistics import mean
ROOT=os.path.dirname(os.path.abspath(__file__));BASE=os.path.abspath(sys.argv[sys.argv.index('--')+1]);MODELS=os.path.join(BASE,'public','models')
TARGET=os.path.join(ROOT,'..','public','environment','court-irradiance.png')
W,H=512,288;XMIN,XMAX=-14.,14.;ZMIN,ZMAX=0.,15.5
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def P(x,y,z):return Vector((x,-z,y))
def load(path,offset=None):
 before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=path);new=set(bpy.data.objects)-before
 if offset:
  for o in new:
   if o.parent not in new:o.location+=P(*offset)
 bpy.context.view_layer.update()
for name in ('hospital','landscape','urban-context'):load(os.path.join(MODELS,name+'.glb'))
load(os.path.join(MODELS,'b1-directory.glb'),(-3.4,.08,8.25))
load(os.path.join(ROOT,'..','public','models','golden-entrance-details.glb'))
vertices=[];faces=[]
for o in bpy.context.scene.objects:
 if o.type!='MESH':continue
 name=o.data.materials[0].name if o.data.materials else ''
 # Alpha-cutout foliage is not a solid blocker. New broadleaf actual mesh is.
 # Transparent panes, actual emitters, floor and wayfinding are excluded.
 if any(k in name.lower() for k in ('glass','glow','window','ceiling light','leaf card','plant leaf card','hydrangea card','wayfinding','lens','warm cove','asphalt','bluestone','tile joints','line marking','fall leaves','ground','sidewalk','road surface','terrazzo','clinical matte vinyl')):continue
 offset=len(vertices);mx=o.matrix_world
 vertices.extend(mx@v.co for v in o.data.vertices)
 faces.extend(tuple(offset+i for i in f.vertices) for f in o.data.polygons)
tree=BVHTree.FromPolygons(vertices,faces,all_triangles=False,epsilon=.0001)
def blocked(p,source):
 d=source-p;dist=d.length
 if dist<.065:return False
 hit,*_=tree.ray_cast(p,d/dist,dist-.055)
 return hit is not None
# Area sources at actual canopy/lobby, existing bollards and street lamps.
# Warm transmission uses larger geometry-aware samples distributed along portal,
# not six hard painted reflections. Small residual stands for diffuse bounce.
lights=[]
for x,z in [(-3.65,2.05),(-2.4,2.65),(-.85,2.9),(.85,2.9),(2.4,2.65),(3.65,2.05)]:
 lights.append((P(x,4.76,z),4.2,.25))
for x in [-3.8,3.8]:
 for z in [2.2,6.6,10.8]:lights.append((P(x,.90,z),.76,.12))
for x in [-6,6]:lights.append((P(x,3.9,10.4),2.10,.18))
for x in [-3.7,-2.1,-.7,.7,2.1,3.7]:lights.append((P(x,2.35,-.46),6.6,.48))
# Mount actual cove strip at upper entry, emitter surfaces visible in world.
for x,z in [(-3.5,2.8),(-1.7,3.23),(0,3.31),(1.7,3.23),(3.5,2.8)]:lights.append((P(x,4.89,z),1.35,.42))
sky_dirs=[Vector((.40,.18,.90)),Vector((-.37,.36,.86)),Vector((.20,-.53,.83)),Vector((-.62,-.49,.62)),Vector((.83,.25,.48)),Vector((-.87,.12,.46)),Vector((.10,.92,.38)),Vector((.07,-.96,.26)),Vector((.70,-.40,.52)),Vector((-.50,.81,.35))]
for d in sky_dirs:d.normalize()
# near contact uses rays just above stone toward the actual lower furniture and bases.
contact_dirs=[Vector((math.cos(2*math.pi*i/8),math.sin(2*math.pi*i/8),.19)).normalized() for i in range(8)]
rows=[];rv=[];gv=[];bv=[]
for row in range(H):
 z=ZMIN+(row+.5)/H*(ZMAX-ZMIN);data=bytearray()
 for col in range(W):
  x=XMIN+(col+.5)/W*(XMAX-XMIN);p=P(x,.115,z)
  warm=0.
  for source,power,radius in lights:
   diff=source-p;dist2=diff.length_squared
   if dist2>155:continue
   cos=max(.17,diff.z/math.sqrt(dist2))
   if dist2>65:vis=0 if blocked(p,source) else 1
   else:
    samples=[source+Vector((radius*dx,radius*dy,radius*.28*dz)) for dx,dy,dz in [(-.73,-.73,-1),(.73,-.73,1),(-.73,.73,1),(.73,.73,-1)]]
    vis=sum(not blocked(p,s) for s in samples)/4.
   warm+=power*cos/(dist2+.85)*(.16+.84*vis)
  sky=0.;sky_occ=0.
  for d in sky_dirs:
   hit,normal,idx,dist=tree.ray_cast(p,d,8.)
   if dist is None:sky+=1.
   else:sky_occ+=math.exp(-dist/1.45);sky+=min(1.,dist/8.)
  near=[]
  for d in contact_dirs:
   hit,normal,idx,dist=tree.ray_cast(p,d,1.22)
   near.append(math.exp(-dist/.34) if dist is not None else 0.)
  # Strong, continuous small-scale contact shadows from actual geometry; do
  # not paint a pure black circle or duplicate dynamic player/NPC shadows.
  access=max(.36,1.-.52*max(near)-.22*mean(near)-.48*sky_occ/len(sky_dirs))
  r=1-math.exp(-warm*.69);g=access;b=sky/len(sky_dirs)
  vals=[int(max(0,min(1,v))*255+.5) for v in (r,g,b)]
  data.extend(vals);rv.append(vals[0]);gv.append(vals[1]);bv.append(vals[2])
 rows.append(b'\0'+bytes(data))
 if row%48==0:print('Golden field',row,'/',H,flush=True)
def chunk(name,data):return struct.pack('>I',len(data))+name+data+struct.pack('>I',zlib.crc32(name+data)&0xffffffff)
png=b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',W,H,8,2,0,0,0))+chunk(b'IDAT',zlib.compress(b''.join(rows),9))+chunk(b'IEND',b'')
with open(TARGET,'wb') as f:f.write(png)
print('Golden field bytes',len(png),'BVH vertices',len(vertices),'ranges',[(min(a),round(mean(a),1),max(a)) for a in (rv,gv,bv)],flush=True)
