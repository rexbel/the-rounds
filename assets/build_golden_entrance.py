"""Original Golden Entrance detail overlay, not base scene or collision replacement.
Metres, source helper P(x,y,z) -> Blender Z-up. Exports portable actual 3D
branch, foliage, clustered blossoms, architectural profile and diffused cove.
Run: blender -b -t 4 --python assets/build_golden_entrance.py
"""
import bpy,bmesh,math,random,os
from mathutils import Vector
from collections import defaultdict
from math import sin,cos,pi,sqrt
ROOT=os.path.dirname(os.path.abspath(__file__));MODELS=os.path.join(ROOT,'..','public','models')
rng=random.Random(976315);rand=rng.uniform;TAU=2*pi
def V(x,y,z):return Vector((x,y,z))
def P(v):x,y,z=v;return (x,-z,y)
def rgb(s):
 def l(v):return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
 return tuple(l(int(s[i:i+2],16)/255) for i in (0,2,4))
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def mat(n,c,r=.8,metal=0.,emission=0.,colors=False,side=True):
 m=bpy.data.materials.new(n);m.use_nodes=True;bs=m.node_tree.nodes.get('Principled BSDF');co=rgb(c);m.diffuse_color=(*co,1);bs.inputs['Base Color'].default_value=(*co,1);bs.inputs['Roughness'].default_value=r;bs.inputs['Metallic'].default_value=metal
 if colors:
  vc=m.node_tree.nodes.new('ShaderNodeVertexColor');vc.layer_name='GoldenColors';m.node_tree.links.new(vc.outputs['Color'],bs.inputs['Base Color'])
 if emission:bs.inputs['Emission Color'].default_value=(*co,1);bs.inputs['Emission Strength'].default_value=emission
 m.use_backface_culling=not side;return m
bark=mat('Golden bough bark','685248',.86,side=False)
canopy=mat('Golden canopy broadleaf','536b39',.83,colors=True)
under=mat('Golden understory leaf','345b42',.65,colors=True)
bloom=mat('Golden hydrangea bloom','e0d5b6',.78,colors=True)
heart=mat('Golden hydrangea pollen','c5b877',.87,colors=True)
bronze=mat('Golden entrance bronze detail','63513d',.48,.48,side=False)
dark=mat('Golden entrance glazing dark gasket','293438',.52,.22,side=False)
cove=mat('Golden entrance warm cove','f4ca8d',.44,.06,2.05,side=False)
stem=mat('Golden natural stem','50683a',.86,side=False)
B=defaultdict(lambda:[[],[],[],[]]);plant_origin=None
def add(m,vs,fs,uv=None,col=None):
 a,b,c,d=B[m];offset=len(a)
 if plant_origin is not None and m in (under,bloom,heart,stem):
  constrained=[]
  for v in vs:
   v=Vector(v);dx=v.x-plant_origin[0];dz=v.z-plant_origin[1];r=sqrt(dx*dx+dz*dz)
   if r>.460:v.x=plant_origin[0]+dx*.460/r;v.z=plant_origin[1]+dz*.460/r
   constrained.append(v)
  vs=constrained
 a.extend(P(v) for v in vs);b.extend(tuple(offset+i for i in f) for f in fs)
 c.extend(uv or [(0.,0.)]*len(vs));d.extend(col or [(1.,1.,1.)]*len(vs))
def sample():
 a=rand(0,TAU);z=rand(-1,1);r=sqrt(max(0,1-z*z));return V(r*cos(a),z,r*sin(a))
def tube(points,radii,m,N=8):
 verts=[];faces=[];uv=[]
 if m==bark:points=[V(p.x,max(4.14,p.y),p.z) for p in points]
 for j,p in enumerate(points):
  axis=(points[min(j+1,len(points)-1)]-points[max(0,j-1)]).normalized()
  side=axis.cross(V(0,0,1))
  if side.length<.06:side=axis.cross(V(1,0,0))
  side.normalize();up=side.cross(axis).normalized()
  for i in range(N):
   a=TAU*i/N;rr=radii[j]*(1+.065*sin(3*a+j*.5))
   verts.append(p+rr*(side*cos(a)+up*sin(a)));uv.append((i/N,j*.54))
 for j in range(len(points)-1):
  for i in range(N):
   a=j*N+i;b=j*N+(i+1)%N;faces.append((a,b,b+N,a+N))
 faces.extend([tuple(reversed(range(N))),tuple((len(points)-1)*N+i for i in range(N))]);add(m,verts,faces,uv)
