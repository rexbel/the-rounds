"""Original vegetation and street furnishings for Blue Hour.
Units metres, +Y up / +Z forward in GLB. Original parametric mesh art, no image cards,
external mesh assets or copyrighted materials. Blender editable source and runtime GLB.
Run with: blender -b -t 4 --python assets/build_landscape_v4.py
"""
import bpy, bmesh, math, random, os, struct, json
from mathutils import Vector
from collections import defaultdict
from math import sin,cos,pi,sqrt
ROOT=os.path.dirname(os.path.abspath(__file__))
MODELS=os.path.join(ROOT,'..','public','models')
rng=random.Random(8427)
def P(v):x,y,z=v;return (x,-z,y)
def V(x,y,z):return Vector((x,y,z))
def vec(v):return Vector(v)
def rand(a,b):return rng.uniform(a,b)
def sample_unit():
    z=rand(-1,1);a=rand(0,2*pi);r=sqrt(max(0,1-z*z));return V(r*cos(a),z,r*sin(a))
def mat(name,hex,rough=.73,metal=0,emission=0,twosided=False):
    def lin(v):return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
    c=tuple(lin(int(hex[i:i+2],16)/255) for i in (0,2,4));m=bpy.data.materials.new(name);m.use_nodes=True
    bs=m.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=(*c,1);bs.inputs['Roughness'].default_value=rough;bs.inputs['Metallic'].default_value=metal
    if emission:bs.inputs['Emission Color'].default_value=(*c,1);bs.inputs['Emission Strength'].default_value=emission
    m.diffuse_color=(*c,1);m.use_backface_culling=not twosided
    return m
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
for m in list(bpy.data.materials):bpy.data.materials.remove(m)
bark=mat('Tree bark · weathered walnut','634C3B',.89)
barkdark=mat('Tree bark · shaded fissures','49392F',.94)
barklight=mat('Tree bark · warm ridge','846448',.89)
green=[mat('Leaf · '+n,c,.83,twosided=True) for n,c in [('Forest','354D36'),('Olive','627748'),('Sage','758B52'),('Lime ochre','AAA25A')]]
red=[mat('Leaf · '+n,c,.83,twosided=True) for n,c in [('Burgundy shadow','593B3B'),('Copper maple','844E43'),('Mahogany','704445'),('Amber maple','B8754A')]]
plantgreen=[mat('Plant leaf · '+n,c,.71,twosided=True) for n,c in [('Shade','2F503B'),('Deep jade','40694A'),('Wax','6F8B53')]]
flower=[mat('Hydrangea petal ivory','F0EBD5',.72,twosided=True),mat('Hydrangea petal cream','DCDAB7',.78,twosided=True),mat('Hydrangea petal pale green','B4BF8D',.77,twosided=True)]
flowercenter=mat('Hydrangea warm centers','B4A36C',.79,twosided=True)
stone=mat('Planter honed blue-grey stone','8A918D',.72)
stonedark=mat('Planter shadow lip','6B7774',.8)
stonespeck=mat('Planter stone aggregate','A5ACA3',.79)
soil=mat('Garden soil','403D32',.93)
wood=[mat('Bench timber '+n,c,.68) for n,c in [('walnut','75563F'),('warm slat','9A7551'),('dark slat','654A38')]]
iron=mat('Bench dark cast iron','2A363B',.46,.45)
brass=mat('Bollard patinated brass','9B8053',.42,.62)
light=mat('Bollard warm light lens','FFE1A1',.35,0,2.4)
stem=mat('Leaf and flower stems','4E6540',.82)
# Batch by material with named editable sections for geometry inspection.
batches=defaultdict(lambda:[[],[]])
zone='Courtyard'
def add(m,verts,faces,subset=None):
    key=(zone,m) if subset is None else (subset,m)
    vs,fs=batches[key];n=len(vs);vs.extend(P(v) for v in verts);fs.extend(tuple(n+i for i in f) for f in faces)
