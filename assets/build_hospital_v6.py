import bpy, math, random, os
from mathutils import Vector, Matrix
from collections import defaultdict
random.seed(47)
ROOT=os.path.dirname(os.path.abspath(__file__))
MODELS=os.path.join(ROOT,'..','public','models')
def reset():
    bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
    for m in list(bpy.data.materials): bpy.data.materials.remove(m)
def rgb(hex):
    h=hex.lstrip('#'); return tuple(int(h[i:i+2],16)/255 for i in (0,2,4))
def lin(v): return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
def mat(name,hex,rough=.65,metal=0,emit=0,alpha=1):
    m=bpy.data.materials.new(name);m.use_nodes=True;c=tuple(lin(v) for v in rgb(hex))
    bs=m.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=(*c,alpha);bs.inputs['Roughness'].default_value=rough;bs.inputs['Metallic'].default_value=metal
    if emit:bs.inputs['Emission Color'].default_value=(*c,1);bs.inputs['Emission Strength'].default_value=emit
    bs.inputs['Alpha'].default_value=alpha;m.diffuse_color=(*c,alpha)
    return m
def P(x,y,z):return (x,-z,y)
batch=defaultdict(lambda:[[],[]])
def block(name,x,y,z,w,h,d,m):
    vs,fs=batch[m];n=len(vs)
    for a,b,c in [(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)]:
        vs.append(P(x+a*w/2,y+b*h/2,z+c*d/2))
    # original coordinate winding; axis conversion remains right handed
    for f in [(0,3,2,1),(4,5,6,7),(0,1,5,4),(3,7,6,2),(0,4,7,3),(1,2,6,5)]:fs.append(tuple(n+i for i in f))
def flush():
    for m,(vs,fs) in list(batch.items()):
        mesh=bpy.data.meshes.new(m.name+' Mesh');mesh.from_pydata(vs,[],fs);mesh.update()
        o=bpy.data.objects.new(m.name+' Architectural Batch',mesh);bpy.context.collection.objects.link(o);o.data.materials.append(m)
    batch.clear()
def cube(name,x,y,z,w,h,d,m,bevel=.05):
    bpy.ops.mesh.primitive_cube_add(size=1,location=P(x,y,z));o=bpy.context.object;o.name=name;o.scale=(w,d,h);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(m)
    if bevel:
        mod=o.modifiers.new('Soft edges','BEVEL');mod.width=min(bevel,w/3,h/3,d/3);mod.segments=3
        bpy.ops.object.modifier_apply(modifier=mod.name)
    for f in o.data.polygons:f.use_smooth=True
    mod=o.modifiers.new('Balanced normals','WEIGHTED_NORMAL')
    return o
def ball(name,x,y,z,w,h,d,m):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12,radius=1,location=P(x,y,z));o=bpy.context.object;o.name=name;o.scale=(w/2,d/2,h/2);o.data.materials.append(m)
    for f in o.data.polygons:f.use_smooth=True
    return o
def cylinder(name,x,y,z,r,h,m,r2=None):
    bpy.ops.mesh.primitive_cone_add(vertices=24,radius1=r,radius2=r2 if r2 is not None else r,depth=h,location=P(x,y,z));o=bpy.context.object;o.name=name;o.data.materials.append(m)
    for f in o.data.polygons:f.use_smooth=True
    return o
def save(name):
    flush()
    # Retain editable geometry; batch by material for a practical WebGL experience.
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT,name+'-v6.blend'),compress=True)
    for m in list(bpy.data.materials):
        items=[o for o in bpy.context.scene.objects if o.type=='MESH' and len(o.data.materials)==1 and o.data.materials[0]==m]
        if len(items)<2:continue
        bpy.ops.object.select_all(action='DESELECT')
        for o in items:o.select_set(True)
        bpy.context.view_layer.objects.active=items[0]
        bpy.ops.object.join();bpy.context.object.name=m.name+' / merged geometry'
    bpy.ops.export_scene.gltf(filepath=os.path.join(MODELS,name+'.glb'),export_format='GLB',export_animations=False,export_materials='EXPORT',export_yup=True)
def add_mesh(name,verts,faces,m,flat=True):
    mesh=bpy.data.meshes.new(name+' mesh');mesh.from_pydata([P(*v) for v in verts],[],faces);mesh.update()
    import bmesh
    bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(mesh);bm.free()
    obj=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(obj);obj.data.materials.append(m)
    if not flat:
        for poly in obj.data.polygons:poly.use_smooth=True
    return obj

def extruded_plan(name,points,y0,y1,m,bevel=0):
    n=len(points);verts=[(x,y,z) for y in [y0,y1] for x,z in points];faces=[tuple(range(n-1,-1,-1)),tuple(range(n,n*2))]
    for i in range(n):j=(i+1)%n;faces.append((i,j,j+n,i+n))
    o=add_mesh(name,verts,faces,m)
    if bevel:
        b=o.modifiers.new('Edge bevel','BEVEL');b.width=bevel;b.segments=3
        wn=o.modifiers.new('Weighted architectural normals','WEIGHTED_NORMAL')
    return o

def canopy_plan(scale=1):
    rx=5.05*scale;rz=2.80*scale
    return [(-rx,-.52),(rx,-.52)]+[(rx*math.cos(j*math.pi/48),.68+rz*math.sin(j*math.pi/48)) for j in range(49)]

def text3d(label,x,y,z,size,m,angle=0,extrude=.009):
    c=bpy.data.curves.new('Original engraved signage','FONT');c.body=label;c.align_x='CENTER';c.align_y='CENTER';c.size=size;c.extrude=extrude;c.bevel_depth=.0015;c.bevel_resolution=2
    o=bpy.data.objects.new('Letter '+label,c);bpy.context.collection.objects.link(o);o.location=P(x,y,z);o.rotation_euler=(math.pi/2,0,angle);o.data.materials.append(m)
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.convert(target='MESH');return bpy.context.object

def ribbon(name,coords,width,m,y=.087,offset=0):
    vs=[]
    for i,(x,z) in enumerate(coords):
        a=Vector(coords[max(0,i-1)]);b=Vector(coords[min(len(coords)-1,i+1)]);d=(b-a).normalized();n=Vector((-d.y,d.x));p=Vector((x,z))+n*offset
        for sign in [-1,1]:q=p+n*sign*width*.5;vs.append((q.x,y,q.y))
    faces=[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(coords)-1)];o=add_mesh(name,vs,faces,m);return o

