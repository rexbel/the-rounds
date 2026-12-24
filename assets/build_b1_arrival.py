"""Original Blue Hour arrival vignettes; meters and +Z front in exported GLB.
Run blender -b -t 4 --python assets/build_b1_arrival.py.
Creates separate editable Blender scenes plus material-batched GLBs. No outside art.
K1: the original directory is reused at a marker in the intro stage; no relief geometry.
"""
import bpy, bmesh, math, random, os
from mathutils import Vector
from math import sin,cos,pi
from collections import defaultdict
ROOT=os.path.dirname(os.path.abspath(__file__))
MODELS=os.path.join(ROOT,'..','public','models')
random.seed(194)
TAU=2*pi
def P(x,y,z):return (x,-z,y)
def rgb(s):
    def l(v):return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
    return tuple(l(int(s[i:i+2],16)/255) for i in (0,2,4))
def mat(n,c,r=.56,m=0,e=0):
    a=bpy.data.materials.new(n);a.use_nodes=True;b=a.node_tree.nodes.get('Principled BSDF')
    co=rgb(c);b.inputs['Base Color'].default_value=(*co,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m
    b.inputs['Emission Color'].default_value=(*co,1);b.inputs['Emission Strength'].default_value=e;a.diffuse_color=(*co,1)
    return a
def reset():
    bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
    for m in list(bpy.data.materials):bpy.data.materials.remove(m,do_unlink=True)
    bpy.context.scene.unit_settings.system='METRIC'
def assign(o,n,m,smooth=False):
    o.name=n;o.data.materials.append(m)
    if smooth:
        for p in o.data.polygons:p.use_smooth=True
    return o
def bevel(o,r,seg=2):
    if r<=0:return
    b=o.modifiers.new('Rounded machined edges','BEVEL');b.width=r;b.segments=seg
    bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier=b.name)
    n=o.modifiers.new('Weighted corner normals','WEIGHTED_NORMAL');n.keep_sharp=True
    bpy.ops.object.modifier_apply(modifier=n.name)
def cube(n,x,y,z,w,h,d,m,r=.0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=P(x,y,z))
    o=bpy.context.object;o.dimensions=(w,d,h)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    assign(o,n,m);bevel(o,r);return o
def cyl(n,x,y,z,r,h,m,segs=48,r2=None,edge=0):
    bpy.ops.mesh.primitive_cone_add(vertices=segs,radius1=r,radius2=r if r2 is None else r2,depth=h,location=P(x,y,z))
    o=assign(bpy.context.object,n,m,True);bevel(o,edge);return o
def uv(n,x,y,z,rx,ry,rz,m,seg=16,rings=8):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=rings,radius=1,location=P(x,y,z))
    o=bpy.context.object;o.scale=(rx,rz,ry);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    return assign(o,n,m,True)
def mesh(n,verts,faces,m,smooth=False):
    d=bpy.data.meshes.new(n);d.from_pydata([P(*v) for v in verts],[],faces);d.update()
    bm=bmesh.new();bm.from_mesh(d);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(d);bm.free()
    o=bpy.data.objects.new(n,d);bpy.context.collection.objects.link(o);assign(o,n,m,smooth)
    return o
def rod(n,a,b,r,m,segs=12,r2=None):
    a,b=Vector(P(*a)),Vector(P(*b));v=b-a
    bpy.ops.mesh.primitive_cone_add(vertices=segs,radius1=r,radius2=r if r2 is None else r2,depth=v.length,location=(a+b)*.5)
    o=bpy.context.object;o.rotation_euler=v.to_track_quat('Z','Y').to_euler();return assign(o,n,m,True)
def ring(n,x,y,z,r,w,h,m,N=128):
    vs=[];fs=[]
    for dy in [-h/2,h/2]:
        for rr in [r-w/2,r+w/2]:
            vs.extend((x+rr*cos(TAU*i/N),y+dy,z+rr*sin(TAU*i/N)) for i in range(N))
    for i in range(N):
        j=(i+1)%N
        fs.extend([(i,j,N+j,N+i),(2*N+i,3*N+i,3*N+j,2*N+j),(i,2*N+i,2*N+j,j),(N+i,N+j,3*N+j,3*N+i)])
    return mesh(n,vs,fs,m)
def label(n,txt,x,y,z,w,h,m):
    d=bpy.data.curves.new(n,'FONT');d.body=txt;d.align_x='CENTER';d.align_y='CENTER';d.size=h;d.resolution_u=3;d.extrude=.0008
    o=bpy.data.objects.new(n,d);bpy.context.collection.objects.link(o);o.location=P(x,y,z);o.rotation_euler=(pi/2,0,0);d.materials.append(m)
    bpy.context.view_layer.update()
    if o.dimensions.x>w:o.scale*=w/o.dimensions.x
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.convert(target='MESH')
    return o