def tube(points,radii,m,N=8,ridged=0):
    points=[vec(p) for p in points];verts=[];faces=[]
    noises=[rand(-ridged,ridged) for i in range(N)]
    for j,p in enumerate(points):
        d=(points[min(len(points)-1,j+1)]-points[max(0,j-1)]).normalized()
        axis=d.cross(V(0,0,1))
        if axis.length<.04:axis=d.cross(V(1,0,0))
        axis.normalize();side=d.cross(axis).normalized()
        for i in range(N):
            a=2*pi*i/N;rr=radii[j]*(1+noises[i]+.03*sin(j*.7+i*3))
            verts.append(p+(axis*cos(a)+side*sin(a))*rr)
    for j in range(len(points)-1):
        for i in range(N):
            a=j*N+i;b=j*N+(i+1)%N;faces.append((a,b,b+N,a+N))
    faces.extend([tuple(reversed(range(N))),tuple((len(points)-1)*N+i for i in range(N))])
    add(m,verts,faces)
def lathe(x,z,rows,m,N=32,caps=False,jitter=0):
    verts=[];faces=[]
    for j,(y,r) in enumerate(rows):
        for i in range(N):
            a=2*pi*i/N;rr=r*(1+jitter*sin(5*a)+jitter*.35*cos(11*a+j*.2));verts.append((x+rr*cos(a),y,z+rr*sin(a)))
    for j in range(len(rows)-1):
        for i in range(N):
            a=j*N+i;b=j*N+(i+1)%N;faces.append((a,b,b+N,a+N))
    if caps:faces.extend([tuple(reversed(range(N))),tuple((len(rows)-1)*N+i for i in range(N))])
    add(m,verts,faces)
def box(cx,cy,cz,w,h,d,m,bev=.015):
    # Chamfered cuboid with rounded corners along Y, smooth bevel shading.
    bevel=min(bev,w/4,d/4,h/3);X=w/2;Z=d/2;verts=[];faces=[]
    for y,inset in [(cy-h/2,bevel),(cy-h/2+bevel,0),(cy+h/2-bevel,0),(cy+h/2,bevel)]:
        x0=X-inset;z0=Z-inset;k=bevel*.6
        for x,z in [(x0-k,z0),(-x0+k,z0),(-x0,z0-k),(-x0,-z0+k),(-x0+k,-z0),(x0-k,-z0),(x0,-z0+k),(x0,z0-k)]:verts.append((cx+x,y,cz+z))
    for j in range(3):
        for i in range(8):
            a=j*8+i;b=j*8+(i+1)%8;faces.append((a,b,b+8,a+8))
    faces.extend([tuple(reversed(range(8))),tuple(24+i for i in range(8))]);add(m,verts,faces)
def foliage_leaf(center,direction,L,W,m,twist=.4,fold=.14):
    f=direction.normalized();hint=V(0,1,0)+sample_unit()*twist
    side=f.cross(hint)
    if side.length<.04:side=f.cross(V(1,0,0))
    side.normalize();normal=side.cross(f).normalized()
    p=vec(center)-f*L*.5;tip=p+f*L
    # folded organic shape with central spine and tapered serration suggestion.
    pts=[p,p+f*L*.28+side*W*.40,p+f*L*.65+side*W*.50,
         tip,p+f*L*.60-side*W*.50,p+f*L*.27-side*W*.38,
         p+f*L*.45+normal*W*fold]
    faces=[(i,(i+1)%6,6) for i in range(6)]
    add(m,pts,faces)
def cluster(center,spread,n,palette,leaflength,style='tree'):
    center=vec(center)
    for i in range(n):
        # Layers of irregular leaves, not spheres: overlapping actual curved mesh leaves.
        d=sample_unit();radius=rand(.2,1.0)**.5
        x,y,z=spread;loc=center+V(d.x*x,d.y*y,d.z*z)*radius
        f=d*.6+sample_unit()*.7+V(0,rand(-.20,.25),0)
        size=rand(leaflength*.72,leaflength*1.35)
        m=rng.choices(palette,[4,5,3,1] if len(palette)==4 else [4,5,3])[0]
        foliage_leaf(loc,f,size,size*rand(.44,.72),m,twist=.9,fold=rand(.08,.23))
