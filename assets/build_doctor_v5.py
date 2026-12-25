"""Original clinician V5 motion foundation for The Rounds. Metre units, Y-up +Z front at glTF export.

No downloaded assets. Parametric tailored garment panels, continuous sculpted limbs,
weighted joint loops, stylized face, individual curls and original wearable details.
The runtime consumes the skinned, material-batched GLB; editable Blender source
retains the original named parts. Run headless with Blender:
blender -b -t 4 --python assets/build_doctor_v3.py
"""
import bpy, bmesh, math, random, os, struct, json
from mathutils import Vector
from collections import defaultdict
from math import sin, cos, pi
random.seed(51)
ROOT=os.path.dirname(os.path.abspath(__file__))
MODELS=os.path.join(ROOT,'..','public','models')
def P(x,y,z):return (x,-z,y)
def clamp(v,a=0,b=1):return max(a,min(b,v))
def smooth(a,b,v):
    v=clamp((v-a)/(b-a))
    return v*v*(3-2*v)
def mix(a,b,t):return a+(b-a)*t
def rgb(h):
    def lin(v):return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
    return tuple(lin(int(h[i:i+2],16)/255) for i in (0,2,4))
def mkmat(name,h,rough=.7,metal=0):
    m=bpy.data.materials.new(name);m.use_nodes=True;c=rgb(h)
    bs=m.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=(*c,1)
    bs.inputs['Roughness'].default_value=rough;bs.inputs['Metallic'].default_value=metal
    m.diffuse_color=(*c,1);return m
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
for m in list(bpy.data.materials):bpy.data.materials.remove(m)
skin=mkmat('Skin warm chestnut','976347',.55)
skinshade=mkmat('Skin warm shadow','754735',.72)
lips=mkmat('Lips','865044',.68)
hair=mkmat('Hair','211B19',.77)
curl=mkmat('Hair curl highlights','2D2421',.82)
coat=mkmat('White lab cotton','E4E5E2',.82)
seam=mkmat('Coat seams','C9CECA',.83)
lining=mkmat('Coat lining','DBDFDB',.82)
scrub=mkmat('Forest scrubs','206C67',.79)
pants=mkmat('Dark teal trousers','225C60',.84)
shoe=mkmat('Leather shoes','2C2825',.43)
sole=mkmat('Shoe sole','252423',.84)
badge=mkmat('Badge teal','24636A',.53)
gold=mkmat('Badge brass','BCA373',.36,.7)
black=mkmat('Eyes','251D1A',.53)
sclera=mkmat('Eye whites','D9D1BB',.57)
steel=mkmat('Brushed instrument steel','98ACAC',.29,.8)
# Embedded original procedural twill normal texture. The UV rings repeat at a
# real fabric scale; artwork is generated from a weave height function, not stock imagery.
size=64;normal_pixels=[]
for yy in range(size):
    for xx in range(size):
        u=xx/size*2*pi;v=yy/size*2*pi
        dx=.090*cos(7*u+1.3*sin(5*v))+.034*cos(10*u+10*v)
        dy=.072*cos(7*v+1.1*sin(5*u))+.028*cos(10*u+10*v)
        n=math.sqrt(1+dx*dx+dy*dy);normal_pixels.extend((.5+dx/(2*n),.5+dy/(2*n),.5+.5/n,1.))
weave=bpy.data.images.new('Original woven cotton micro-normal',width=size,height=size,alpha=True)
weave.colorspace_settings.name='Non-Color';weave.pixels.foreach_set(normal_pixels);weave.update();weave.pack()
textile={coat,seam,lining,scrub,pants}
for m in textile:
    tree=m.node_tree;tex=tree.nodes.new('ShaderNodeTexImage');tex.image=weave;tex.extension='REPEAT';tex.interpolation='Linear';tex.label='Original fabric micro weave'
    normal=tree.nodes.new('ShaderNodeNormalMap');normal.inputs['Strength'].default_value=.42
    tree.links.new(tex.outputs['Color'],normal.inputs['Color']);tree.links.new(normal.outputs['Normal'],tree.nodes.get('Principled BSDF').inputs['Normal'])
# Skeletal contract: all named bones preserved, anatomy-length rest transforms.
arm=bpy.data.armatures.new('Clinician skeleton V5')
rig=bpy.data.objects.new('DoctorRig',arm);bpy.context.collection.objects.link(rig)
bpy.context.view_layer.objects.active=rig;rig.select_set(True);bpy.ops.object.mode_set(mode='EDIT')
def bone(name,head,tail,parent=None):
    b=arm.edit_bones.new(name);b.head=P(*head);b.tail=P(*tail);b.roll=0
    if parent:b.parent=arm.edit_bones[parent]
bone('Root',(0,.92,0),(0,1.09,0))
bone('Spine',(0,1.09,0),(0,1.71,0),'Root')
bone('Head',(0,1.71,0),(0,2.09,0),'Spine')
for suff,s in [('L',-1),('R',1)]:
    bone('Hip_'+suff,(s*.126,1.055,-.005),(s*.13,.59,0),'Root')
    bone('Knee_'+suff,(s*.13,.59,0),(s*.138,.135,0),'Hip_'+suff)
    bone('Foot_'+suff,(s*.138,.135,0),(s*.138,.071,.118),'Knee_'+suff)
    bone('UpperArm_'+suff,(s*.245,1.645,-.004),(s*.316,1.325,-.014),'Spine')
    bone('Forearm_'+suff,(s*.316,1.325,-.014),(s*.332,1.038,.005),'UpperArm_'+suff)
bpy.ops.object.mode_set(mode='OBJECT')
rig.show_in_front=True
def weights(*pairs):
    return {n:w for n,w in pairs if w>1e-5}