# Actual curved broadleaf blade, visible from both sides, smooth curved midrib.
# Vertices use a fine tapered outline instead of alpha-quad silhouettes.
greens=['3e512a','455d2d','344b2e','576538','687541','4a6539','36482c','777844']
reds=['49322d','54352d','684333','734834','613932','84583e','523a31']
understory=['274a38','355939','405c34','4d6c40','385337','587347']
def leaf(center,direction,L,W,m,palette,tilt=0.0):
 f=direction.normalized();hint=V(0,1,0)+sample()*.65+V(0,tilt,0)
 side=f.cross(hint)
 if side.length<.06:side=f.cross(V(1,0,0))
 side.normalize();normal=side.cross(f).normalized()
 c=rgb(rng.choice(palette));pts=[];col=[];uv=[];rows=[.0,.16,.36,.58,.79,1.]
 curve=rand(-.25,.30)*L;asym=rand(-.12,.12);edgeCurl=rand(.04,.13)*W
 # tip & base singular endpoints, four curved rows with central midrib
 def point(t,k):
  width=W*.5*(sin(pi*t)**.73)*(1+asym*(2*t-1))*[1.,.90,1.,.93,1.,1.][rows.index(t)]
  bulge=L*.075*sin(pi*t)+curve*t*t
  edge=abs(k)*edgeCurl*sin(pi*t)*(-1 if k<0 else 1)
  return center+f*(L*(t-.48))+side*(k*width)+normal*(bulge-abs(k)*W*.085*sin(pi*t)+edge)
 for i,t in enumerate(rows):
  for k in ([0.] if i in (0,len(rows)-1) else [-1.,0.,1.]):
   pts.append(point(t,k));uv.append(((k+1)/2,t))
   # midrib lighter, edges/weathered tip muted; actual material remains physically lit
   mult=(1.11 if k==0 else .91)*(1-.08*t)*rand(.94,1.07)
   col.append(tuple(min(.95,z*mult) for z in c))
 fs=[(0,1,2),(0,2,3)]
 for j in range(3):
  a=1+j*3;fs.extend([(a,a+3,a+4,a+1),(a+1,a+4,a+5,a+2)])
 fs.extend([(10,13,11),(11,13,12)])
 if m==canopy:
  dy=max(0,4.055-min(p.y for p in pts));pts=[p+V(0,dy,0) for p in pts]
 add(m,pts,fs,uv,col)
def cluster(center,R,n,palette=greens,Lrange=(.19,.34),m=canopy):
 for j in range(n):
  d=sample();f=(d*.40+sample()*.80+V(0,rand(-.32,.22),0)).normalized()
  rr=rand(.2,1)**.5;loc=center+V(d.x*R[0],d.y*R[1],d.z*R[2])*rr
  L=rand(*Lrange)
  # stay above the walk/camera envelope. No foliage at human height in overhead.
  if m==canopy:loc.y=max(4.05,loc.y)
  leaf(loc,f,L,L*rand(.55,.80),m,palette)