def tree(x,z,palette,name,height):
    global zone
    zone=name
    # Actual tapering trunk with branching and bark longitudinal ridges, not stacked cones.
    base=V(x,.10,z);H=height
    dx=rand(-.075,.075);dz=rand(-.07,.07)
    trunk=[base,base+V(dx*.2,.45,dz*.2),base+V(dx,1.12,dz),base+V(dx*1.5,1.9,dz*1.5),
           base+V(dx*1.6,2.65,dz*1.7),base+V(dx*2.1,3.48,dz*2.3),base+V(dx*2.6,4.25,dz*2.1),
           base+V(dx*3.6,H-.25,dz*2.8)]
    rads=[.205,.174,.136,.105,.088,.07,.038,.014]
    tube(trunk,rads,bark,14,.115)
    # Narrow longitudinal bark strips in recesses, drawn as real low-count tubular ridges.
    for k in range(12):
        a=2*pi*k/12+rand(-.11,.11);pts=[]
        for j,p in enumerate(trunk[:-1]):
            rr=rads[j]*.96;aa=a+sin(j*.8+k)*.09
            pts.append(p+V(rr*cos(aa),0,rr*sin(aa)))
        tube(pts,[.009,.007,.006,.005,.004,.003,.002],barkdark if k%3 else barklight,5)
    for i in range(5):
        a=2*pi*i/5;f=V(cos(a),0,sin(a));tube([base+f*.238-V(0,.03,0),base+f*.17+V(0,.13,0),base+f*.075+V(0,.44,0)],[.035,.06,.035],bark,7,.09)
    # Low raised thin stone tree grate within trunk blocker.
    lathe(x,z,[(.025,.242),(.08,.242),(.10,.218),(.10,.202),(.06,.202)],stonedark,20)
    angles=[i*2*pi/9+rand(-.18,.18) for i in range(9)]
    if name.endswith('east'):angles=[a+.37 for a in angles]
    for k,a in enumerate(angles):
        # Lower forks spread out; upper forks narrow creating an irregular rounded crown.
        start=trunk[3+(k%3)];rise=rand(.90,1.50);reach=rand(1.18,1.88)*(1 if k%3!=2 else .75)
        dir=V(cos(a),0,sin(a));side=V(-sin(a),0,cos(a))
        mid=start+dir*reach*.50+V(0,rise*.48,0)+side*rand(-.10,.10)
        end=start+dir*reach+V(0,rise,0)+side*rand(-.12,.12)
        end.y=min(end.y,H-.15)
        tube([start,start+dir*reach*.25+V(0,rise*.17,0),mid,end],[.070,.048,.028,.007],bark,9,.09)
        for fork in range(4):
            f=(fork+1)/4;root=mid.lerp(end,f*.87);ang=a+rand(-1.35,1.35)
            extension=V(cos(ang),rand(.3,.9),sin(ang))*rand(.30,.62)
            newtip=root+extension
            newtip.y=max(2.76,min(H+.03,newtip.y))
            # constrain near-field canopy radius while preserving natural gaps.
            delta=V(newtip.x-x,0,newtip.z-z)
            if delta.length>2.0:
                delta*=2.0/delta.length;newtip.x=x+delta.x;newtip.z=z+delta.z
            tube([root,root+extension*.55,newtip],[.018,.012,.0035],barklight if fork%2 else bark,6)
            spread=(rand(.36,.53),rand(.25,.44),rand(.37,.55))
            cluster(newtip,spread,24,palette,rand(.23,.30))
            if fork%2==0:
                # Lower density bridge follows the twig, ensuring branch relationships.
                cluster(root.lerp(newtip,.52),(.30,.24,.31),8,palette,.23)
        cluster(end,(.4,.32,.42),18,palette,.27)
    # Fill higher canopy with distinct top forks, not an opaque giant ball.
    for i in range(11):
        d=sample_unit();d.y=abs(d.y)*.30
        tip=trunk[-2]+d*rand(.4,.88)+V(0,.25+rand(0,.85),0)
        tip.y=min(H+.12,tip.y)
        tube([trunk[-2],trunk[-2].lerp(tip,.54),tip],[.022,.014,.003],bark,6)
        cluster(tip,(.40,.30,.40),22,palette,.25)