def ww_spine(x,y,z):
    q=smooth(.97,1.15,y);return weights(('Root',1-q),('Spine',q))
def ww_coat(x,y,z):
    q=smooth(1.07,1.21,y)
    # The split lower panels follow a small amount of each thigh's displacement.
    swing=.96*(1-smooth(.96,1.17,y));t=smooth(-.085,.085,x)
    return weights(('Spine',q),('Root',(1-q)*(1-swing)),('Hip_L',(1-q)*swing*(1-t)),('Hip_R',(1-q)*swing*t))
def ww_coat_panel(side):
    def f(x,y,z):
        ws=ww_coat(x,y,z);bias=1-smooth(.84,1.035,y)
        key='Hip_R' if side>0 else 'Hip_L';other='Hip_L' if side>0 else 'Hip_R'
        shifted=ws.get(other,0)*bias
        ws[other]=ws.get(other,0)-shifted;ws[key]=ws.get(key,0)+shifted
        return {k:v for k,v in ws.items() if v>1e-5}
    return f
def ww_leg(s):
    suff='L' if s<0 else 'R'
    def f(x,y,z):
        t=smooth(.515,.665,y); pelvis=smooth(.97,1.11,y)*.7
        cuff=.22*(1-smooth(.135,.205,y));return weights(('Knee_'+suff,(1-t)*(1-cuff)),('Foot_'+suff,(1-t)*cuff),('Hip_'+suff,t*(1-pelvis)),('Root',t*pelvis))
    return f
def ww_arm(s):
    suff='L' if s<0 else 'R'
    def f(x,y,z):
        t=smooth(1.252,1.389,y); shoulder=smooth(1.565,1.68,y)*.5
        return weights(('Forearm_'+suff,1-t),('UpperArm_'+suff,t*(1-shoulder)),('Spine',t*shoulder))
    return f

parts=[]
def mesh(name,verts,faces,mat,wgt,flat=False):
    # A compact adult head circumference, preserving the neck overlap and existing Head bone.
    if wgt=='Head':verts=[(x*.91,1.84+(y-1.84)*.92,-.02+(z+.02)*.91) for x,y,z in verts]
    data=bpy.data.meshes.new(name);data.from_pydata([P(*v) for v in verts],[],faces);data.update()
    # Orient face normals consistently for all parametric surfaces.
    bm=bmesh.new();bm.from_mesh(data);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(data);bm.free()
    # Cylinder-aware UV projection in physical scene coordinates, per-face seam unwrap.
    if mat in textile:
        uv=data.uv_layers.new(name='TextileUV')
        cx=(min(x for x,y,z in verts)+max(x for x,y,z in verts))/2
        cz=(min(z for x,y,z in verts)+max(z for x,y,z in verts))/2
        r=.5*(max(x for x,y,z in verts)-min(x for x,y,z in verts))
        scale=max(3,2*pi*r*22)
        for poly in data.polygons:
            angles=[math.atan2(verts[data.loops[k].vertex_index][0]-cx,verts[data.loops[k].vertex_index][2]-cz)/(2*pi) for k in poly.loop_indices]
            if max(angles)-min(angles)>.5:angles=[a+1 if a<0 else a for a in angles]
            for k,a in zip(poly.loop_indices,angles):
                _,y,_=verts[data.loops[k].vertex_index];uv.data[k].uv=(a*scale,y*22)
    o=bpy.data.objects.new(name,data);bpy.context.collection.objects.link(o);o.data.materials.append(mat)
    for f in o.data.polygons:f.use_smooth=not flat
    groups={}
    for i,pt in enumerate(verts):
        ws=wgt(*pt) if callable(wgt) else {wgt:1.}
        total=sum(ws.values())
        assert total>0,(name,pt,ws)
        for key,val in ws.items():
            if not key in groups:groups[key]=o.vertex_groups.new(name=key)
            groups[key].add([i],val/total,'REPLACE')
    mod=o.modifiers.new('Clinician skin weights','ARMATURE');mod.object=rig;o.parent=rig
    parts.append(o);return o
def ell(name,c,r,mat,wgt,seg=16,rings=12,shape=None):
    verts=[];faces=[]
    verts.append((c[0],c[1]-r[1],c[2]))
    for j in range(1,rings):
        lat=-pi/2+j*pi/rings
        for i in range(seg):
            a=i*2*pi/seg
            x=c[0]+r[0]*cos(lat)*sin(a);y=c[1]+r[1]*sin(lat);z=c[2]+r[2]*cos(lat)*cos(a)
            if shape:x,y,z=shape(x,y,z,a,lat)
            verts.append((x,y,z))
    top=len(verts);verts.append((c[0],c[1]+r[1],c[2]))
    for i in range(seg):
        k=(i+1)%seg;faces.append((0,1+k,1+i))
        for j in range(rings-2):
            a=1+j*seg+i;b=1+j*seg+k;faces.append((a,b,b+seg,a+seg))
        faces.append((top,1+(rings-2)*seg+i,1+(rings-2)*seg+k))
    return mesh(name,verts,faces,mat,wgt)
def densify(rows,step=.035):
    out=[]
    for j in range(len(rows)-1):
        a,b=rows[j],rows[j+1];prev=rows[max(0,j-1)];nxt=rows[min(len(rows)-1,j+2)];n=max(1,math.ceil((b[0]-a[0])/step))
        for k in range(n):
            t=k/n;vals=[mix(a[0],b[0],t)]
            for i in range(1,len(a)):
                # Smooth cubic within section; tangent limited to prevent negative radii/overshoot.
                u=a[i];v=b[i];m0=(v-prev[i])*.5;m1=(nxt[i]-u)*.5
                q=(2*t**3-3*t**2+1)*u+(t**3-2*t**2+t)*m0+(-2*t**3+3*t**2)*v+(t**3-t**2)*m1
                vals.append(max(min(u,v)-.008,min(max(u,v)+.008,q)))
            out.append(tuple(vals))
    return out+[tuple(rows[-1])]