def hospital():
    reset()
    concrete=mat('Stone · cool limestone','85817a',.36,.06); limestone=mat('Ivory limestone','b4a99b',.66); pale=mat('Warm plaster','cfc2aa',.72); navy=mat('Powder coated metal','292f31',.27,.48)
    dark=mat('Asphalt','313139',.31,.08); grout=mat('Tile joints','42535a',.77); tileA=mat('Terrazzo pale','aab8ad',.48);tileB=mat('Terrazzo warm','c7c2aa',.52); tileC=mat('Terrazzo grey','929f98',.58)
    bronze=mat('Brushed brass','a68353',.29,.70); oak=mat('American walnut','66472f',.55); oaklight=mat('Timber highlight','a98155'); wooddark=mat('Timber grain','5a3c2b')
    glass=mat('Atrium Glass','8ec7cd',.12,.05,alpha=.23); blueglass=mat('Facade tinted glass','33434b',.14,.34); warm=mat('Amber interior glow','d8a76e',.31,0,1.3); dim=mat('Dim warm window','907a65',.48,0,.35)
    cold=mat('Cool lit glass','839caa',.20,0,.28); light=mat('Ceiling light','fff2c6',.3,0,2.7); teal=mat('Hospital teal','1b6a68',.58); fabric=mat('Upholstery green','497267',.88)
    cushion=mat('Upholstery light','678b78',.9); white=mat('Hospital porcelain','e2e7df',.43); bedding=mat('Cotton','dee1c9',.85); dirt=mat('Soil','554432'); leaf=[mat('Leaf '+str(i),c,.67) for i,c in enumerate(['29483c','41664b','658451','385845','8d7750','626c3d'])]
    brick=[mat('Brownstone '+str(i),c) for i,c in enumerate(['79554b','806157','574841','9b7060','56454c'])]
    black=mat('Rubber','182328',.9); line=mat('Road markings','c3bca4'); taxi=mat('Taxi gold','c99b3e',.35,.15); red=mat('Tail light','d64535',.3,0,1.2); steel=mat('Brushed steel','a1aeb0',.3,.63)
    # city street, pavement and hospital court
    block('Ground',0,-.18,-8,100,.34,105,dark);block('Sidewalk foundation',0,-.06,8,43,.16,12,grout)
    pavers=[mat('Bluestone pavers '+str(i),c,.21+i*.018,.08) for i,c in enumerate(['626168','6d6b6d','5c5d64','777371','666268','706d71'])]
    for j in range(0,24):
        z=.325+j*.65
        for i in range(-19,20):
            x=i*1.15+(.575 if j%2 else 0)
            block('Honed wet bluestone paver',x,.035,z,1.134,.075,.636,random.choice(pavers))
    # Recessed drop-off bay on the left of the main court, the curb follows it.
    block('Asphalt loading lane',-11.55,.073,7.0,3.8,.017,14.0,dark)
    block('Curb beside loading bay',-9.63,.115,8.98,.16,.17,10.1,limestone)
    for z in range(5,14,2):block('Drop-off lane dash',-13.15,.09,z,.08,.012,.95,line)
    # A true lane wraps around the hospital's west side. The visible street
    # occupies world geometry; the safe portfolio route stays in the court.
    street=[]
    for j in range(81):
        t=j/80;z=14.05-36.0*t;q=min(1,max(0,(4.1-z)/5.8));q=q*q*(3-2*q);x=-11.55-4.42*q;street.append((x,z))
    ribbon('Receding wet asphalt street',street,3.74,dark,.0835)
    # Narrow pale curb follows the bend; side sidewalks continue into the city.
    turn=street[22:];ribbon('Continuous limestone curb inner',turn,.155,limestone,.113,1.94)
    ribbon('West street sidewalk outer',turn,.82,concrete,.096,-2.37)
    ribbon('West street sidewalk inner',turn,.70,concrete,.096,2.35)
    ribbon('West street dark gutter',street,.055,grout,.089,1.77)
    for z in [-2.0,-6.5,-11.0,-15.5,-20.0]:block('Receding road center dash',-15.97,.093,z,.058,.012,.68,line)
    # Stone boundary band and brass/teal wayfinding inlay. All strips sit flush above the tile.
    for x in [-13.8,13.8]:block('Courtyard rim',x,.077,7.0,.30,.014,13.9,limestone)
    inlay=mat('Wayfinding enamel','277a79',.33,.13);line_gold=mat('Wayfinding brass','c49b64',.32,.62)
    curve=[]
    for j in range(81):
        t=j/80;z=14.1-14.25*t;x=1.55-1.15*t+.28*math.sin(t*math.pi);curve.append((x,z))
    ribbon('Teal inlaid wayfinding',curve,.245,inlay,.086)
    ribbon('Inset brass border',curve,.033,line_gold,.088,.142);ribbon('Inset brass border',curve,.033,line_gold,.088,-.142)
    detour=[]
    for j in range(65):
        t=j/64;z=8.1-7.80*t;x=(1.10*(1-t)+.40*t)+2.43*math.sin(math.pi*t);detour.append((x,z))
    ribbon('Courtyard secondary path returning to entrance',detour,.17,inlay,.0855)
    ribbon('Secondary inlay edge',detour,.024,line_gold,.0875,.097);ribbon('Secondary inlay edge',detour,.024,line_gold,.0875,-.097)

    # Underfoot brass information medallion (flush; no raised obstacle).
    cylinder('Wayfinding medallion',1.10,.087,8.1,.45,.016,line_gold);cylinder('Teal medallion inset',1.10,.096,8.1,.39,.012,inlay)
    block('Medallion brass mark',1.10,.105,8.1,.30,.007,.055,line_gold);block('Medallion brass mark',1.10,.105,8.1,.055,.007,.30,line_gold)
    block('Care wing route',3.67,.082,-7.8,5.68,.010,.22,inlay)
    for dz in [-.126,.126]:block('Brass line',3.67,.083,-7.8+dz,5.68,.014,.025,line_gold)
    block('Enlace approach',6.5,.082,-9.3,.22,.010,3,inlay)
    for x in [6.37,6.63]:block('Brass line',x,.083,-9.3,.025,.014,3,line_gold)
    block('Threshold to reception',.82,.082,-5.2,.20,.010,5.2,inlay)
    for x in [.68,.96]:block('Brass line',x,.083,-5.2,.025,.014,5.2,line_gold)
    # Retain a quiet accessible route footprint; no decorative prop occupies the center path.
    for x in [-3.2,3.2]:block('Tactile threshold',x,.083,1.1,1.04,.01,.21,bronze)
    block('Curb',0,.08,14.4,43,.18,.28,limestone)
    for x in range(-21,22,4):block('Lane dash',x,.008,17,2.2,.018,.12,line)
    for x in range(-3,4):block('Crossing',x*.9,.013,15.8,.55,.024,2.8,line)
    # Large hospital wings with patterned curtain wall and limestone spandrels
    for side in (-1,1):
        cx=side*8.1
        # The concept's broad glass atrium should fill the curved marquee's width.
        # Preserve the functional central sliding door and the side glass collider;
        # open the *visible* facade under each wing rather than painting a poster.
        outer=side*9.17;block('Hospital outer masonry wing',outer,4.35,-1.0,8.26,8.7,1.7,brick[1])
        block('Masonry lintel over side lantern glazing',side*3.98,6.90,-1.0,2.16,3.60,1.7,brick[1])
        # Carved spandrel courses and a warm masonry inset read from the sidewalk.
        for j in range(42):
            yy=.19+j*.197;block('Mortar course',outer if yy<5.05 else cx,yy,-.135,8.24 if yy<5.05 else 10.38,.009,.012,brick[2])
        for col in range(6):
            xx=cx-5.02+col*2.02
            if abs(xx)<5.04:
                block('Upper engaged stone pilaster',xx,6.82,.026,.12,3.65,.13,limestone)
                block('Upper dark mullion detail',xx+.064,6.82,.10,.022,3.65,.026,navy)
            else:
                block('Slim engaged stone pilaster',xx,4.15,.026,.12,8.28,.13,limestone)
                block('Thin dark mullion detail',xx+.064,4.15,.10,.022,8.25,.026,navy)
        for yy in [.75,3.55,6.15,8.48]:block('Limestone cornice',outer if yy<5.05 else cx,yy,.09,8.26 if yy<5.05 else 10.42,.10,.12,limestone)
        block('Ground base',outer,.36,.04,8.26,.72,.32,navy)
        for floor in range(3):
            y=1.5+floor*2.55
            for col in range(5):
                x=cx-4.05+col*2.03
                if abs(x)<5.05 and floor<2:continue
                block('Window recess',x,y,.03,1.68,1.70,.15,navy)
                window_mat=random.choices([blueglass,dim,warm,cold],[3,4,4,1])[0]
                block('Window glass',x,y,.12,1.48,1.48,.04,window_mat)
                # Mullions and interior blinds provide readable depth instead of flat neon rectangles.
                block('Horizontal bronze sash',x,y+.44,.166,1.50,.038,.045,bronze)
                if window_mat==warm or window_mat==dim:
                    for v in range(5):block('Window shade slat',x,y+.13+v*.105,.152,1.33,.023,.013,oaklight)
                block('Stone window reveal L',x-.82,y,.10,.075,1.76,.12,limestone);block('Stone window reveal R',x+.82,y,.10,.075,1.76,.12,limestone)
                block('Window mullion',x,y,.17,.07,1.55,.07,navy)
                block('Window sill',x,y-.83,.12,1.75,.09,.30,bronze)
            block('Facia ledge',outer if floor<2 else cx,y+.98,.02,8.26 if floor<2 else 10.6,.12,.36,concrete)
        for x in [cx-5.15,cx+5.15]:
            if abs(x)<5.05:
                block('Upper limestone pillar',x,6.94,.08,.30,3.58,.25,limestone);block('Upper copper edge',x,6.94,.28,.08,3.58,.075,bronze)
            else:
                block('Facade limestone pillar',x,4.4,.08,.34,8.8,.32,limestone);block('Copper edge',x,4.4,.28,.08,8.7,.075,bronze)
        block('Parapet',cx,8.95,-.95,10.8,.50,1.9,navy)
    # Signature double-height glazed entry with an original curved cantilevered bronze marquee.
    fascia=mat('Marquee patinated bronze','443b35',.31,.67)
    soffit=mat('Marquee warm copper','94704b',.36,.57)
    signage=mat('Marquee illuminated brass letters','c69a56',.27,.48,.42)
    for x in [-5.04,5.04]:
        cube('Monumental outer limestone entry jamb',x,2.57,.30,.48,5.14,.74,limestone,.06)
        block('Bronze inner jamb',x+(.25 if x<0 else -.25),2.57,.70,.06,5.14,.065,bronze)
        for j in range(8):block('Entry dressed stone joint',x,.40+j*.63,.683,.46,.012,.011,concrete)
    for x in [-2.66,2.66]:
        block('Bronze door frame extension',x,2.51,.30,.12,5.02,.16,navy)
        block('Bronze edge strip',x,2.51,.395,.031,5.02,.023,bronze)
    # Wide side gallery glazing (as real transparent planes, not baked image).
    for sgn in [-1,1]:
        for i in range(2):
            x=sgn*(3.22+i*1.15)
            block('Side atrium clear glass',x,1.72,.02,1.08,3.38,.045,glass)
            block('Side upper clerestory glass',x,4.20,.02,1.08,1.38,.045,glass)
        for v in [2.68,3.83,4.98]:block('Side atrium slender mullion',sgn*v,2.45,.08,.053,4.88,.115,navy)
        block('Side atrium horizontal transom',sgn*3.84,3.46,.08,2.30,.10,.15,bronze)
        block('Side atrium glass ground track',sgn*3.84,.11,.08,2.30,.17,.14,navy)
        block('Side atrium top beam',sgn*3.84,4.90,.08,2.30,.09,.14,navy)
    # Upper cladding extends into the main masonry and frames the clerestory.
    block('Marquee header wall',0,6.55,-.33,5.80,2.20,.67,limestone)
    # The reference is a tall urban hospital, not a single shallow pavilion: the
    # central tower extends above the marquee and the western wing steps higher.
    block('Central upper hospital tower',0,9.65,-.78,5.70,5.90,1.58,brick[1])
    for sx in [-1,1]:
        x=sx*2.69;block('Tower limestone corner quoin',x,9.68,.08,.37,5.90,.22,limestone)
        for yy in [7.3,9.85,12.35]:block('Tower dressed stone band',0,yy,.13,5.70,.12,.22,limestone)
        for y in [8.53,11.08]:
            x=sx*1.34;block('Deep tower window recess',x,y,.035,1.75,1.92,.20,navy)
            block('Tower evening glass',x,y,.13,1.55,1.69,.04,warm if sx==1 else dim)
            block('Tower vertical mullion',x,y,.18,.055,1.73,.055,navy)
            block('Tower upper mullion',x,y+.43,.18,1.56,.05,.055,navy)
            block('Tower stone sill',x,y-.91,.13,1.81,.12,.26,limestone)
    block('Tower crown',0,12.68,-.70,5.92,.32,1.74,navy)
    for cx in [-8.1]:
        block('Western upper masonry storey',cx,9.96,-1.0,10.4,2.15,1.67,brick[2])
        for col in range(5):
            x=cx-4.05+col*2.03;block('Upper storey window recess',x,10.05,.03,1.68,1.62,.15,navy)
            block('Upper storey glass',x,10.05,.12,1.48,1.40,.04,random.choice([warm,dim,blueglass]))
            block('Upper storey mullion',x,10.05,.17,.07,1.43,.07,navy)
            block('Upper storey stone sill',x,9.29,.1,1.75,.10,.24,limestone)
        block('Western upper cornice',cx,11.09,-.9,10.8,.26,1.95,navy)

    shape=canopy_plan()
    extruded_plan('Curved cantilever marquee · dark bronze',shape,5.02,5.90,fascia,.045)
    extruded_plan('Curved marquee warm soffit',canopy_plan(.986),4.98,5.035,soffit,.018)
    extruded_plan('Upper brass edge',canopy_plan(1.009),5.87,5.94,bronze,.018)
    extruded_plan('Lower brass edge',canopy_plan(1.004),5.014,5.065,bronze,.012)
    # Individual modeled letters follow the curved exterior surface. Do not overlay a flat screenshot.
    phrase='THE ROUNDS MEDICAL CAMPUS';advance=.229;mid=(len(phrase)-1)/2
    for i,ch in enumerate(phrase):
        if ch==' ':continue
        x=(i-mid)*advance;frac=x/5.05;root=math.sqrt(max(.01,1-frac*frac));z=.68+2.80*root
        nx=2.80*x/(5.05**2*root);theta=math.atan2(nx,1.0);text3d(ch,x+nx*.035,5.47,z+.047,.335,signage,theta,.014)
    text3d('✚',-3.68,5.47,.68+2.80*math.sqrt(1-(3.68/5.05)**2)+.06,.56,signage,-.53,.016)
    for x,z in [(-3.65,2.05),(-2.4,2.65),(-.85,2.9),(.85,2.9),(2.4,2.65),(3.65,2.05)]:
        cylinder('Recessed practical luminaire',x,4.968,z,.14,.032,light)
        cylinder('Dark bronze fixture ring',x,4.995,z,.19,.035,bronze)
    for x in [-2.3,2.3]:
        block('Side fixed door glass',x,1.70,.01,.77,3.40,.05,glass)
        block('Side mullion',x+.37*(-1 if x>0 else 1),1.70,.07,.062,3.40,.11,navy)
    block('Door transom',0,3.46,.02,5.06,.13,.19,navy)
    # Tall upper lantern windows, distinct from moving doors shared with V3.
    for i in range(4):
        x=-1.83+i*1.22;block('Clerestory glass',x,4.20,.02,1.17,1.38,.042,glass)
    for x in [-2.46,-1.22,0,1.22,2.46]:block('Tall glass mullion',x,4.20,.08,.052,1.43,.095,navy)
    for y in [3.51,4.88]:block('Upper glass transom',0,y,.08,4.98,.064,.085,bronze)
    # Brushed metal glazing track and stone entry threshold.
    for z in [-.14,.13]:block('Entrance threshold recessed metal rail',0,.083,z,4.84,.018,.055,steel)
    # An asymmetrical glass medical gallery projects from the east wing. It
    # introduces the campus's architectural depth and a sheltered promenade
    # without changing the safe ground-floor entry route or adding a fake door.
    cube('East gallery limestone floor',9.10,4.11,1.12,7.9,.32,2.58,limestone,.065)
    cube('East gallery roof cap',9.10,6.42,1.12,7.9,.29,2.58,navy,.06)
    block('East gallery soffit timber',9.10,3.95,1.12,7.74,.071,2.47,soffit)
    for i in range(7):
        xx=5.75+i*1.12
        # Gallery window panes use existing window material classes; the
        # physical exterior window shapes remain legible beneath warm light.
        block('East gallery warmly glowing glass',xx,5.25,2.36,1.04,1.95,.054,glass)
        block('Gallery inner light backing',xx,5.24,1.98,1.03,1.91,.03,dim if i%2 else warm)
        block('Gallery mullion',xx-.56,5.26,2.40,.06,2.08,.095,navy)
        block('Gallery bronze header',xx,6.28,2.40,1.10,.055,.095,bronze)
        block('Gallery brass sill',xx,4.28,2.40,1.10,.06,.095,bronze)
        cylinder('East gallery recessed light',xx,3.90,1.35,.075,.033,light)
    block('Gallery east wall tinted glass',13.02,5.26,1.10,.055,1.96,2.44,glass)
    block('Gallery bronze end trim',13.06,5.26,2.40,.10,2.1,.10,bronze)
    for y in [4.27,5.21,6.27]:block('East gallery side sash',13.06,y,1.1,.08,.05,2.51,navy)
    # atrium floor and walls: open internal corridor
    block('Atrium slab',0,-.12,-9.3,25.8,.30,18.6,concrete)
    for i in range(-6,7):
        for j in range(0,9):
            block('Atrium terrazzo',i*1.94,.037,-.9-j*1.99,1.915,.075,1.96,random.choice([tileA,tileA,tileB,tileC]))
    for x in [-12.8,12.8]:
        block('Interior side wall',x,3.5,-9.3,.35,7,18.6,pale)
        for j in range(7):
            z=-1.4-j*2.65
            block('Interior timber fin',x*.985,2.5,z,.16,5,.12,oak);block('Brass dividing seam',x*.978,2.5,z,.026,4.98,.065,bronze)
    block('Back plaster wall',0,3.5,-18.5,25.8,7,.35,pale)
    block('Full warm walnut central feature',0,2.70,-18.27,6.85,5.25,.105,oak)
    for i in range(34):block('Continuous walnut feature reed',-3.3+i*.20,2.70,-18.196,.068,5.22,.055,oaklight)
    block('Brass wall frame inset',0,3.0,-18.146,4.04,1.37,.045,bronze)
    block('Dark wall sign in brass surround',0,3.0,-18.109,3.96,1.29,.042,navy)
    text3d('THE ROUNDS',0,3.13,-18.075,.34,signage)
    text3d('HOSPITAL OF IDEAS',0,2.79,-18.075,.18,signage)
    block('Wall walnut plinth',0,.42,-18.27,25.3,.83,.12,oak)
    block('Wall brass plinth edge',0,.85,-18.19,25.3,.055,.04,bronze)
    # Layered atrium gallery: ribbed structural columns, ceiling ring fixtures, and warm slatting.
    for x in [-12.52,12.52]:
        block('Atrium side walnut wainscot',x,.40,-9.3,.16,.78,18.3,oak)
        block('Brass side strip',x,.83,-9.3,.19,.055,18.3,bronze)
        for z in [-3.7,-7.7,-11.7,-15.7]:
            block('Inset birch panel',x,2.18,z,.13,2.40,2.54,limestone)
            for k in range(7):block('Walnut panel batten',x*.995,2.18,z-1.12+k*.36,.036,2.36,.07,oaklight)
    # Rings suspended high above routes; names are authored to preserve lighting anchors.
    for cy,cz,rad in [(5.05,-3.0,1.43),(4.48,-3.0,.89),(5.32,-9.5,1.16)]:
        bpy.ops.mesh.primitive_torus_add(major_radius=rad,minor_radius=.042,major_segments=48,minor_segments=8,location=P(0,cy,cz));o=bpy.context.object;o.name='Atrium pendant ring light';o.data.materials.append(light)
        for v in [-1,1]:cylinder('Suspension rod',v*rad*.68,(cy+6.42)/2,cz,.013,6.42-cy,steel)
    for x in [-10.4,-7.8,-5.2,5.2,7.8,10.4]:
        block('Back wall wood screen',x,2.35,-18.22,1.8,4.7,.14,oak)
        for off in [-.66,-.22,.22,.66]:block('Wood slat',x+off,2.35,-18.10,.085,4.7,.07,oaklight)
    for x in [-7.8,7.8]:
        for z in [-3,-9,-15]:
            block('Atrium columns',x,3.2,z,.42,6.4,.42,limestone);block('Bronze skirting',x,.2,z,.53,.4,.53,bronze)
    for x in [-6,-3,0,3,6]:
        block('Roof beams',x,6.5,-9.0,.15,.20,17.7,navy)
        if x<6:block('Skylight glass',x+1.5,6.58,-9.0,2.84,.06,17.7,glass)
    for z in [-3,-8,-13,-17]:block('Cross beam',0,6.43,z,16,.25,.15,navy);block('Strip light',0,6.24,z,5.9,.045,.12,light)
    # atrium mezzanine sides: rail, wall and warm inset
    for x in [-10.4,10.4]:
        block('Mezzanine deck',x,3.65,-10,4.0,.34,15.5,oak)
        block('Mezzanine fascia',x-(1.95 if x>0 else -1.95),3.65,-10,.12,.46,15.5,bronze)
        block('Mezzanine railing',x-(1.95 if x>0 else -1.95),4.25,-10,.06,0.96,15.5,glass)
        for z in range(-17,-2,2):block('Mezzanine rail post',x-(1.95 if x>0 else -1.95),4.25,z,.065,.96,.065,navy)
    # Phase A: an authentic hospital street, original room compositions.
    # No clinical data, logos, standards claim or source plan is reproduced.
    # Keep random-state sequence unchanged from v5: the exterior is generated
    # by the original code verbatim before and after this replacement region.
    vinyl=mat('Clinical matte vinyl','b5c0b8',.81); privacy=mat('Clinical privacy laminate','a8b8af',.72)
    acoustic=mat('Acoustic panel warm grey','8a9389',.87); linen=mat('Privacy curtain textile','839d93',.91)
    darkteal=mat('Clinical teal signage','214747',.66); softwhite=mat('Cream clinical lettering','f1e8d1',.70)
    chaircloth=mat('Clinical chair upholstery','577c79',.88); screenDark=mat('Clinical screen inactive','182d32',.48)
    # Low-poly solid lettering: no expensive beveled typographic surfaces.
    def label(text,x,y,z,size,m,angle=0,extrude=.001):
        c=bpy.data.curves.new('Interior label','FONT');c.body=text;c.align_x='CENTER';c.align_y='CENTER';c.size=size;c.resolution_u=2;c.render_resolution_u=2;c.extrude=0;c.bevel_depth=0
        o=bpy.data.objects.new('Interior signage '+text,c);bpy.context.collection.objects.link(o);o.location=P(x,y,z);o.rotation_euler=(math.pi/2,0,angle);o.data.materials.append(m)
        bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.convert(target='MESH');return bpy.context.object
    # Existing reception footprint, split into a standing desk and lower counter.
    # Standing section: x [-7.70,-4.35], lower segment x [-4.35,-3.05].
    cube('Reception standing concierge',-6.025,.62,-5.45,3.35,1.22,1.1,oak,.095)
    cube('Reception standing quartz counter',-6.025,1.28,-5.45,3.49,.15,1.27,white,.055)
    for i in range(25):block('Standing counter walnut flutes',-7.62+i*.132,.61,-4.89,.052,1.04,.09,oaklight)
    block('Standing brass trim',-6.02,1.14,-4.84,3.28,.055,.032,bronze)
    cube('Lower accessible writing surface',-3.70,.84,-5.45,1.30,.105,1.12,white,.035)
    # Recessed front gives visibly usable knee space; rear modesty panel and
    # sides support the worktop without a solid front plinth.
    block('Lower desk rear modesty panel',-3.70,.41,-5.91,1.24,.68,.10,oak)
    for dx in [-.61,.61]:block('Lower desk slim side support',-3.70+dx,.43,-5.50,.085,.71,.86,oak)
    block('Lower desk brass leading edge',-3.70,.84,-4.877,1.24,.025,.035,bronze)
    cube('Lower intake writing tablet',-3.70,.907,-5.28,.38,.022,.28,darkteal,.012)
    # Small props inside the existing concierge footprint.
    for x in [-6.2,-4.85]:
        cube('Concierge keyboard',x,1.382,-5.09,.57,.027,.22,navy,.012)
        for i in range(8):block('Keyboard detail',x-.24+i*.068,1.40,-5.09,.055,.013,.085,steel)
        cube('Concierge monitor',x,1.72,-5.45,.81,.54,.13,navy,.04)
        block('Concierge blank privacy screen',x,1.72,-5.35,.69,.42,.028,screenDark)
        block('Concierge monitor stand',x,1.41,-5.45,.1,.23,.16,steel)
    cube('Closed intake folio',-7.02,1.385,-5.19,.32,.04,.43,darkteal,.012)
    cylinder('Desk pen holder',-7.18,1.48,-5.41,.08,.22,bronze)
    for j in range(3):cylinder('Reception pen',-7.23+j*.05,1.61,-5.41,.009,.22,navy)
    block('Reception base light',-6.02,.13,-4.87,3.24,.055,.15,light)
    # Sign built in to preserve legibility, not on a floating billboard.
    block('Concierge identity plaque',-6.02,1.01,-4.823,2.55,.40,.047,darkteal)
    label('RECEPTION',-6.02,1.105,-4.790,.16,softwhite,0,.002)
    label('WELCOME TO THE ROUNDS',-6.02,.92,-4.790,.066,softwhite,0,.002)
    block('Lower counter identifier',-3.70,.795,-4.855,.70,.070,.035,darkteal)
    label('LOW COUNTER',-3.70,.795,-4.831,.054,softwhite,0,.002)
    # Directory mounted far from the entrance sightline and accessible floor.
    cube('Directory walnut cabinet',-9.55,.91,-2.04,1.65,1.74,.26,oak,.045)
    block('Directory screen face',-9.55,1.15,-1.89,1.37,1.07,.055,darkteal)
    label('HOSPITAL STREET',-9.55,1.55,-1.852,.13,softwhite,0,.002)
    for j,caption in enumerate(['01  RECEPTION','02  PATIENT ROOM','03  CARE TRANSITIONS']):
        label(caption,-9.55,1.31-j*.17,-1.852,.092,softwhite,0,.002)
    block('Directory brass footer',-9.55,.61,-1.87,1.23,.04,.025,bronze)
    # Career story panel behind the concierge, no personal content baked into
    # asset; interactive runtime opens the accessible profile / résumé.
    for x in [-7.17,-3.73]:block('Career story freestanding support',x,.79,-7.02,.12,1.48,.16,oak)
    block('Career story textile panel',-5.45,2.30,-7.02,3.65,1.62,.09,acoustic)
    block('Career story walnut border',-5.45,3.11,-6.95,3.71,.08,.12,oak)
    block('Career story walnut border',-5.45,1.47,-6.95,3.71,.08,.12,oak)
    label('MEDICINE  /  PRODUCT  /  AI',-5.45,2.83,-6.953,.19,softwhite,0,.002)
    for j,(caption,x) in enumerate([('CLINICAL CARE',-6.53),('CARE DELIVERY',-5.45),('PRODUCT DESIGN',-4.37)]):
        block('Career display recessed tile',x,2.13,-6.943,1.02,.70,.057,darkteal)
        label(caption,x,2.20,-6.907,.095,softwhite,0,.002)
        label(str(j+1).zfill(2),x,1.99,-6.907,.14,softwhite,0,.002)
    # Existing waiting seating, selectively retired where it would collide
    # with real patient and handoff room privacy walls.
    def sofa(x,z,rot=False):
        w,d=(.95,2.75) if rot else (2.75,.95)
        cube('Sofa seat',x,.55,z,w,.42,d,fabric,.14)
        if rot:
            cube('Sofa back',x-.40,.9,z,.23,.78,2.75,fabric,.09)
            for q in [-1,1]:cube('Armrest',x,.79,z+q*1.27,.94,.43,.20,fabric,.07)
        else:
            cube('Sofa back',x,.9,z-.40,2.75,.78,.23,fabric,.09)
            for q in [-1,1]:cube('Armrest',x+q*1.27,.79,z,.20,.43,.94,fabric,.07)
        for q in [-1,1]:cube('Seat cushion',x+(0 if rot else q*.60),.79,z+(q*.60 if rot else 0),.82 if rot else 1.12,.19,1.12 if rot else .81,cushion,.09)
    for z in [-3.3,-7.4,-14.4]:sofa(-10.8,z,True)
    sofa(10.8,-3.3,True)
    cube('Waiting group coffee table',-10.2,.46,-10.6,1.2,.11,2.0,oak,.06);cylinder('Coffee pedestal',-10.2,.22,-10.6,.19,.45,steel)
    # Hospital street: 2.7 m clear central strip and two edge bands. These
    # are surface cues only, not raised thresholds; original inlay remains.
    for x in [-1.46,1.46]:block('Hospital street brass inset',x,.078,-10.9,.036,.006,13.2,bronze)
    block('Sidewalk matte clinical flooring patient wing',9.95,.076,-15.61,5.1,.006,5.3,vinyl)
    # Nurse touchdown bay at x9.8/z-6.65, outside the guide route. Furniture
    # on the perimeter under mezzanine; facing public circulation, screens
    # point toward staff side, and no patient information is modeled.
    cube('Nurse touchdown walnut worktop',9.80,1.02,-6.7,2.96,.11,1.07,white,.045)
    cube('Nurse touchdown cabinet base',9.80,.52,-6.78,2.86,.90,.88,oak,.055)
    block('Nurse front privacy laminate',9.80,.65,-6.30,2.72,.70,.07,privacy)
    block('Nurse brass base edge',9.80,.25,-6.26,2.68,.04,.04,bronze)
    block('Touchdown identification plaque',9.80,.78,-6.245,2.28,.35,.052,darkteal)
    label('NURSE TOUCHDOWN',9.80,.82,-6.211,.137,softwhite,0,.002)
    label('CARE TEAM',9.80,.66,-6.211,.069,softwhite,0,.002)
    # Flat blank monitor turned away from public view.
    cube('Touchdown workstation screen',10.28,1.40,-6.77,.82,.53,.12,navy,.032)
    block('Touchdown blank staff screen',10.28,1.40,-6.852,.73,.43,.023,screenDark)
    block('Touchdown monitor stand',10.28,1.13,-6.77,.12,.23,.18,steel)
    cube('Touchdown keyboard',10.28,1.10,-7.03,.61,.025,.20,navy,.009)
    cube('Closed chart binder',9.1,1.10,-6.72,.34,.045,.29,darkteal,.012)
    # Recessed shelves against east perimeter; distinctly a staff workspace.
    cube('Nurse recessed supply cabinet',12.1,1.18,-4.95,.72,2.28,2.08,oak,.045)
    for z in [-5.58,-4.88,-4.18]:
        block('Closed supply door',11.72,1.13,z,.065,1.92,.62,privacy)
        block('Supply handle',11.676,1.20,z,.042,.15,.025,steel)
    # Private handoff office with wide functional entry x4.70–8.30.
    # Upper glazing intentionally clear with opaque lower privacy panels;
    # no patient information can be read on approach (runtime owns text/UI).
    def glazed_partition(name,x,z,w,d):
        block(name+' lower opaque privacy infill',x,.58,z,w,1.12,d,privacy)
        block(name+' upper glass',x,2.13,z,w,1.95,d*.56,glass)
        block(name+' lower rail',x,1.17,z,w,.075,d+.02,navy)
        block(name+' upper rail',x,3.11,z,w,.09,d+.025,navy)
    glazed_partition('Handoff left frontage',3.95,-9.35,1.50,.14)
    glazed_partition('Handoff right frontage',8.775,-9.35,.95,.14)
    for x in [3.20,4.70,8.30,9.25]:block('Handoff framed portal jamb',x,1.56,-9.35,.075,3.12,.15,navy)
    block('Handoff portal lintel',6.50,3.11,-9.35,3.60,.09,.14,navy)
    block('Handoff lintel plaque',6.50,2.91,-9.277,2.28,.33,.045,darkteal)
    label('CARE TRANSITIONS',6.50,2.955,-9.246,.14,softwhite,0,.002)
    label('PRIVATE HANDOFF',6.50,2.815,-9.246,.074,softwhite,0,.002)
    # Side partitions x3.20, x9.25; privacy wings and an opaque back office
    # wall provide physical context and prevent patient room into main spine.
    for x in [3.20,9.25]:
        block('Handoff side lower privacy',x,.58,-10.985,.14,1.12,3.13,privacy)
        block('Handoff side upper glass',x,2.13,-10.985,.08,1.95,3.13,glass)
        for z in [-9.43,-12.55]:block('Handoff side vertical frame',x,1.56,z,.15,3.12,.08,navy)
        block('Handoff side continuous top rail',x,3.11,-10.985,.15,.09,3.16,navy)
        block('Handoff side continuous lower rail',x,1.17,-10.985,.15,.075,3.16,navy)
    block('Handoff rear room separation wall',6.225,1.60,-12.68,6.19,3.20,.17,pale)
    block('Handoff wall clinical acoustic surface',6.225,2.03,-12.575,5.77,1.60,.035,acoustic)
    for x in [3.47,4.16,4.85,7.62,8.31,8.99]:block('Handoff felt batten',x,2.03,-12.55,.023,1.56,.018,oaklight)
    block('Enlace office back wall plaque',6.5,2.77,-12.52,2.43,.46,.056,darkteal)
    label('ENLACE',6.5,2.83,-12.481,.24,softwhite,0,.003)
    label('EVIDENCE BEFORE ACTION',6.5,2.66,-12.481,.076,softwhite,0,.002)
    # Retain interaction terminal's physical screen in precise legacy position.
    cube('Enlace standing terminal',6.5,.65,-11.9,1.17,1.24,.64,navy,.11)
    cube('Enlace screen bezel',6.5,1.62,-12.00,1.6,.95,.13,navy,.08)
    block('Terminal screen',6.5,1.62,-11.91,1.43,.77,.04,cold)
    # Private evidence review desk to one side, no blocking central approach.
    cube('Handoff evidence desk',4.08,.78,-11.46,1.32,.11,.71,white,.035)
    for x in [3.55,4.61]:block('Handoff desk support',x,.42,-11.46,.09,.72,.59,navy)
    cube('Handoff closed evidence folder',4.08,.858,-11.45,.38,.040,.29,darkteal,.014)
    # Compact chair in back-right corner, leave central avatar clear.
    def visitor_chair(name,x,z,angle=0):
        # All authored chairs face +z. A simple four-leg medical visitor chair.
        cube(name+' seat',x,.52,z,.62,.15,.64,chaircloth,.065)
        cube(name+' backrest',x,.90,z-.29,.62,.63,.13,chaircloth,.05)
        for dx in [-.24,.24]:
            for dz in [-.24,.24]:block(name+' leg',x+dx,.29,z+dz,.05,.49,.05,steel)
            block(name+' arm',x+dx*.99,.77,z,.075,.08,.56,oak)
            block(name+' front arm support',x+dx*.99,.64,z+.22,.047,.22,.045,steel)
    visitor_chair('Handoff side chair',8.52,-12.02)
    # Patient room with actual clear doorway x9.35–11.45, z-12.68.
    # No false door leaf; fixed hinged door is parked open on the jamb.
    # Handoff rear wall already closes the patient room left frontage.
    block('Patient room south wall left return',9.33,1.6,-12.68,.04,3.2,.17,pale)
    block('Patient room south wall right',11.985,1.6,-12.68,1.07,3.2,.17,pale)
    block('Patient room central door header',10.40,3.03,-12.68,2.10,.34,.17,pale)
    for x in [9.35,11.45]:block('Patient room door jamb',x,1.46,-12.68,.075,2.88,.195,navy)
    block('Patient door open leaf',11.48,1.39,-13.19,.075,2.65,1.00,oak)
    block('Door glazed observation panel',11.52,1.88,-13.17,.032,.57,.43,glass)
    block('Door stainless handle',11.54,1.05,-13.60,.08,.055,.10,steel)
    # The patient room left wall separates the ward from the hospital street.
    # Room glazing is intentionally high; no chart or bed faces atrium entry.
    block('Patient room west solid wall',7.70,1.60,-15.63,.18,3.2,5.70,pale)
    block('Patient room west baseboard',7.80,.19,-15.63,.07,.25,5.60,oak)
    # Nurse call bedhead with dim utility strip, readable but fictional.
    bx=10.16;bz=-16.22
    block('Patient bedhead walnut backing',bx,1.98,-17.95,3.16,1.74,.11,oak)
    block('Patient bedhead clinical service strip',bx,1.81,-17.85,2.98,.25,.10,privacy)
    for dx in [-1.13,-.82,.70,1.02]:
        block('Unlabelled bedhead outlet',bx+dx,1.82,-17.786,.12,.11,.036,white)
    block('Patient headwall task light',bx,2.36,-17.86,1.95,.095,.15,light)
    # Bed base, wheels, mattress and articulated bedding are recognizable
    # rather than a generic block or operating-table sci-fi prop.
    cube('Hospital patient bed lower chassis',bx,.34,bz,1.20,.29,2.25,navy,.08)
    for dx in [-.50,.50]:
        for dz in [-.91,.91]:cylinder('Bed caster',bx+dx,.17,bz+dz,.055,.16,black)
    cube('Hospital bed frame',bx,.66,bz,1.42,.56,2.77,white,.105)
    cube('Hospital mattress',bx,1.01,bz,1.48,.26,2.77,bedding,.10)
    cube('Hospital linen quilt',bx,1.21,bz+.39,1.42,.17,1.84,teal,.085)
    for dz in [.10,.45,.80]:block('Quilt seam',bx,1.30,bz+dz,1.32,.013,.032,cushion)
    cube('Patient pillow',bx,1.215,bz-.87,1.04,.25,.58,bedding,.11)
    cube('Patient bed headboard',bx,1.05,bz-1.43,1.52,1.06,.17,white,.08)
    cube('Patient bed footboard',bx,.90,bz+1.43,1.52,.88,.17,white,.08)
    for x in [bx-.80,bx+.80]:
        block('Patient bed side rail',x,1.32,bz+.16,.07,.14,1.62,steel)
        for z in [bz-.67,bz+.70]:cylinder('Patient bed rail support',x,1.15,z,.032,.38,steel)
    # Bedside cabinet and family/visitor chair, clear working strip between.
    cube('Bedside locker',11.90,.63,-16.84,.57,1.10,.65,white,.04)
    for j in range(3):
        block('Bedside locker drawer',11.90,.38+j*.26,-16.495,.49,.22,.04,privacy)
        block('Bedside locker pull',11.90,.39+j*.26,-16.461,.23,.035,.027,steel)
    visitor_chair('Patient visitor chair',11.86,-14.60)
    # Bedside monitor and rounded pole tucked into headwall-side footprint.
    cylinder('Bedside equipment pole',8.89,.98,-17.25,.032,1.82,steel)
    cube('Patient blank bedside monitor',8.89,1.88,-17.22,.54,.39,.13,navy,.035)
    block('Patient blank monitor face',8.89,1.88,-17.136,.46,.31,.023,screenDark)
    block('Monitor stand shelf',8.89,1.02,-17.18,.42,.06,.31,steel)
    # Clinical handwash station and ensuite cue, privacy not an invented
    # accessible bathroom claim. Door is labeled staff-only prop (not route).
    cube('Patient handwash cabinet',8.28,.49,-13.20,.76,.83,.64,white,.055)
    cube('Sink rim',8.28,.96,-13.20,.75,.11,.63,white,.055)
    cube('Sink basin',8.28,.999,-13.20,.52,.035,.38,concrete,.02)
    cylinder('Sink faucet upright',8.28,1.12,-13.44,.024,.25,steel)
    block('Sink faucet neck',8.28,1.245,-13.34,.045,.035,.22,steel)
    block('Hand hygiene dispenser',7.83,1.43,-14.63,.10,.28,.20,white)
    block('Paper towel dispenser',7.84,1.56,-14.02,.10,.32,.30,privacy)
    # Folded privacy curtain at near-west wall on actual overhead track;
    # fully retracted and out of the bed working zone.
    block('Patient ceiling curtain track',9.31,2.95,-14.27,2.94,.047,.055,steel)
    for j in range(12):
        block('Folded privacy curtain pleat',7.73+j*.045,1.90,-14.29+(.045 if j%2 else -.045),.07,1.91,.075,linen)
    # Room number is built into a wall plaque rather than clinical display.
    block('Patient room number plaque',10.40,3.03,-12.574,1.72,.29,.035,darkteal)
    label('02  PATIENT ROOM',10.40,3.075,-12.542,.118,softwhite,0,.002)
    label('SIMULATED CARE CONTEXT',10.40,2.952,-12.542,.056,softwhite,0,.002)
    # Quiet wayfinding signs on solid wall areas. Existing interaction anchors
    # remain exactly at reception and Enlace; no fake additional hotspots.
    block('Hospital street directory over landing',0,3.61,-6.9,2.90,.38,.11,darkteal)
    for x in [-1.28,1.28]:cylinder('Hospital directory ceiling suspension',x,5.09,-6.9,.018,2.58,steel)
    label('HOSPITAL STREET',0,3.65,-6.827,.17,softwhite,0,.002)
    label('CARE TRANSITIONS  >',0,3.50,-6.827,.085,softwhite,0,.002)
    # brownstone rows flank entrance with stylized brick details and fire escapes
    for side in [-1,1]:
        for row in range(3):
            x=side*((21.3 if side<0 else 18.5)+row*6.8);ht=8.4+(row%2)*2
            block('Brownstone core',x,ht/2,-2.4,6.5,ht,7.8,brick[row])
            block('Brownstone cornice',x,ht+.15,1.61,6.85,.28,.52,brick[3])
            # Articulated base, stoop, blackened iron rail and narrow townhouse portal.
            block('Brownstone rusticated base',x,.42,1.61,6.5,.84,.22,brick[(row+2)%5])
            block('Brownstone portal',x,.99,1.87,1.15,1.97,.24,oak)
            block('Portal recessed glass',x,1.51,2.01,.75,.68,.045,blueglass)
            for step in range(5):block('Stone stoop tread',x,.10+step*.12,2.75-step*.19,1.67,.20,.39,limestone)
            for sgn in [-1,1]:
                for q in range(4):block('Stoop iron rail',x+sgn*.85,.55+q*.10,2.75-q*.2,.046,.93,.048,navy)
                block('Door frame',x+sgn*.65,1.10,2.00,.10,2.2,.16,limestone)
            for f in range(int(ht/2.5)):
                yy=1.63+f*2.52
                for u in [-2.1,0,2.1]:
                    block('Window lintel',x+u,yy+1.00,1.57,1.4,.17,.31,limestone)
                    block('Window dark reveal',x+u,yy,1.57,1.19,1.65,.17,navy)
                    block('Brownstone window',x+u,yy,1.69,1.02,1.43,.055,random.choice([warm,dim,blueglass]))
                    block('Window sash horizontal',x+u,yy,1.73,1.05,.055,.055,navy)
                    block('Window sash vertical',x+u,yy,1.73,.055,1.45,.055,navy)
                    block('Window sill',x+u,yy-.9,1.70,1.35,.13,.34,limestone)
                block('Floor lintel band',x,yy-1.11,1.56,6.55,.09,.12,brick[3])
            # masonry courses for close readable facade
            for i in range(int(ht/.36)):
                yy=.18+i*.36;block('Brick course',x,yy,1.51,6.5,.027,.035,brick[(i+1)%4])
            if row==0:
                for yy in [3.0,5.6,8.2]:
                    block('Fire escape deck',x+1.96,yy,2.0,2.14,.13,.75,navy)
                    block('Fire escape rail',x+1.96,yy+.64,2.37,2.1,.07,.07,navy)
                    for i in range(7):block('Fire escape bars',x+1+i*.31,yy+.32,2.37,.045,.68,.055,navy)
    # Hospital side elevation facing the west alley. Raked side-wall
    # window reveals and cornices are fully modeled; not a projected backdrop.
    sidewall=-13.08
    block('West hospital side brick return',sidewall,4.3,-9.25,.42,8.6,18.4,brick[1])
    for yy in [.56,3.10,5.72,8.40]:
        block('West side limestone cornice',sidewall-.23,yy,-9.25,.31,.13,18.55,limestone)
    for col in range(8):
        z=-1.10-col*2.18
        for floor in range(3):
            y=1.53+floor*2.55
            block('West façade dark side recess',sidewall-.25,y,z,.14,1.82,1.60,navy)
            block('West side window pane',sidewall-.34,y,z,.035,1.61,1.39,[dim,warm,blueglass][(col+floor)%3])
            for dz in [-.80,.80]:block('West side carved window reveal',sidewall-.33,y,z+dz,.18,1.88,.10,limestone)
            block('West side bronze mullion',sidewall-.39,y,z,.053,1.67,.057,navy)
            block('West side projecting stone sill',sidewall-.33,y-.92,z,.31,.13,1.76,limestone)
        if col%2==0:
            block('West return dressed corner pilaster',sidewall-.15,4.34,z-.98,.41,8.6,.16,limestone)
    # Sequential distant lanterns, each smaller in perspective along the lane.
    for z in [-2.85,-8.20,-13.8,-19.3]:
        x=-14.10
        cylinder('West street cast iron lamp',x,1.85,z,.068,3.7,navy,.045)
        cylinder('West street lamp footing',x,.16,z,.15,.30,navy)
        ball('West street lantern',x,3.63,z,.28,.36,.28,light)
        cube('West street lantern cap',x,3.86,z,.38,.095,.38,navy,.035)
    # Skyline behind hospital, low-detail silhouettes with lit windows
    for i in range(20):
        x=-44+i*4.65;z=-27-random.randrange(0,18);h=random.randrange(7,24);w=random.uniform(3.6,5.4)
        block('Skyline volume',x,h/2,z,w,h,w*.75,random.choice([navy,blueglass,brick[4]]))
        for yy in range(2,h-1,2):
            for off in [-.8,.8]:
                if random.random()<.40:block('Remote window',x+off,yy,z+w*.38,.48,.75,.035,random.choice([dim,warm,cold]))
    # Street lamps and trees, low poly assets authored separately
    for x in [-11,-6,6,11]:
        cylinder('Street lamp cast iron',x,1.95,10.4,.08,3.9,navy,.055);cylinder('Lamp foot',x,.18,10.4,.22,.36,navy)
        block('Lamp crossbar',x,3.85,10.4,.65,.08,.10,navy)
        ball('Lantern',x,3.76,10.4,.40,.48,.40,light);cube('Lantern roof',x,4.04,10.4,.50,.13,.50,navy,.07)
    # Realistically proportioned original city taxi within the drop-off bay; all mesh geometry.
    cx=-11.10;cz=4.60
    flush();taxi_before=set(bpy.data.objects)
    taxiPaint=mat('Taxi warm yellow paint','d6a53e',.23,.32);taxiGlass=mat('Taxi blue dusk glazing','293943',.10,.38);headlamp=mat('Taxi headlamp glass','fff1cd',.19,.03,1.7);chrome=mat('Taxi trim stainless','a7a8a2',.23,.72)
    cube('Taxi lower sculpted body',cx,.64,cz,1.81,.82,4.19,taxiPaint,.21)
    cube('Taxi raised trunk',cx,.99,cz-1.45,1.76,.21,1.15,taxiPaint,.09);cube('Taxi hood',cx,.99,cz+1.42,1.76,.24,1.18,taxiPaint,.09)
    cabinverts=[(cx+x,y,cz+z) for x,y,z in [(-.83,.94,-1.10),(.83,.94,-1.10),(.83,.94,1.11),(-.83,.94,1.11),(-.70,1.65,-.72),(.70,1.65,-.72),(.70,1.65,.69),(-.70,1.65,.69)]]
    add_mesh('Sloped tinted four-door windshield cabin',cabinverts,[(0,1,2,3),(4,7,6,5),(0,4,5,1),(3,2,6,7),(0,3,7,4),(1,5,6,2)],taxiGlass)
    cube('Taxi roof',cx,1.665,cz,1.43,.10,1.50,taxiPaint,.04)
    cube('Taxi roof sign',cx,1.775,cz,.62,.16,.27,headlamp,.05)
    text3d('TAXI',cx,1.777,cz+.145,.105,navy,0,.004);text3d('TAXI',cx,1.777,cz-.145,.105,navy,math.pi,.004)
    for dx in [-.83,.83]:
        # Door outlines, handles and side mirror inside the main bounding footprint.
        for zz in [-.57,.59]:block('Chrome door handle',cx+dx*1.075,1.00,cz+zz,.025,.050,.19,chrome)
        block('Door central trim',cx+dx*1.012,1.07,cz,.035,.28,.035,chrome)
        for zz in [-1.26,1.26]:
            wheel=cylinder('Taxi rubber wheel',cx+dx,.35,cz+zz,.355,.24,black);wheel.rotation_euler[1]=math.pi/2
            rim=cylinder('Taxi alloy rim',cx+dx*1.14,.35,cz+zz,.245,.035,chrome);rim.rotation_euler[1]=math.pi/2
            hub=cylinder('Wheel hub',cx+dx*1.17,.35,cz+zz,.080,.034,navy);hub.rotation_euler[1]=math.pi/2
        cube('Side mirror',cx+dx*.96,1.24,cz+.73,.22,.14,.25,taxiPaint,.055)
    for z in [-2.095,2.095]:cube('Taxi bumper chrome',cx,.43,cz+z,1.7,.12,.12,chrome,.035)
    for dx in [-.61,.61]:
        cube('Taxi front headlamp',cx+dx,.78,cz+2.09,.39,.19,.12,headlamp,.035)
        cube('Taxi rear lamp',cx+dx,.79,cz-2.09,.39,.17,.12,red,.035)
    cube('Taxi black grille',cx,.71,cz+2.115,.61,.26,.07,black,.02)
    for i in range(6):block('Grille chrome strip',cx-.25+i*.10,.71,cz+2.16,.017,.20,.018,chrome)
    cube('Taxi front registration plate',cx,.48,cz+2.17,.38,.15,.03,white,.012)
    text3d('NYC',cx,.48,cz+2.195,.10,navy,0,.002)
    # A rear registration plate, chrome deck detail and slim tail-light
    # graphic remain modeled, then face the approaching visitor after rotation.
    cube('Taxi rear registration plate',cx,.49,cz-2.17,.39,.16,.035,white,.012)
    text3d('NYC',cx,.49,cz-2.195,.10,navy,math.pi,.002)
    cube('Taxi rear trunk accent',cx,.98,cz-2.03,.72,.036,.07,chrome,.01)
    for dx in [-.61,.61]:
        cube('Taxi rear red light strip',cx+dx,.80,cz-2.153,.34,.045,.021,red,.012)
    flush();center=Vector(P(cx,0,cz));turn=Matrix.Translation(center)@Matrix.Rotation(math.pi,4,'Z')@Matrix.Translation(-center)
    for o in set(bpy.data.objects)-taxi_before:o.matrix_world=turn@o.matrix_world
    # Flush planting pits are not raised collision obstacles. Visible roots and
    # tree beds ground the two large landscape meshes in the actual court.
    soilmat=mat('Damp dark tree pit soil','3f3b31',.89)
    for x,z in [(-5.7,7.2),(6.4,7.2)]:
        block('Inset square tree pit soil',x,.078,z,1.36,.016,1.36,soilmat)
        for sx in [-1,1]:
            block('Flush dark granite pit border',x+sx*.70,.089,z,.09,.022,1.47,concrete)
            block('Flush dark granite pit border',x,.089,z+sx*.70,1.47,.022,.09,concrete)
    bicycle=mat('Bicycle midnight enamel','283b41',.29,.42);bikeRed=mat('Bicycle burgundy enamel','542c27',.28,.36)
    def tube_between(name,a,b,r,mat):
        av,bv=Vector(P(*a)),Vector(P(*b));v=bv-av
        bpy.ops.mesh.primitive_cylinder_add(vertices=10,radius=r,depth=v.length,location=(av+bv)/2)
        o=bpy.context.object;o.name=name;o.rotation_mode='QUATERNION';o.rotation_quaternion=Vector((0,0,1)).rotation_difference(v.normalized());o.data.materials.append(mat)
    # Bikes stand in real 3D in a small parking rack away from centerline.
    for i,(x,z) in enumerate([(-8.45,6.95),(-8.99,7.15)]):
        col=bicycle if i==0 else bikeRed
        for zz in [z-.59,z+.59]:
            for rad,minor,mat0,label in [(.34,.035,black,'Tyre'),(.304,.012,chrome,'Spoked bicycle rim')]:
                bpy.ops.mesh.primitive_torus_add(major_radius=rad,minor_radius=minor,major_segments=32,minor_segments=8,location=P(x,.365,zz),rotation=(0,math.pi/2,0));o=bpy.context.object;o.name=label;o.data.materials.append(mat0)
            for q in range(12):
                a=q*math.tau/12;tube_between('Bicycle wheel spoke',(x,.365,zz),(x,.365+.292*math.cos(a),zz+.292*math.sin(a)),.003,chrome)
        a=(x,.48,z-.12);seat=(x,.94,z-.24);head=(x,.83,z+.43);rear=(x,.37,z-.59);front=(x,.37,z+.59)
        for u,v,r in [(a,seat,.027),(seat,head,.026),(head,a,.023),(a,rear,.020),(seat,rear,.018),(head,front,.023)]:tube_between('Bicycle frame tube',u,v,r,col)
        cube('Bike leather saddle',x,1.00,z-.24,.18,.065,.31,black,.025)
        tube_between('Bike steering stem',head,(x,1.03,z+.45),.019,chrome);tube_between('Bicycle handlebar',(x-.21,1.04,z+.45),(x+.21,1.04,z+.45),.020,black)
    for x in [-8.72,-9.24]:
        tube_between('Bicycle rack post',(x,.09,7.0),(x,.88,7.0),.032,navy);tube_between('Bicycle rack return',(x,.88,7.0),(x,.88,7.48),.032,navy);tube_between('Bicycle rack post',(x,.88,7.48),(x,.09,7.48),.032,navy)
    fallen=[mat('Fallen leaf '+str(i),c,.75) for i,c in enumerate(['9a722e','8d4c27','6a452c','6c6742','bc8b45'])]
    for i in range(230):
        center=(-5.7,7.2) if i%2 else (6.4,7.2);th=random.uniform(0,math.pi*2);r=random.uniform(.22,2.2)
        x=center[0]+r*math.cos(th);z=center[1]+r*math.sin(th)
        # Avoid obscuring the accessible teal route.
        if abs(x)<2.8:continue
        ang=random.uniform(0,math.pi*2);dx=math.cos(ang);dz=math.sin(ang);w=random.uniform(.025,.055);l=random.uniform(.055,.12);m=fallen[i%len(fallen)];vs,fs=batch[m];n=len(vs)
        vs.extend([P(x-l*dx,.089,z-l*dz),P(x-w*dz,.094,z+w*dx),P(x+l*dx,.090,z+l*dz),P(x+w*dz,.094,z-w*dx),P(x,.103,z)]);fs.extend([(n,n+1,n+4),(n+1,n+2,n+4),(n+2,n+3,n+4),(n+3,n,n+4)])
    # Original authoring metadata; safe interaction points coincide with proven route.
    for name,loc in [('refArrival',(0,.08,9.8)),('refDoor',(0,.08,-1.2)),('refReception',(-3.45,.08,-3.80)),('refEnlace',(6.50,.08,-10.82)),('refCareWing',(6.5,.08,-7.4))]:
        o=bpy.data.objects.new(name,None);o.empty_display_type='PLAIN_AXES';o.location=P(*loc);bpy.context.collection.objects.link(o)
    save('hospital')

if __name__=="__main__": hospital()