def flower_floret(center,norm,palette,size):
    c=vec(center);n=norm.normalized();u=n.cross(V(0,1,0))
    if u.length<.01:u=n.cross(V(1,0,0))
    u.normalize();v=n.cross(u).normalized();aa=rand(0,pi)
    # Each hydrangea floret has 4 rounded petal blades with a slightly raised vein,
    # and a tiny central seed. Multiple overlapping florets make a textured cluster.
    for i in range(4):
        a=aa+i*pi/2;f=u*cos(a)+v*sin(a);s=n.cross(f)
        L=size*rand(.82,1.13);W=L*.77
        p0=c+f*.005;p1=c+f*L*.56+s*W*.54+n*.004
        p2=c+f*L+n*.007;p3=c+f*L*.56-s*W*.54+n*.004
        add(rng.choices(palette,[5,4,1])[0],[p0,p1,p2,p3],[(0,1,2),(0,2,3)])
    r=size*.18;add(flowercenter,[c+n*.009+u*r,c+n*.014+v*r,c+n*.009-u*r,c+n*.014-v*r],[(0,1,2),(0,2,3)])
def bloom(center,r=.145):
    c=vec(center)
    # Irregular modeled pale core backs the overlapping florets; no flat billboard gaps.
    rings=[];faces=[];N=12
    for j in range(7):
        h=.01+j*pi/6;hh=r*.74*cos(h);rr=r*.77*sin(h)
        for i in range(N):
            a=i*2*pi/N;d=1+.06*sin(i*4+j*3);rings.append(c+V(cos(a)*rr*d,hh,sin(a)*rr*d))
    for j in range(6):
        for i in range(N):
            a=j*N+i;b=j*N+(i+1)%N;faces.append((a,b,b+N,a+N))
    faces.extend([tuple(reversed(range(N))),tuple(6*N+i for i in range(N))]);add(flower[1],rings,faces)
    for k in range(22):
        # Fibonacci petal dome; slightly irregular, softly hemispherical.
        q=(k+.5)/22;y=-.47+1.47*q;a=k*2.39996323
        rad=sqrt(1-y*y);normal=V(cos(a)*rad,y,sin(a)*rad)
        p=c+normal*r*rand(.83,.94)
        flower_floret(p,normal*.75+sample_unit()*.22,flower,rand(.049,.063))