def loft(name,rings,mat,wgt,N=24,fn=None,caps=True,detail=False):
    # Rows (height, center X, center Z, x radius, z radius).
    if detail:rings=densify(rings,.028)
    verts=[];faces=[]
    for j,(y,cx,cz,rx,rz) in enumerate(rings):
        for i in range(N):
            a=2*pi*i/N;x=cx+rx*sin(a);z=cz+rz*cos(a)
            if fn:x,yy,z=fn(x,y,z,a,j)
            else:yy=y
            verts.append((x,yy,z))
    for j in range(len(rings)-1):
        for i in range(N):
            a=j*N+i;b=j*N+(i+1)%N;faces.append((a,b,b+N,a+N))
    if caps:faces+=[tuple(range(N-1,-1,-1)),tuple((len(rings)-1)*N+i for i in range(N))]
    return mesh(name,verts,faces,mat,wgt)
def tube(name,points,r,mat,wgt,N=8,caps=True):
    verts=[];faces=[]
    for j,p in enumerate(points):
        p=Vector(p);d=Vector(points[min(j+1,len(points)-1)])-Vector(points[max(0,j-1)])
        d.normalize()
        cross=d.cross(Vector((1,0,0)))
        if cross.length<.001:cross=d.cross(Vector((0,1,0)))
        cross.normalize();other=d.cross(cross).normalized()
        rr=r[j] if isinstance(r,(tuple,list)) else r
        for i in range(N):
            a=2*pi*i/N;v=p+rr*(cos(a)*cross+sin(a)*other);verts.append(tuple(v))
    for j in range(len(points)-1):
        for i in range(N):
            a=j*N+i;b=j*N+(i+1)%N;faces.append((a,b,b+N,a+N))
    if caps:faces+=[tuple(range(N-1,-1,-1)),tuple((len(points)-1)*N+i for i in range(N))]
    return mesh(name,verts,faces,mat,wgt)
def ribbon(name,path,width,mat,wgt):
    # Sewn narrow band on a plane approximately facing +Z/-Z.
    verts=[];faces=[]
    for j,(x,y,z) in enumerate(path):
        a=Vector(path[max(0,j-1)]);b=Vector(path[min(len(path)-1,j+1)])
        d=b-a;d=Vector((-d.y,d.x,0));d.normalize()
        v=Vector((x,y,z));verts.extend([tuple(v-d*width/2),tuple(v+d*width/2)])
        if j:faces.append((2*j-2,2*j-1,2*j+1,2*j))
    return mesh(name,verts,faces,mat,wgt)
def roundedbox(name,c,w,h,d,mat,wgt,bevel=.01):
    x,y,z=c; rx=w/2;ry=h/2;rz=d/2
    # Small props using bevel-style rounded rectangle loft.
    R=min(bevel,rx*.8,ry*.8)
    verts=[];faces=[]
    for zz in (z-rz,z+rz):
        for sx,sy,start in [(1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)]:
            for aa in range(start,start+91,30):
                a=math.radians(aa);verts.append((x+sx*(rx-R)+R*cos(a),y+sy*(ry-R)+R*sin(a),zz))
    N=len(verts)//2
    for i in range(N):faces.append((i,(i+1)%N,(i+1)%N+N,i+N))
    faces+=[tuple(range(N-1,-1,-1)),tuple(range(N,N*2))]
    return mesh(name,verts,faces,mat,wgt,True)
# Scrub torso tapers from shoulders to waist, pelvis anatomically connected below coat.
loft('Scrub undershirt',[(1.02,0,0,.16,.11),(1.10,0,.0,.184,.122),(1.19,0,0,.175,.124),
    (1.34,0,.005,.183,.134),(1.48,0,.006,.217,.139),(1.58,0,.003,.238,.126),
    (1.64,0,0,.238,.108),(1.70,0,0,.139,.084),(1.724,0,0,.08,.073)],scrub,ww_spine,N=32)
loft('Scrub waist and pelvis',[(.94,0,0,.169,.115),(1.01,0,-.004,.188,.127),(1.085,0,0,.18,.125),(1.12,0,0,.169,.116)],pants,'Root')
# Coat V4. Two thick fabric panels, actual open lower back vent, longer mid-thigh
# drape, shoulder compression, waist gathering and more natural anisotropic folds.
coat_rows=densify([(.715,.267,.199,.007,.15),(.737,.271,.200,.007,.14),
    (.79,.275,.204,.006,.135),(.88,.273,.201,.003,.13),(.955,.261,.191,.0,.12),
    (1.045,.250,.180,0,.105),(1.12,.209,.149,0,.075),(1.22,.192,.141,.003,.065),
    (1.35,.208,.152,.003,.075),(1.48,.231,.153,.005,.16),(1.56,.244,.146,.003,.30),
    (1.64,.244,.130,.0,.43),(1.685,.187,.112,.0,.62),(1.724,.108,.085,0,.72),
    (1.747,.085,.077,0,.76)],.032)