def marker(n,x,y,z,yaw=0):
    o=bpy.data.objects.new(n,None);bpy.context.collection.objects.link(o);o.location=P(x,y,z);o.rotation_euler.z=yaw;return o
def palette():
    return {k:mat(*a) for k,a in {
      'edge':('Bluestone charcoal edge','263b43',.79,0,0),
      'slate':('Bluestone slab blue grey','39535b',.83,0,0),
      'slate2':('Bluestone slate cool','3c555e',.86,0,0),
      'slate3':('Bluestone slate warm','465d63',.80,0,0),
      'slate4':('Bluestone slate dark','384c54',.83,0,0),
      'grout':('Deep slate grout','24363f',.94,0,0),
      'bronze':('Satin antique bronze','a4834b',.4,.68,0),
      'bronzeDark':('Patinated bronze','594b36',.62,.58,0),
      'bronzeLight':('Polished edge brass','d0ad70',.34,.7,0),
      'ring':('B1 loading ring','e5ac57',.39,.35,.42),
      'teal':('Deep teal gloss enamel','173c46',.3,.23,0),
      'tealDark':('Deep blue canvas backing','122b34',.79,0,0),
      'white':('Warm ivory lettering','f5e6bd',.54,.12,.09),
      'pot':('Stoneware planter','758b80',.73,0,0),
      'potDark':('Base stoneware band','506963',.8,0,0),
      'soil':('Rich soil','273a30',.95,0,0),
      'leaf':('Olive foliage','557c51',.8,0,0),
      'leaf2':('Sage foliage','78945e',.74,0,0),
      'leaf3':('Forest foliage','365c45',.81,0,0),
      'stem':('Plant stem green','68866a',.76,0,0),
      'wood':('Warm walnut slats','866043',.76,0,0),
      'wood2':('Dark walnut slats','634832',.8,0,0),
      'iron':('Blackened metal','27343a',.52,.55,0),
      'lamp':('Warm frosted glass','f7c780',.37,.02,1.65),
    }.items()}
# Exact clipped tiled disc with subtle seams; the low bevel highlights edges.
def clipped(poly,x,z,normalX,normalZ,limit):
    out=[]
    for a,b in zip(poly,poly[1:]+poly[:1]):
      fa=(a[0]-x)*normalX+(a[1]-z)*normalZ-limit;fb=(b[0]-x)*normalX+(b[1]-z)*normalZ-limit
      if fa<=0:out.append(a)
      if (fa<=0)!=(fb<=0):
        t=fa/(fa-fb);out.append((a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t))
    return out
def tile(n,poly,material):
    N=len(poly);vs=[(x,y,z) for y in (.054,.080) for x,z in poly]
    f=[tuple(range(N-1,-1,-1)),tuple(range(N,2*N))]
    for i in range(N):j=(i+1)%N;f.append((i,j,N+j,N+i))
    o=mesh(n,vs,f,material);bpy.context.view_layer.objects.active=o;bevel(o,.004,1)
def leaf(n,x,y,z,ang,len_,width,height,curv,m):
    # Curving real 3D tapered leaf, central rib and asymmetric folds.
    vs=[];N=10;dx,dz=cos(ang),sin(ang);sx,sz=-dz,dx
    for i in range(N+1):
      t=i/N;wd=width*(sin(pi*t)**.72)*(.80+.20*sin(pi*t/2))
      r=len_*t
      yy=y+height*sin(t*pi*.52)+curv*sin(t*pi)
      for k in [-1,0,1]:
        bend=abs(k)*wd*.19
        vs.append((x+dx*r+sx*wd*k,yy-bend,z+dz*r+sz*wd*k))
    fs=[]
    for i in range(N):
      for k in [0,1]:a=i*3+k;fs.append((a,a+1,a+4,a+3))
    o=mesh(n,vs,fs,m,True);sol=o.modifiers.new('Leaf thickness','SOLIDIFY');sol.thickness=.002
    bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier=sol.name)
    return o