# Main new branch connections to upper existing trunks. Near camera leaves
# frame overhead without advancing any solid geometry into walk/camera space.
paths=[
 [V(-5.72,3.82,7.20),V(-4.95,4.38,8.02),V(-4.0,4.68,8.81),V(-2.80,4.69,9.18),V(-1.35,4.56,9.32)],
 [V(-5.66,4.25,7.24),V(-4.95,4.65,8.92),V(-4.0,4.88,10.08),V(-2.85,4.75,10.32)],
 [V(-5.78,4.12,7.18),V(-5.40,4.52,8.61),V(-5.25,4.50,9.83),V(-4.60,4.40,11.02)],
 [V(-5.70,4.31,7.18),V(-4.60,4.95,7.85),V(-3.35,4.96,8.24),V(-2.05,4.84,8.62)],
 [V(6.40,4.06,7.20),V(5.78,4.53,8.08),V(5.03,4.62,9.02),V(4.24,4.51,9.56)],
 [V(6.42,4.34,7.20),V(7.03,4.88,8.28),V(7.16,4.75,9.68),V(6.66,4.56,10.41)]
]
for idx,path in enumerate(paths):
 palette=greens if idx<4 else reds
 tube(path,[.067*(1-j/(len(path)+.15))+.005 for j in range(len(path))],bark,10)
 for k in range(2,len(path)):
  start=path[k-1].lerp(path[k],.62)
  for j in range(2):
   inward=V(rand(-.55,.55),rand(-.07,.36),rand(-.46,.52))
   tip=start+inward+V(rand(-.22,.22),0,rand(-.22,.22))
   tip.y=max(4.12,tip.y)
   tube([start,start.lerp(tip,.55)+V(0,.07,0),tip],[.016,.010,.003],bark,6)
   cluster(tip,(.34,.24,.43),15 if idx<4 else 12,palette,(.18,.33))
  cluster(path[k],(.45,.26,.43),19 if idx<4 else 16,palette,(.22,.37))
# Additional foreground sprays attached along west principal crown.
for c in [V(-3.80,4.44,9.48),V(-2.45,4.36,9.50),V(-4.22,4.43,10.12),V(-5.15,4.34,10.1),V(-2.75,4.40,8.68)]:
 cluster(c,(.48,.27,.49),27,greens,(.22,.36))
# Original detailed hydrangea florets formed from overlapping shallow petals.
def floret(c,normal,sz):
 n=normal.normalized();side=n.cross(V(0,1,0))
 if side.length<.03:side=n.cross(V(1,0,0))
 side.normalize();up=n.cross(side).normalized()
 a=rand(0,TAU);petalcol=rgb(rng.choice(['c4c4a3','dcd5b8','e6ddc4','f0e5ca','ddd3ae','bfc6a5']))
 for k in range(4):
  aa=a+k*pi/2;f=side*cos(aa)+up*sin(aa);s=n.cross(f);r=sz*rand(.92,1.10)
  # A tiny broad rounded sepal with curved concave tip, not a flat quad.
  pts=[c+f*r*.10,c+f*r*.44+s*r*.41+n*r*.13,c+f*r*.90+s*r*.24+n*r*.22,c+f*r*1.09+n*r*.17,c+f*r*.90-s*r*.24+n*r*.22,c+f*r*.44-s*r*.41+n*r*.13,c+f*r*.58+n*r*.24]
  faces=[(i,(i+1)%6,6) for i in range(6)]
  cols=[tuple(x*(.82 if i==0 else .97 if i==6 else 1.) for x in petalcol) for i in range(7)]
  add(bloom,pts,faces,col=cols)
 # pollen start as a subtle 5-point dome
 r=sz*.19;vs=[c+n*r]
 for i in range(5):
  aa=i*TAU/5;vs.append(c+(side*cos(aa)+up*sin(aa))*r)
 add(heart,vs,[(0,1+i,1+(i+1)%5) for i in range(5)],col=[rgb('d0bc7a')]*6)
def flowerhead(c,r,count=15):
 for j in range(count):
  y=.13+.87*(j+.5)/count;a=j*2.39996323
  rr=sqrt(max(0,1-y*y));d=V(cos(a)*rr,y,sin(a)*rr)
  floret(c+d*r,d,rand(.029,.044))