def gauss(x,c,w):return math.exp(-((x-c)/w)**2)
def coat_radial(y,theta):
    back=max(0,-cos(theta));front=max(0,cos(theta));side=abs(sin(theta))
    lower=1-smooth(.82,1.24,y);waist=gauss(y,1.11,.15);shoulder=gauss(y,1.52,.18)
    # Deep, broad cloth folds are sculpted in geometry, not printed stripes.
    vertical=lower*(.008*cos(7*theta+.37*sin(10*y))+.0045*sin(11*theta+2*y))
    gather=waist*(.0075*sin(43*y+3.5*theta+.4*sin(theta*3))+.003*sin(77*y+2*theta))*back
    shoulderpleat=shoulder*(.006*cos(8*theta+4.5*y)+.005*sin(42*y+2.5*theta))*back
    sidetension=.006*sin(36*y+4*theta)*gauss(y,1.37,.20)*side**4
    collar=.005*gauss(y,1.69,.032)*back
    return vertical+gather+shoulderpleat+sidetension+collar
def coat_coord(j,u,inside=False,panel=None):
    y,rx,rz,cz,gap=coat_rows[j]
    # The back vent is physical separation. Narrow at the waist, ~5 cm at hem.
    vent=.13*(1-smooth(.72,.955,y))
    if panel==1:theta=mix(gap,pi-vent,u)
    elif panel==-1:theta=mix(pi+vent,2*pi-gap,u)
    else:theta=gap+(2*pi-2*gap)*u
    fold=coat_radial(y,theta);scale=.978 if inside else 1
    x=(rx+fold)*sin(theta)*scale;z=cz+(rz+fold)*cos(theta)*scale
    yy=y + (1-smooth(.735,.86,y))*(.013*sin(4*theta)+.014*cos(2*theta)-.008*sin(7*theta))
    return x,yy,z
S=28;R=len(coat_rows)
# Weld the upper center-back panel edges in source topology. The lower vent
# stays truly open and each lower fabric flap follows its corresponding thigh.
verts=[];faces=[];idx_map={};joined={}
for panel in (1,-1):
    for inside in (False,True):
        for j,row in enumerate(coat_rows):
            for i in range(S+1):
                same_seam=(row[0]>=.955 and ((panel==1 and i==S) or (panel==-1 and i==0)))
                key=(inside,j)
                if same_seam and key in joined:
                    idx_map[(panel,inside,j,i)]=joined[key];continue
                index=len(verts);verts.append(coat_coord(j,i/S,inside,panel));idx_map[(panel,inside,j,i)]=index
                if same_seam:joined[key]=index
    def index(inside,j,i):return idx_map[(panel,inside,j,i)]
    for inside in (False,True):
        for j in range(R-1):
            for i in range(S):
                poly=(index(inside,j,i),index(inside,j,i+1),index(inside,j+1,i+1),index(inside,j+1,i))
                faces.append(poly if not inside else poly[::-1])
    for j in (0,R-1):
        for i in range(S):
            faces.append((index(False,j,i),index(False,j,i+1),index(True,j,i+1),index(True,j,i)))
    for i in (0,S):
        rear=(panel==1 and i==S) or (panel==-1 and i==0)
        for j in range(R-1):
            if rear and coat_rows[j][0]>=.955:continue
            faces.append((index(False,j,i),index(False,j+1,i),index(True,j+1,i),index(True,j,i)))
def joined_panel_weight(x,y,z):return ww_coat_panel(1 if x>=0 else -1)(x,y,z)
mesh('Tailored long welded coat and split vent',verts,faces,coat,joined_panel_weight)
for panel in (1,-1):
    # Hem and front facing topstitch close to actual folded surface.
    hem=[coat_coord(1,i/24,False,panel) for i in range(25)]
    hem=[(x*1.008,y,z*1.008) for x,y,z in hem];tube('Turned hem stitch',hem,.0015,seam,ww_coat_panel(panel),5)
    path=[]
    for j,row in enumerate(coat_rows[:-1]):
        x,y,z=coat_coord(j,0 if panel>0 else 1,False,panel);path.append((x,y,z+.0015))
    tube('Front coat facing seam',path,.0018,seam,ww_coat_panel(panel),6)
# Utility to anchor visible tailored surface details with actual cloth displacement.
def jacket_z(x,y,front=True,offset=.004):
    for j in range(R-1):
        y0,rx0,rz0,cz0,_=coat_rows[j];y1,rx1,rz1,cz1,_=coat_rows[j+1]
        if y0<=y<=y1:
            t=clamp((y-y0)/(y1-y0));rx=mix(rx0,rx1,t);rz=mix(rz0,rz1,t);cz=mix(cz0,cz1,t);break
    else:rx,rz,cz=coat_rows[0][1:4]
    theta=math.asin(clamp(x/rx,-.99,.99))
    if not front:theta=pi-theta
    fold=coat_radial(y,theta)
    z=(rz+fold)*math.sqrt(max(.01,1-(x/(rx+fold))**2))+offset
    return cz+(z if front else -z)
# Real center-back seam extends to the open vent. Rear belt sits around gathered waist.
back=[(0,y,jacket_z(0,y,False,.0014)) for y,*rest in coat_rows if .95<y<1.69]
tube('Back coat seam',back,.0011,seam,ww_coat,6)
ribbon('Rear waist tailoring belt',[(x,1.10+.004*cos(x*18),jacket_z(x,1.10+.004*cos(x*18),False,.007)) for x in [-.175,-.14,-.10,-.055,0,.055,.10,.14,.175]],.043,lining,ww_coat)
for s in (-1,1):
    ell('Waist belt sewn button',(s*.127,1.101,jacket_z(s*.127,1.101,False,.010)),(.009,.009,.004),seam,ww_coat,10,6)