def planter(x,z,scale,M):
    y=.08;h=.29*scale;r=.22*scale
    cyl('Planter lower foot',x,y+.025*scale,z,r*.75,.05*scale,M['potDark'],48,edge=.006)
    cyl('Tapered ceramic stoneware pot',x,y+h*.5,z,r*.77,h,M['pot'],48,r*1.14,.008)
    ring('Ceramic rolled lip',x,y+h,z,r*1.10,.035*scale,.035*scale,M['potDark'],64)
    cyl('Plant soil recess',x,y+h-.016*scale,z,r*.99,.025*scale,M['soil'],40)
    for i in range(12):
      ang=i*TAU/12+random.uniform(-.2,.2);l=random.uniform(.18,.34)*scale;ht=random.uniform(.20,.39)*scale
      ox=x+cos(ang)*.035*scale;oz=z+sin(ang)*.035*scale
      leaf('Sculpted broad ornamental leaf',ox,y+h-.010,oz,ang,l,random.uniform(.047,.073)*scale,ht,random.uniform(-.07,.10)*scale,M[['leaf','leaf2','leaf3'][i%3]])
    for i in range(4):
      ang=i*TAU/4+.7;leaf('New central shoot',x,y+h-.005,z,ang,.10*scale,.035*scale,.34*scale,.035,M['leaf2'])
def lamp(x,z,M):
    cyl('Lamp foundation',x,.12,z,.17,.08,M['bronzeDark'],32,edge=.012)
    cyl('Lamp stepped base',x,.21,z,.115,.135,M['bronze'],24,.083,.012)
    cyl('Tall bronze lamp',x,.84,z,.040,1.23,M['bronzeDark'],24,.032,.004)
    for y,r in [(1.36,.076),(1.44,.094)]:cyl('Lamp collar',x,y,z,r,.052,M['bronze'],24,edge=.004)
    cyl('Lantern lower hex',x,1.47,z,.105,.065,M['bronzeDark'],6,.145,.006)
    cyl('Warm glazed lantern',x,1.64,z,.143,.29,M['lamp'],6,.116,.005)
    for i in range(6):
      a=i*TAU/6;rod('Hex lantern bronze mullion',(x+.143*cos(a),1.49,z+.143*sin(a)),(x+.12*cos(a),1.80,z+.12*sin(a)),.012,M['bronzeDark'],8)
    cyl('Lantern roof trim',x,1.79,z,.149,.042,M['bronze'],6,edge=.004)
    cyl('Lantern tapered metal crown',x,1.87,z,.15,.13,M['bronzeDark'],6,.025,.005)
    uv('Lamp finial',x,1.96,z,.034,.038,.034,M['bronze'],12,6)
def bench(x,z,M):
    for side in [-1,1]:
      xx=x+side*.45
      cube('Bench shoe foot',xx,.115,z,.24,.07,.52,M['iron'],.021)
      rod('Bench curved iron support',(xx,.14,z+.17),(xx,.44,z+.10),.041,M['iron'],12,.033)
      rod('Bench rear support',(xx,.14,z-.17),(xx,.77,z-.22),.042,M['iron'],12,.032)
      rod('Bench armrest rising',(xx,.43,z+.02),(xx,.61,z+.11),.025,M['iron'])
      rod('Bench armrest',(xx,.61,z+.11),(xx,.62,z-.20),.030,M['iron'])
    for i in range(5):
      zz=z-.18+i*.09
      cube('Rounded walnut seat slat',x,.465,zz,1.12,.051,.077,M['wood'] if i%2==0 else M['wood2'],.010)
    for i in range(4):
      cube('Rounded walnut back rail',x,.61+i*.073,z-.24,1.12,.064,.049,M['wood'] if i%2==0 else M['wood2'],.010)
    for xx in [x-.45,x+.45]:
      for zz in [z-.12,z+.14]:cyl('Seat rivet',xx,.493,zz,.012,.008,M['bronze'],10)