for i,(x,z) in enumerate([(-5.7,5.9),(5.7,5.9),(-10,8),(10,8)]):
 plant_origin=(x,z);base=V(x,.66,z)
 # Fill existing planter footprint, decorative flexible leaves not collision.
 for j in range(33):
  a=j*2.39996323+rand(-.3,.3);d=V(cos(a),rand(.15,.82),sin(a)).normalized();c=base+V(cos(a)*rand(.10,.32),rand(.18,.53),sin(a)*rand(.10,.32))
  leaf(c,d,rand(.22,.37),rand(.13,.22),under,understory,.3)
 for j in range(5):
  a=j*2.39996323;rr=0 if j==0 else rand(.15,.24);h=rand(.48,.67) if j else .72
  c=base+V(cos(a)*rr,h,sin(a)*rr)
  tube([base,base.lerp(c,.52),c],[.007,.0048,.0029],stem,6)
  flowerhead(c,rand(.11,.15),15)
plant_origin=None
# Bronze mounted edge casings and cove accents on EXISTING architecture.
# Decorative profiles hug existing fixed frames; no moving door interactions changed.
def box(m,x,y,z,w,h,d):
 v=[V(x+sx*w/2,y+sy*h/2,z+sz*d/2) for sx,sy,sz in [(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)]]
 add(m,v,[(0,3,2,1),(4,5,6,7),(0,1,5,4),(2,3,7,6),(0,4,7,3),(1,2,6,5)])
for x in [-4.98,-3.83,-2.68,2.68,3.83,4.98]:
 # existing mullions and transoms are behind new narrow shadow/bronze gasket profiles
 box(dark,x,2.44,.146,.068,4.82,.032)
 box(bronze,x,2.44,.170,.025,4.82,.017)
for side in [-1,1]:
 # recessed linear strip just inside side clerestory, beneath existing top beam.
 box(dark,side*3.84,4.815,-.082,2.24,.061,.055)
 box(cove,side*3.84,4.788,-.105,2.19,.021,.024)
 # slender lower clerestory decorative warm return, stays internal
 box(bronze,side*3.84,3.516,-.082,2.19,.044,.05)
# curved soffit cove physically mounted below existing canopy edge, low-emission narrow band.
pts=[V(-4.2+8.4*i/36,4.958,.68+2.63*sqrt(max(.04,1-((-4.2+8.4*i/36)/5.05)**2))) for i in range(37)]
tube(pts,[.023]*len(pts),bronze,8)
tube([p+V(0,-.018,-.004) for p in pts],[.009]*len(pts),cove,7)
# Original leaf texture-free vertex color / geometry detail only, no photo or background.
# Export as a compact handful of batches, glTF preserves actual vertex color.
def create_mesh(m,vs,fs,uv,cols):
 d=bpy.data.meshes.new(m.name);d.from_pydata(vs,[],fs);d.update()
 bm=bmesh.new();bm.from_mesh(d)
 # closed tubes and floral curved sheets need consistent normals; two-sided foliage preserved.
 bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(d);bm.free()
 o=bpy.data.objects.new(m.name,d);bpy.context.collection.objects.link(o);d.materials.append(m)
 for poly in d.polygons:poly.use_smooth=m in (canopy,under,bloom,heart,stem,bark)
 if m in (canopy,under,bloom,heart):
  attr=d.color_attributes.new(name='GoldenColors',type='FLOAT_COLOR',domain='POINT')
  for i,c in enumerate(cols):attr.data[i].color=(*c,1)
  d.color_attributes.active_color=attr
 return o
for m,(vs,fs,uv,cols) in B.items():create_mesh(m,vs,fs,uv,cols)
scene=bpy.context.scene;scene.unit_settings.system='METRIC';scene['asset']='Golden entrance original broadleaf/flower & mounted detail overlay, non-collision decor'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT,'golden-entrance-details.blend'),compress=True)
os.makedirs(MODELS,exist_ok=True)
bpy.ops.export_scene.gltf(filepath=os.path.join(MODELS,'golden-entrance-details.glb'),export_format='GLB',export_yup=True,export_animations=False,export_texcoords=False)
counts=[(o.name,len(o.data.vertices),sum(len(p.vertices)-2 for p in o.data.polygons)) for o in scene.objects if o.type=='MESH']
print('GOLDEN counts',counts,'total',sum(c[2] for c in counts),'bytes',os.stat(os.path.join(MODELS,'golden-entrance-details.glb')).st_size)