def planter(x,z,exterior=True,number=0):
    global zone
    zone=('Exterior' if exterior else 'Interior')+f' planter {number+1}'
    # Rounded stone bowl, modeled thickness and retaining lip. Width includes lip.
    r=.465 if exterior else .416
    y=.64 if exterior else .56
    lathe(x,z,[(.075,r*.53),(.11,r*.57),(.15,r*.69),(.235,r*.84),(.34,r*.95),(.47,r),(.53,r*.99),(y-.065,r*.96),(y-.036,r*.958),(y-.016,r*.94),(y,r*.935)],stone,36,True,.009)
    lathe(x,z,[(y-.041,r*.96),(y-.014,r*.963),(y+.003,r*.91),(y+.003,r*.85),(y-.030,r*.86),(y-.085,r*.86)],stonedark,36,True)
    lathe(x,z,[(y-.095,r*.85),(y-.065,r*.84)],soil,36,True)
    # Subtle visible scale and mineral grains using a few tiny irregular facets on shell.
    for i in range(24):
        a=rand(0,2*pi);yy=rand(.20,y-.075)
        rr=r*(.69+.31*sin(min(1,(yy-.15)/.24)*pi/2))
        # avoid floating aggregate chips; small, low contrast touches.
        p=V(x+cos(a)*rr,yy,z+sin(a)*rr);t=V(-sin(a),0,cos(a));k=rand(.004,.011)
        add(stonespeck,[p+t*k,p+V(0,k*.8,0),p-t*k,p-V(0,k*.6,0)],[(0,1,2),(0,2,3)])
    base=V(x,y-.04,z)
    count=17 if exterior else 22
    for i in range(count):
        a=i*2.39996323+rand(-.18,.18);f=V(cos(a),0,sin(a))
        tip=base+f*rand(.24,.50)+V(0,rand(.21,.49),0)
        p=base+f*.05
        tube([p,p.lerp(tip,.55)+V(0,.07,0),tip],[.012,.007,.003],stem,6)
        for j in range(4):
            k=(j+1)/5;root=p.lerp(tip,k);leafdir=f+V(rand(-.35,.35),rand(-.1,.42),rand(-.35,.35))
            L=rand(.175,.285) if exterior else rand(.23,.34)
            leafdir=leafdir.normalized();center=root+leafdir*L*.47
            foliage_leaf(center,leafdir,L,L*rand(.55,.78),rng.choice(plantgreen),twist=.45,fold=.18)
    if exterior:
        for j in range(7):
            a=j*2.39996323;d=V(cos(a),0,sin(a))
            offset=rand(.09,.26) if j else 0;yc=rand(.47,.64) if j else .72
            center=base+d*offset+V(0,yc,0)
            tube([base+d*.06,base+d*offset*.53+V(0,yc*.47,0),center],[.016,.011,.005],stem,7)
            for k in range(3):
                s=V(cos(a+k*2.1),.4,sin(a+k*2.1)).normalized();L=rand(.20,.28)
                foliage_leaf(center-V(0,.16+rand(0,.09),0)+s*.1,s,L,L*.58,rng.choice(plantgreen),.4,.19)
            bloom(center,rand(.128,.15))
    else:
        # Tall glossy indoor ornamental leaves, layered upward beyond stone bowl.
        for j in range(9):
            a=j*2.39996323;d=V(cos(a),0,sin(a));tip=base+d*rand(.15,.35)+V(0,rand(.53,.94),0)
            tube([base+d*.01,base+d*.13+V(0,.38,0),tip],[.011,.007,.004],stem,6)
            for k in range(3):
                leafdir=(d+V(rand(-.42,.42),rand(.15,.45),rand(-.42,.42))).normalized()
                L=rand(.27,.38);pos=base.lerp(tip,.50+k*.21)+leafdir*L*.42
                foliage_leaf(pos,leafdir,L,L*.60,rng.choice(plantgreen),twist=.42,fold=.18)

def bench(x,z,index):
    global zone
    zone=f'Court bench {index+1}'
    # Long slats, cast-iron sculptured frame, actual arm-rest curve and hardware.
    for i in range(6):
        zz=z-.247+i*.091;box(x,.465,zz,2.19,.066,.082,wood[i%3],.010)
    for i in range(5):
        yy=.61+i*.093;zz=z+.235+(yy-.61)*.07
        box(x,yy,zz,2.19,.081,.053,wood[(i+1)%3],.008)
    box(x,.368,z,2.12,.064,.074,iron,.008)
    for side in (-1,1):
        X=x+side*.88
        tube([V(X,.092,z-.24),V(X,.28,z-.20),V(X,.43,z-.20),V(X,.44,z+.20),V(X,.14,z+.23),V(X,.092,z+.25)],[.030,.026,.035,.035,.027,.03],iron,10)
        tube([V(X,.40,z+.205),V(X,.61,z+.236),V(X,.85,z+.27),V(X,1.005,z+.282)],[.036,.032,.029,.023],iron,10)
        tube([V(X,.46,z-.20),V(X,.64,z-.22),V(X,.71,z-.175),V(X,.715,z+.08),V(X,.705,z+.239)],[.023,.027,.032,.027,.020],iron,10)
        box(X,.081,z-.235,.23,.064,.14,iron,.012);box(X,.081,z+.23,.23,.064,.14,iron,.012)
        for yy in (.635,.835):
            lathe(X,z+.292,[(yy-.013,.015),(yy+.013,.015)],brass,10,True)
    # Tiny metal fastener caps integrated into wood surface.
    for i in range(6):
        for side in (-1,1):
            X=x+side*.88;zz=z-.247+i*.091;lathe(X,zz,[(.499,.010),(.504,.012),(.505,.006)],brass,8,True)