# Rolled rear collar band rises off shirt fabric, follows neck curvature.
collar=[(.0,1.732,-.089),(-.035,1.733,-.087),(-.072,1.73,-.067),(-.09,1.728,-.039),(-.088,1.72,0)]
tube('Rolled coat collar left',collar,.012,lining,'Spine',10)
tube('Rolled coat collar right',[(-x,y,z) for x,y,z in collar],.012,lining,'Spine',10)
for s in (-1,1):
    # dimensional, not flat collar and notched lapels based on body ring.
    v=[(s*.076,1.739,.064),(s*.136,1.70,.101),(s*.176,1.645,.124),
       (s*.141,1.590,.139),(s*.161,1.559,.149),(s*.122,1.49,.158),
       (s*.051,1.355,.158),(s*.075,1.502,.159),(s*.068,1.59,.152)]
    thick=.009;n=len(v);vs=v+[(x,y,z-thick) for x,y,z in v];fs=[tuple(range(n)),tuple(range(n,2*n))]
    fs.extend((i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n))
    mesh('Notched coat lapel',vs,fs,lining,'Spine',True)
    tube('Lapel stitched edge',[v[0],v[1],v[2],v[3],v[4],v[5],v[6]],.0024,seam,'Spine',6)
    # Pocket is gently convex, lies against outer curved coat.
    # Sample a curved surface patch rather than a flat board that can enter the shell.
    pocket=[];pf=[]
    for j in range(7):
        y=mix(.944,1.087,j/6)
        for i in range(7):
            x=s*mix(.085,.180,i/6);pocket.append((x,y,jacket_z(x,y,True,.014)))
            if j and i:
                a=j*7+i;pf.append((a-8,a-7,a,a-1))
    mesh('Patch pocket shaped fabric',pocket,pf,lining,ww_coat)
    tube('Patch pocket upper welt',pocket[42:49],.0035,seam,ww_coat,6)
    tube('Patch pocket stitch',[pocket[j*7] for j in reversed(range(7))]+pocket[1:7]+[pocket[j*7+6] for j in range(1,7)],.0018,seam,ww_coat,6)
    # Subtle back waist darts
    tube('Waist rear dart',[(s*x,y,jacket_z(s*x,y,False,.002)) for x,y in [(.105,1.32),(.107,1.21),(.115,1.12),(.115,1.04)]],.002,seam,ww_coat,6)
for y in (1.13,1.255,1.37):
    ell('Coat shell button',(.035,y,jacket_z(.035,y,True,.004)),(.009,.009,.004),seam,'Spine',10,6)
# Shaped sleeves: articulated single skin per arm and continuous joint loops.
for suff,s in [('L',-1),('R',1)]:
    armw=ww_arm(s)
    def sleeve_shape(x,y,z,a,j):
        # Elbow compression and bunched forearm fabric; shift fold phase around arm.
        el=gauss(y,1.31,.15);cuff=gauss(y,1.09,.075);shoulder=gauss(y,1.55,.095)
        wrinkles=.0051*el*sin(48*y+2.7*a+.7*sin(3*a)+s*.58)+.004*cuff*cos(59*y+2.0*a)+.0032*shoulder*sin(50*y+4*a)+.0018*sin(5*a+14*y)
        return x+wrinkles*sin(a),y+.0015*sin(4*a+7*y),z+wrinkles*cos(a)
    loft('Tailored long sleeve '+suff,[
        (1.033,s*.332,.003,.044,.051),(1.045,s*.332,.004,.047,.054),
        (1.082,s*.333,.002,.052,.062),(1.13,s*.332,0,.054,.066),
        (1.19,s*.329,-.007,.059,.073),(1.25,s*.324,-.012,.063,.074),
        (1.29,s*.320,-.013,.063,.076),(1.325,s*.316,-.014,.065,.075),
        (1.365,s*.304,-.011,.067,.081),(1.43,s*.291,-.006,.072,.085),
        (1.49,s*.276,-.003,.081,.092),(1.55,s*.258,0,.085,.100),
        (1.60,s*.248,0,.083,.103),(1.635,s*.237,0,.078,.090),
        (1.663,s*.217,0,.057,.069)],coat,armw,N=26,fn=sleeve_shape,detail=True)
    loft('Double cuff seam '+suff,[(1.037,s*.332,.004,.045,.053),(1.049,s*.332,.004,.049,.055),(1.06,s*.332,.004,.050,.056)],lining,'Forearm_'+suff,N=24)
    # Natural sized hands: palm follows sleeve center, thumb rests nearer the torso.
    loft('Hand palm '+suff,[(.912,s*.332,.005,.026,.029),(.935,s*.332,.003,.033,.035),
        (.961,s*.333,.003,.033,.036),(.994,s*.332,.004,.030,.034),
        (1.032,s*.332,.004,.025,.028),(1.05,s*.332,.004,.026,.029)],skin,'Forearm_'+suff,N=18)
    ell('Hand thumb '+suff,(s*.304,.969,.027),(.015,.031,.016),skin,'Forearm_'+suff,12,8)
    for k in range(4):
        xx=s*.332+(k-1.5)*.010;yy=.914+.006*abs(k-1.4)
        ell('Fingertip',(xx,yy,.008),(.008,.018,.022),skin,'Forearm_'+suff,10,6)
    # Shoulder and cuff are visible from the rear; subtle sewn seam follows garment.