def arrival(M):
    # Floor top is exactly .08. Ground objects are clustered behind/aside the doctor origin.
    cyl('Diorama charcoal lower base',0,-.205,0,2.29,.19,M['edge'],96,edge=.028)
    cyl('Diorama chamfered bluestone outer base',0,-.079,0,2.35,.19,M['slate'],96,edge=.024)
    ring('Base inset antique brass seam',0,-.055,0,2.342,.014,.013,M['bronzeDark'])
    cyl('Diorama interstone grout',0,.040,0,2.31,.026,M['grout'],96)
    # Disc clipped paving pattern, staggered bricks with natural slate color variation.
    for row in range(-6,7):
      zz=row*.405;off=.27 if row%2 else 0
      for col in range(-5,6):
        xx=col*.54+off;w=.528;d=.393
        poly=[(xx-w/2,zz-d/2),(xx+w/2,zz-d/2),(xx+w/2,zz+d/2),(xx-w/2,zz+d/2)]
        for k in range(64):
          a=TAU*k/64;poly=clipped(poly,0,0,cos(a),sin(a),2.31)
          if len(poly)<3:break
        if len(poly)>=3:tile('Individually cut bluestone paving',poly,M[random.choice(['slate','slate','slate2','slate3','slate4'])])
    ring('Outer polished brass trim',0,.074,0,2.305,.042,.012,M['bronzeLight'])
    ring('Brass loading ring recess',0,.081,0,2.16,.058,.004,M['bronzeDark'])
    ring('B1 loading ring',0,.083,0,2.16,.019,.004,M['ring'])
    # Cardinal little brass tick inlays echo hospital wayfinding.
    for i in range(12):
      a=i*TAU/12;r=2.08
      o=cube('Brass engraved rim tick',r*cos(a),.081,r*sin(a),.055,.003,.016,M['bronzeLight'])
      o.rotation_euler.z=-a
    # K1: the physical directory replaces the miniature hospital relief. It
    # is instantiated from the same existing b1-directory.glb at the authored
    # transform, never duplicated in this file. Lamp relocates behind the bench.
    bench(.90,-1.12,M);lamp(.20,-1.85,M)
    planter(-1.28,.90,.91,M);planter(1.38,.56,1.20,M)
    marker('refIntroDoctor',0,.08,0)
    marker('refIntroRing',0,.083,0)
    kx,ky,kz,yaw=-1.35,.08,-.45,.35
    marker('refArrivalDirectory',kx,ky,kz,yaw)
    # Explicit click/DOM anchor at the plane just ahead of the kiosk face.
    # Map face is known from existing original directory: .96 x .80.
    marker('refIntroMapFace',kx+.203*sin(yaw),ky+1.25,kz+.203*cos(yaw),yaw)
def directory(M):
    # Largest conservative footprint 1.20 x .46, height <=1.80; face +Z at .197.
    cube('Directory stone inset base',0,.062,0,1.20,.124,.46,M['edge'],.025)
    cube('Directory raised bronze plinth',0,.135,0,1.12,.055,.42,M['bronzeDark'],.017)
    for side in [-1,1]:
      x=side*.46
      cube('Directory anchor foot',x,.185,0,.18,.075,.31,M['bronze'],.012)
      cube('Directory structural leg',x,.50,0,.107,.68,.16,M['bronzeDark'],.014)
      cube('Directory leg polished front inset',x,.50,.085,.051,.62,.012,M['bronzeLight'],.004)
      for dx in [-.05,.05]:
        cyl('Directory anchor bolt',x+dx,.227,.087,.016,.014,M['iron'],12,edge=.002)
    cube('Directory machined enamel housing',0,1.245,0,1.16,1.10,.34,M['teal'],.040)
    cube('Directory body backplate',0,1.245,-.175,1.08,1.025,.025,M['bronzeDark'],.016)
    cube('Directory rear service hatch',0,1.24,-.193,.83,.64,.019,M['tealDark'],.012)
    for x in [-.36,.36]:
      for y in [.96,1.52]:
        o=cyl('Rear flush head fastener',x,y,-.204,.014,.008,M['bronze'],12);o.rotation_euler.x=pi/2
    for i in range(8):
      cube('Rear cooling slot',0,.855+i*.022,-.205,.45,.009,.008,M['iron'],.003)
    cube('Rear engraved maker plaque',0,1.67,-.193,.58,.13,.016,M['bronzeDark'],.009)
    # side trim and real front raised bezel. Inner blank area unobstructed.
    for side in [-1,1]:
      x=side*.56
      cube('Vertical machined brass border',x,1.245,.163,.062,1.065,.093,M['bronzeLight'],.012)
      cube('Subtle side enamel insert',side*.584,1.22,0,.018,.84,.21,M['tealDark'],.006)
    cube('Directory machined bronze canopy',0,1.774,.006,1.20,.052,.42,M['bronze'],.018)
    cube('Backlit warm directory header plate',0,1.706,.177,1.047,.092,.043,M['tealDark'],.012)
    label('Directory original heading','CAMPUS DIRECTORY',0,1.709,.201,.972,.067,M['white'])
    cube('Directory lower enamel plaque',0,.786,.176,1.045,.090,.048,M['tealDark'],.012)
    label('Directory footer heading','THE ROUNDS  /  AFTER HOURS',0,.784,.204,.94,.040,M['white'])
    # Blank exactly 0.96 × .80 at front z=.197, dynamic UI goes at z=.203.
    cube('Directory map blank face',0,1.25,.185,.96,.80,.024,M['tealDark'])
    for side in [-1,1]:
      cube('Directory inset side lip',side*.503,1.25,.192,.036,.835,.018,M['bronze'],.006)
    cube('Directory inset top lip',0,1.664,.192,1.004,.028,.018,M['bronze'],.006)
    cube('Directory inset bottom lip',0,.836,.192,1.004,.028,.018,M['bronze'],.006)
    # Small unobtrusive amber lights illuminate the physical header, no glass.
    for x in [-.443,.443]:
      cube('Directory warm header indicator',x,1.705,.205,.035,.016,.006,M['lamp'],.002)
    marker('refMapFace',0,1.25,.20)