def bollard(x,z,i):
    global zone
    zone=f'Path luminaire {i+1}'
    # Stone base, slim brass/rubber separator, low warm lens, slightly rounded cap.
    lathe(x,z,[(.073,.19),(.105,.19),(.12,.181),(.18,.165),(.63,.165),(.67,.16)],stone,24,True)
    lathe(x,z,[(.665,.164),(.688,.165)],brass,24,True)
    lathe(x,z,[(.688,.155),(.765,.155)],light,24,True)
    lathe(x,z,[(.765,.163),(.790,.165)],brass,24,True)
    lathe(x,z,[(.79,.166),(.815,.171),(.855,.171),(.879,.165),(.890,.154)],stone,24,True)
tree(-5.7,7.2,green,'Mature courtyard tree west',5.65)
tree(6.4,7.2,red,'Mature courtyard tree east',5.42)
exterior=[(-5.7,5.9),(5.7,5.9),(-10,8),(10,8)]
interior=[(-7.5,-2.6),(7.1,-2.4),(-4,-10),(1.9,-9.8),(-3.3,-16),(3.2,-16.7)]
for i,(x,z) in enumerate(exterior):planter(x,z,True,i)
for i,(x,z) in enumerate(interior):planter(x,z,False,i)
bench(-6.95,4.3,0);bench(7.0,4.3,1)
for i,(x,z) in enumerate(( (x,z) for z in (2.2,6.6,10.8) for x in (-3.8,3.8) )):bollard(x,z,i)
# Keep editable objects grouped by asset zone and material. For runtime, batch all
# by material only to bound draw call count. Normals are recomputed consistently.
def mesh_batch(name,m,vs,fs):
    md=bpy.data.meshes.new(name);md.from_pydata(vs,[],fs);md.update()
    bm=bmesh.new();bm.from_mesh(md);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(md);bm.free()
    o=bpy.data.objects.new(name,md);bpy.context.collection.objects.link(o);o.data.materials.append(m)
    for f in md.polygons:f.use_smooth=True
    return o
for (n,m),(vs,fs) in batches.items():mesh_batch(n+' · '+m.name,m,vs,fs)
scene=bpy.context.scene;scene.unit_settings.system='METRIC'
scene['asset']='Original court vegetation, hydrangea flowers, benches and luminaires'
scene['geometry']='Real triangulated mesh foliage, procedural bark and branching, modeled planters, no texture cards'
scene['runtime_axes']='GLB +Y up, +Z front; metres'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT,'landscape-v4.blend'),compress=True)
merged=defaultdict(list)
for o in list(bpy.context.scene.objects):merged[o.data.materials[0].name].append(o)
for name,items in merged.items():
    if len(items)<2:continue
    bpy.ops.object.select_all(action='DESELECT')
    for obj in items:obj.select_set(True)
    bpy.context.view_layer.objects.active=items[0];bpy.ops.object.join();bpy.context.object.name=name+' Landscape'
bpy.ops.object.select_all(action='DESELECT')
outfile=os.path.join(MODELS,'landscape.glb')
bpy.ops.export_scene.gltf(filepath=outfile,export_format='GLB',export_animations=False,export_materials='EXPORT',export_yup=True)
meshes=[o for o in bpy.context.scene.objects if o.type=='MESH']
verts=sum(len(o.data.vertices) for o in meshes);tri=sum(sum(max(0,len(f.vertices)-2) for f in o.data.polygons) for o in meshes)
p=[o.matrix_world@v.co for o in meshes for v in o.data.vertices];bounds=[(min(v[k] for v in p),max(v[k] for v in p)) for k in range(3)]
print('Landscape GLB bytes=',os.path.getsize(outfile),'draw batches=',len(meshes),'vertices=',verts,'triangles=',tri,'Blender bounds=',bounds)
assert len(meshes)<=30