# Legs: two connected meshes, subtly asymmetric straight tapered trousers with knee creases.
for suff,s in [('L',-1),('R',1)]:
    legw=ww_leg(s)
    def legshape(x,y,z,a,j):
        knee=gauss(y,.57,.11);ankle=gauss(y,.19,.083);thigh=gauss(y,.82,.14)
        f=.0028*sin(5*a+16*y)+.003*cos(7*a+2.2*y)
        # Natural gathered fabric at ankle, knee and back knee. Long stitched crease.
        f+=.0064*knee*sin(47*y+2.1*a+s*.4)+.0047*ankle*sin(65*y+2.7*a)+.003*thigh*sin(32*y+1.8*a)
        f+=.0045*(max(0,cos(a))**16+max(0,-cos(a))**16)*(1-.5*abs(.57-y))
        return x+f*sin(a),y+.002*sin(3*a+11*y),z+f*cos(a)
    loft('Continuous scrub trouser leg '+suff,[
      (.135,s*.14,-.005,.073,.080),(.15,s*.14,-.005,.076,.082),(.18,s*.14,-.004,.079,.089),
      (.245,s*.137,-.007,.079,.084),(.32,s*.135,-.012,.082,.085),(.39,s*.135,-.017,.087,.094),
      (.465,s*.133,-.011,.09,.096),(.526,s*.132,-.006,.088,.095),
      (.59,s*.130,0,.092,.099),(.655,s*.129,.0,.103,.104),(.72,s*.127,-.005,.11,.112),
      (.79,s*.125,-.005,.113,.115),(.88,s*.123,-.006,.115,.12),(1.00,s*.121,-.006,.117,.12),
      (1.07,s*.118,-.005,.111,.115)],pants,legw,N=26,fn=legshape,detail=True)
    tube('Trouser sideseam',[(s*.216,.18,-.005),(s*.212,.35,-.01),(s*.220,.59,0),(s*.237,.78,-.006),(s*.234,1.005,-.006)],.0015,scrub,legw,5)
    # Shaped leather shoes (toe ahead, raised heel counter) and thin sole.
    def foot_shape(x,y,z,a,j):
        return x+s*.029*max(0,z),y,z+max(0,z)*.04
    loft('Leather clinic shoe '+suff,[
      (.033,s*.14,.05,.082,.157),(.047,s*.14,.05,.085,.160),
      (.066,s*.14,.052,.086,.161),(.088,s*.14,.049,.084,.157),(.106,s*.14,.042,.077,.139),
      (.125,s*.14,.020,.071,.108),(.147,s*.14,-.006,.066,.08),(.164,s*.14,-.01,.062,.068)],
      shoe,'Foot_'+suff,N=28,fn=foot_shape)
    loft('Leather sole '+suff,[(.009,s*.14,.052,.081,.158),(.019,s*.14,.052,.090,.166),(.039,s*.14,.052,.088,.164)],sole,'Foot_'+suff,N=28,fn=foot_shape)
    # Leather heel panel and narrow welt seam.
    loft('Heel counter welt '+suff,[(.043,s*.14,.05,.087,.163),(.046,s*.14,.05,.088,.163),(.050,s*.14,.05,.086,.162)],sole,'Foot_'+suff,N=28,fn=foot_shape)
    for zz in (.02,.045,.07,.095):
        tube('Shoe lace',[(s*.14-.030,.128-(zz-.02)*.28,zz),(s*.14,.133-(zz-.02)*.28,zz+.006),(s*.14+.03,.128-(zz-.02)*.28,zz)],.0035,sole,'Foot_'+suff,5)
# Collar neck, anatomically tapered sculpted head profile.
loft('Neck',[(1.67,0,-.004,.073,.071),(1.716,0,-.002,.066,.064),
  (1.765,0,.001,.066,.063),(1.814,0,0,.079,.073),(1.833,0,0,.085,.077)],skin,
  lambda x,y,z:weights(('Spine',1-smooth(1.68,1.79,y)),('Head',smooth(1.68,1.79,y))),N=28)
def faceshape(x,y,z,a,j):
    # Cheek plane, temple and brow shape. Angle 0 is the centre face.
    front=max(0,cos(a))
    if front:
        # Temple and eye socket subtly lower the surface.
        z-=.007*math.exp(-((y-1.933)/.027)**2)*math.exp(-((abs(x)-.053)/.027)**2)
        z+=.007*math.exp(-((y-1.892)/.034)**2)*math.exp(-((abs(x)-.071)/.043)**2)
        z+=.0025*front**8
    return x,y,z
loft('Sculpted face and cranium',[
    (1.775,0,.018,.048,.047),(1.782,0,.016,.068,.066),
    (1.80,0,.009,.085,.078),(1.826,0,.001,.101,.093),
    (1.852,0,-.002,.113,.104),(1.882,0,-.003,.122,.117),
    (1.91,0,-.005,.124,.12),(1.937,0,-.007,.122,.118),
    (1.965,0,-.012,.12,.113),(1.992,0,-.018,.118,.105),
    (2.018,0,-.023,.112,.099),(2.040,0,-.027,.098,.085),
    (2.064,0,-.026,.064,.059),(2.081,0,-.027,.025,.025),(2.084,0,-.027,.006,.006)
],skin,'Head',N=40,fn=faceshape)
# Soft nasal bridge, tip, alar contours and nostril.
loft('Nose bridge and tip',[(1.852,0,.106,.026,.012),(1.863,0,.121,.028,.021),(1.875,0,.132,.024,.030),
  (1.886,0,.129,.019,.031),(1.905,0,.113,.016,.026),(1.925,0,.105,.011,.017),(1.942,0,.097,.007,.009)],skin,'Head',N=24)
