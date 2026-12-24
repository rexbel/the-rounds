"""Original spatial irradiance field for wet stone. Run with Blender 4.3+.

Geometry-aware direct and sky visibility, computed on a world-space ground
plane from the exported hospital and landscape. Store three *linear data*
channels: warm practical irradiance, ambient sky accessibility, cool ambient
irradiance. The small texture is an illumination field, not a photograph.
"""
import bpy, os, math, random, struct, zlib
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from statistics import mean
ROOT=os.path.dirname(os.path.abspath(__file__))
MODELS=os.path.join(ROOT,'..','public','models')
TARGET=os.path.join(ROOT,'..','public','environment','court-irradiance.png')
W,H=512,288
XMIN,XMAX=-14.,14.
ZMIN,ZMAX=0.,15.5
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
for name in ('hospital','landscape'):
    bpy.ops.import_scene.gltf(filepath=os.path.join(MODELS,name+'.glb'))
bpy.context.view_layer.update()
vertices=[];faces=[]
for o in bpy.context.scene.objects:
    if o.type!='MESH':continue
    name=o.data.materials[0].name if o.data.materials else ''
    # Cutout foliage is approximate, so thin leaves are excluded as solid
    # blockers. Branches, stone/wood/metal, walls, furniture and vehicles remain.
    if any(k.lower() in name.lower() for k in ('glass','glow','window','ceiling light','leaf card','plant leaf','hydrangea','wayfinding','lens','light lens','asphalt','bluestone','tile joints','line marking','fall leaves')):
        continue
    offset=len(vertices);mx=o.matrix_world
    vertices.extend(mx@v.co for v in o.data.vertices)
    faces.extend(tuple(offset+i for i in f.vertices) for f in o.data.polygons)
tree=BVHTree.FromPolygons(vertices,faces,all_triangles=False,epsilon=.0001)
def P(x,y,z):return Vector((x,-z,y))
def blocked(p,source):
    d=source-p;dist=d.length
    hit,*_=tree.ray_cast(p,d/dist,max(.001,dist-.055))
    return hit is not None
# Finite radius sources follow the real world-authored canopy, bollard and
# street fixture positions, reducing razor-edge shadows.
lights=[]
for x,z in [(-3.65,2.05),(-2.4,2.65),(-.85,2.9),(.85,2.9),(2.4,2.65),(3.65,2.05)]:
    lights.append((P(x,4.78,z),5.4,.16))
for x in [-3.8,3.8]:
    for z in [2.2,6.6,10.8]:lights.append((P(x,.90,z),.92,.09))
for x in [-6,6]:lights.append((P(x,3.9,10.4),3.0,.14))
# Area of warm transmitted lobby illumination.
for x in [-3.8,-1.7,1.7,3.8]:lights.append((P(x,2.15,.36),7.6,.35))
skydirs=[Vector((.40,.18,.90)),Vector((-.37,.36,.86)),Vector((.20,-.53,.83)),Vector((-.62,-.49,.62)),Vector((.83,.25,.48)),Vector((-.87,.12,.46)),Vector((.10,.92,.38)),Vector((.07,-.96,.26))]
for d in skydirs:d.normalize()
rows=[];rv=[];gv=[];bv=[]
for row in range(H):
    z=ZMIN+(row+.5)/H*(ZMAX-ZMIN);data=bytearray()
    for col in range(W):
        x=XMIN+(col+.5)/W*(XMAX-XMIN);p=P(x,.105,z)
        warm=0.
        for source,power,radius in lights:
            diff=source-p;dist2=diff.length_squared
            if dist2>142.:continue
            cos=max(.16,diff.z/math.sqrt(dist2))
            # Four deterministic area samples. Real architectural silhouettes
            # occlude direct light; faint ambient bounce survives behind them.
            if dist2>54.:
                visibility=0 if blocked(p,source) else 1
            else:
                samples=[source+Vector((radius*dx,radius*dy,0)) for dx,dy in [(-.7,-.7),(.7,-.7),(-.7,.7),(.7,.7)]]
                visibility=sum(not blocked(p,s) for s in samples)/4.
            warm+=power*cos/(dist2+.58)*(.12+.88*visibility)
        occ=0.;sky=0.
        for d in skydirs:
            hit,normal,idx,dist=tree.ray_cast(p,d,8.)
            if dist is None:sky+=1.
            else:occ+=math.exp(-dist/1.3);sky+=min(1.,dist/8.)
        accessibility=max(.32,1.-occ/len(skydirs)*.85)
        sky/=len(skydirs)
        r=1-math.exp(-warm*.75);g=accessibility;b=sky
        r8,g8,b8=[int(max(0,min(1,v))*255+.5) for v in (r,g,b)]
        data.extend([r8,g8,b8]);rv.append(r8);gv.append(g8);bv.append(b8)
    rows.append(b'\0'+bytes(data))
    if row%48==0:print('Court irradiance',row,'/',H,flush=True)
def chunk(name,data):
    return struct.pack('>I',len(data))+name+data+struct.pack('>I',zlib.crc32(name+data)&0xffffffff)
png=b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',W,H,8,2,0,0,0))+chunk(b'IDAT',zlib.compress(b''.join(rows),9))+chunk(b'IEND',b'')
with open(TARGET,'wb') as f:f.write(png)
print('Irradiance map:',len(png),'bytes, BVH',len(vertices),'verts; ranges:', [(min(a),round(mean(a),1),max(a)) for a in (rv,gv,bv)],flush=True)