def preview(name,kind):
    s=bpy.context.scene
    c=bpy.data.cameras.new('Art review camera');cam=bpy.data.objects.new('Art review camera',c);s.collection.objects.link(cam);s.camera=cam
    if kind=='arrival':
      cam.location=P(3,2.8,5.5);target=Vector(P(0,.8,0));c.ortho_scale=5.85
    elif kind=='front':
      cam.location=P(.5,1.6,4);target=Vector(P(0,.91,0));c.ortho_scale=2.22
    else:
      cam.location=P(2.4,1.85,-3.25);target=Vector(P(0,.93,0));c.ortho_scale=2.35
    cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler();c.type='ORTHO'
    if not s.world:s.world=bpy.data.worlds.new('Blue Hour world')
    s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[0].default_value=(*rgb('41596c'),1);s.world.node_tree.nodes['Background'].inputs[1].default_value=.65
    def area(n,p,power,size,col,target):
        d=bpy.data.lights.new(n,'AREA');d.energy=power;d.shape='DISK';d.size=size;d.color=rgb(col)
        o=bpy.data.objects.new(n,d);s.collection.objects.link(o);o.location=P(*p);o.rotation_euler=(Vector(P(*target))-o.location).to_track_quat('-Z','Y').to_euler()
    area('Warm arrival key',(-3,5,4),900,4.5,'f5c999',(0,0,0));area('Cool dusk fill',(4,4,-2),1100,4,'9dc4ef',(0,0,0));area('Soft front fill',(1,2,5),270,3,'d4e2ed',(0,0,0))
    s.render.engine='BLENDER_EEVEE_NEXT';s.render.resolution_x=720;s.render.resolution_y=720;s.render.resolution_percentage=100
    s.render.film_transparent=False;s.view_settings.view_transform='AgX';s.render.filepath='/tmp/'+name+'.png'
    # Saving editable source before batching; review camera/lights stay editable.
    return s
def export(name):
    meshes=[o for o in bpy.context.scene.objects if o.type=='MESH'];empties=[o for o in bpy.context.scene.objects if o.type=='EMPTY']
    groups=defaultdict(list)
    for o in meshes:
      assert len(o.data.materials)==1,(o.name,len(o.data.materials));groups[o.data.materials[0].name].append(o)
    for matName,objs in groups.items():
      bpy.ops.object.select_all(action='DESELECT')
      for o in objs:o.select_set(True)
      bpy.context.view_layer.objects.active=objs[0]
      if len(objs)>1:bpy.ops.object.join()
      bpy.context.object.name=matName
    bpy.ops.object.select_all(action='DESELECT')
    for o in bpy.context.scene.objects:
      if o.type in ('MESH','EMPTY'):o.select_set(True)
    # Triangles and bounds are measured again from the actual GLB by the test.
    count=sum(sum(len(p.vertices)-2 for p in o.data.polygons) for o in bpy.context.scene.objects if o.type=='MESH')
    print(name,'material groups',len(groups),'triangles',count)
    bpy.ops.export_scene.gltf(filepath=os.path.join(MODELS,name+'.glb'),export_format='GLB',use_selection=True,export_yup=True,export_animations=False,export_texcoords=False)
def save_build(kind,author):
    reset();M=palette();author(M)
    name='b1-'+kind;s=preview(name, 'arrival' if kind=='arrival' else 'front')
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT,name+'.blend'))
    # Export first; rendering material-batched result is representative of actual asset.
    export(name)
    if os.getenv('B1_RENDER','0')=='1':bpy.ops.render.render(write_still=True)
    if kind=='directory' and os.getenv('B1_RENDER','0')=='1':
      s.camera.location=P(2.4,1.85,-3.25);s.camera.rotation_euler=(Vector(P(0,.93,0))-s.camera.location).to_track_quat('-Z','Y').to_euler();s.render.filepath='/tmp/b1-directory-rear.png';bpy.ops.render.render(write_still=True)
os.makedirs(MODELS,exist_ok=True)
if os.getenv('B1_ASSET','arrival') in ('both','arrival'):save_build('arrival',arrival)
if os.getenv('B1_ASSET','arrival') in ('both','directory'):save_build('directory',directory)