for s in (-1,1):
    ell('Nostril wing',(s*.022,1.862,.124),(.014,.012,.015),skin,'Head',12,8)
    ell('Nostril crease',(s*.019,1.851,.133),(.006,.003,.004),skinshade,'Head',10,6)
    # Eyelids and narrow eyes, avoiding cartoon round eyeballs.
    ell('Eye sclera',(s*.049,1.918,.098),(.030,.0105,.017),sclera,'Head',18,8)
    ell('Iris and pupil',(s*.048,1.919,.115),(.0105,.011,.0075),black,'Head',14,8)
    tube('Upper lid',[(s*.019,1.920,.106),(s*.036,1.93,.114),(s*.052,1.932,.114),(s*.068,1.925,.110),(s*.078,1.919,.098)],.0037,skinshade,'Head',6)
    tube('Lower lid',[(s*.020,1.918,.106),(s*.039,1.908,.113),(s*.055,1.907,.114),(s*.073,1.915,.106)],.0032,skin,'Head',6)
    tube('Natural eyebrow',[(s*.020,1.951,.106),(s*.035,1.952,.109),(s*.054,1.954,.108),(s*.072,1.951,.100),(s*.086,1.947,.088)],[.004,.006,.005,.004,.0023],hair,'Head',7)
    ell('Outer ear',(s*.123,1.900,-.008),(.023,.046,.024),skin,'Head',18,10)
    ell('Ear concha',(s*.134,1.898,.006),(.011,.029,.008),skinshade,'Head',14,10)
    tube('Ear rim',[(s*.13,1.872,.016),(s*.141,1.886,.015),(s*.142,1.910,.012),(s*.135,1.932,.006)],.0052,skin,'Head',8)
# Lip line muted, shape in volumes rather than one smile strip.
ell('Lower lip',(0,1.822,.094),(.029,.0065,.010),lips,'Head',20,8)
ell('Upper lip',(0,1.836,.099),(.029,.0045,.010),lips,'Head',20,8)
tube('Mouth seam',[(-.031,1.832,.102),(-.016,1.831,.108),(0,1.829,.112),(.016,1.831,.108),(.031,1.832,.102)],.0018,skinshade,'Head',6)
# Hair cap conforms to head with neat temple fade and natural afro curls; short enough
# to maintain the previous camera-tests height. Individual curl shapes are irregular.
def hairshape(x,y,z,a,j):
    # fade lower edge rises considerably at forehead compared to nape.
    front=max(0,cos(a))
    if j<3:y+=.065*front**2*(1-j/3)
    return x,y,z
loft('Short hair undercut',[(1.953,0,-.025,.113,.104),(1.98,0,-.026,.126,.112),
 (2.005,0,-.028,.126,.11),(2.035,0,-.031,.114,.098),(2.067,0,-.032,.092,.083),
 (2.094,0,-.031,.062,.056),(2.109,0,-.03,.018,.02)],hair,'Head',N=32,fn=hairshape)
# short coils on dome; fibonacci hemisphere scatters even sizes without looking like beads
for i in range(176):
    t=(i+.5)/176;phi=i*2.39996323
    sy=.10+.90*t
    r=math.sqrt(max(0,1-sy*sy));x=.116*r*cos(phi);z=-.026+.104*r*sin(phi);y=1.997+.107*sy
    if z>.055 and y<2.018:continue
    rad=random.uniform(.008,.013);mat=hair if i%6 else curl
    ell('Sculpted tightly coiled curl',(x,y,z),
      (rad*random.uniform(.94,1.22),rad*random.uniform(.72,1.02),rad*random.uniform(.94,1.18)),mat,'Head',8,6)
# subtle V neck edge, embroidered ID badge and stethoscope actually draping both shoulders.
tube('Scrub V-neck edging',[(-.063,1.717,.075),(-.056,1.665,.099),(0,1.62,.136),(.056,1.665,.099),(.063,1.717,.075)],.005,badge,'Spine',8)
# Real dark flexible tube loops around neck and descends over front/shoulder, readable at back.
steth=[(-.079,1.53,.154),(-.109,1.613,.146),(-.12,1.675,.09),(-.106,1.727,.015),(-.077,1.749,-.054),
(-.035,1.751,-.086),(0,1.747,-.090),(.039,1.751,-.087),(.082,1.75,-.059),
(.117,1.706,.022),(.137,1.657,.096),(.13,1.561,.148),(.111,1.483,.169),(.109,1.442,.17)]
tube('Stethoscope rubber tube',steth,.009,black,'Spine',10)
tube('Stethoscope bifurcation left',[steth[0],(-.079,1.49,.167),(-.065,1.481,.171),(-.04,1.506,.172),(-.041,1.558,.170)],.0052,steel,'Spine',8)
tube('Stethoscope bifurcation right',[steth[0],(-.083,1.488,.165),(-.091,1.481,.170),(-.108,1.51,.171),(-.107,1.552,.167)],.0052,steel,'Spine',8)
ell('Stethoscope earpiece left',(-.041,1.56,.17),(.009,.013,.009),black,'Spine',12,8)
ell('Stethoscope earpiece right',(-.107,1.553,.167),(.009,.013,.009),black,'Spine',12,8)
ell('Stethoscope diaphragm rim',(.109,1.42,.169),(.032,.032,.010),steel,'Spine',20,10)
ell('Stethoscope diaphragm',(.109,1.42,.179),(.025,.025,.0065),black,'Spine',20,8)
# Chest badge (photo represented by original tiny geometry only, no actual private info)
roundedbox('Hospital ID cream badge',(.17,1.46,.142),.065,.091,.006,lining,'Spine',.006)
roundedbox('ID teal header',(.17,1.494,.146),.061,.017,.004,badge,'Spine',.002)
roundedbox('ID photo field',(.154,1.461,.148),.022,.028,.004,badge,'Spine',.002)
ell('ID generic portrait head',(.154,1.466,.151),(.007,.007,.003),skin,'Spine',10,6)
ell('ID generic portrait jacket',(.154,1.453,.151),(.01,.008,.003),coat,'Spine',10,6)
for yy,ww in [(1.464,.019),(1.455,.016),(1.44,.045),(1.432,.031)]:
    roundedbox('ID graphic data stripe',(.177 if yy>1.445 else .17,yy,.149),ww,.003,.002,badge,'Spine',.001)
roundedbox('Brass ID clip',(.17,1.517,.146),.018,.025,.01,gold,'Spine',.003)
# The third-person rear shoulder shows the concept's dark tubing and clipped ID.
# This is an original fictional generic staff card, not personal badge content.
rearpath=[(.01,1.752,-.092),(.053,1.751,-.101),(.092,1.73,-.110),
          (.127,1.69,-.131),(.146,1.63,-.151),(.150,1.57,-.152),
          (.148,1.515,jacket_z(.148,1.515,False,.014))]
tube('Asymmetric rear stethoscope drape',[(-x,y,z) for x,y,z in rearpath],.0079,black,'Spine',10)
bz=jacket_z(-.145,1.48,False,.014)
ell('Rear stethoscope retaining clasp',(-.15,1.519,bz),(.014,.014,.008),steel,'Spine',14,7)
roundedbox('Rear clipped staff card cream',(-.145,1.46,bz-.010),.060,.079,.009,lining,'Spine',.006)
roundedbox('Rear card teal header',(-.145,1.486,bz-.015),.055,.013,.003,badge,'Spine',.002)
roundedbox('Rear generic photo field',(-.130,1.459,bz-.016),.021,.024,.003,badge,'Spine',.002)
for y,w in [(1.461,.018),(1.450,.017),(1.434,.043)]:
    roundedbox('Rear card abstract line',(-.152 if w<.03 else -.145,y,bz-.017),w,.003,.002,badge,'Spine',.001)
roundedbox('Rear lanyard clip',(-.145,1.506,bz-.006),.015,.019,.008,gold,'Spine',.002)
# Small brandless engraved coat seam tab on back.
roundedbox('Coat back neck label',(0,1.70,-.108),.058,.023,.004,seam,'Spine',.002)

# Save unbatched editable original; export runtime material groups of the same armature.
bpy.context.scene.unit_settings.system='METRIC'
bpy.ops.object.select_all(action='DESELECT');rig.select_set(True);bpy.context.view_layer.objects.active=rig
bpy.context.scene['asset']='Original clinician V5, phase A independent foot bones and weighted cuffs'
bpy.context.scene['runtime_axes']='GLB +Y up, +Z front, origin at ground'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT,'doctor-v5.blend'),compress=True)
bymat=defaultdict(list)
for o in parts:bymat[o.data.materials[0].name].append(o)
for material,items in bymat.items():
    if len(items)<2:continue
    bpy.ops.object.select_all(action='DESELECT')
    for obj in items:obj.select_set(True)
    bpy.context.view_layer.objects.active=items[0];bpy.ops.object.join();bpy.context.object.name=material+' skinned'
bpy.ops.object.select_all(action='DESELECT')
bpy.ops.export_scene.gltf(filepath=os.path.join(MODELS,'doctor.glb'),export_format='GLB',
                         export_animations=False,export_materials='EXPORT',export_yup=True)
print('EXPORTED doctor.glb',os.path.getsize(os.path.join(MODELS,'doctor.glb')), 'bytes')
# Verify parent asset contract and actual blended deformation in Blender (not just naming).
found={b.name for b in rig.data.bones}
expected={'Root','Spine','Head',*[kind+'_'+side for kind in ['Hip','Knee','Foot','UpperArm','Forearm'] for side in ['L','R']]}
assert expected<=found, (expected-found)
meshes=[o for o in bpy.context.scene.objects if o.type=='MESH']
assert len(meshes)==len(bymat)
assert all(o.parent==rig for o in meshes)
count=sum(len(o.data.vertices) for o in meshes)
tri=sum(sum(max(0,len(p.vertices)-2) for p in o.data.polygons) for o in meshes)
multi=sum(sum(len(v.groups)>1 for v in o.data.vertices) for o in meshes)
# Convert Blender source to glTF xyz to confirm limits.
points=[o.matrix_world@v.co for o in meshes for v in o.data.vertices]
bounds=[(min(v[k] for v in points),max(v[k] for v in points)) for k in range(3)]
assert bounds[2][0]>=-.01 and bounds[2][1]<=2.16,bounds
assert bounds[0][1]-bounds[0][0]<=.98,bounds
assert multi>1000,multi
assert all(any(g.name=='Foot_L' for g in o.vertex_groups) and any(g.name=='Foot_R' for g in o.vertex_groups) for o in meshes if o.data.materials[0].name in ('Leather shoes','Shoe sole'))
assert all(all(o.vertex_groups[g.group].name.startswith('Foot_') for g in v.groups if g.weight>1e-5) for o in meshes if o.data.materials[0].name in ('Leather shoes','Shoe sole') for v in o.data.vertices)
assert all(abs(sum(g.weight for g in v.groups)-1)<2e-5 for o in meshes for v in o.data.vertices)
# Pose test evaluates actual skinned joint deformation. At least 1k vertices move.
deps=bpy.context.evaluated_depsgraph_get()
def positions():
    points=[]
    for o in meshes:
        evaluated=o.evaluated_get(deps);points.extend([(o.matrix_world@v.co).copy() for v in evaluated.data.vertices])
    return points
rest=positions()
for name,a in [('Hip_L',.48),('Knee_L',.35),('Hip_R',-.48),('Knee_R',.55),('Foot_L',-.14),('Foot_R',.22),('UpperArm_L',-.32),('UpperArm_R',.32),('Forearm_L',.24),('Forearm_R',.12)]:
    p=rig.pose.bones[name];p.rotation_mode='XYZ';p.rotation_euler.x=a
bpy.context.view_layer.update();animated=positions();changed=sum((a-b).length>.002 for a,b in zip(rest,animated))
assert changed>1000,changed
print('VALIDATION: meshes=%d verts=%d triangles=%d multiweighted=%d moved_in_pose=%d bounds_blender=%s' %
      (len(meshes),count,tri,multi,changed,bounds))
for p in rig.pose.bones:p.rotation_euler=(0,0,0)
