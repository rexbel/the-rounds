import bpy, math, random, os
from mathutils import Vector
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
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT,name+'-v3.blend'),compress=True)
    for m in list(bpy.data.materials):
        items=[o for o in bpy.context.scene.objects if o.type=='MESH' and len(o.data.materials)==1 and o.data.materials[0]==m]
        if len(items)<2:continue
        bpy.ops.object.select_all(action='DESELECT')
        for o in items:o.select_set(True)
        bpy.context.view_layer.objects.active=items[0]
        bpy.ops.object.join();bpy.context.object.name=m.name+' / merged geometry'
    bpy.ops.export_scene.gltf(filepath=os.path.join(MODELS,name+'.glb'),export_format='GLB',export_animations=False,export_materials='EXPORT',export_yup=True)
def hospital():
    reset()
    concrete=mat('Stone · cool limestone','74838a',.39,.06); limestone=mat('Ivory limestone','b7afa1',.68); pale=mat('Warm plaster','c6bca9',.77); navy=mat('Powder coated metal','173d47',.38,.25)
    dark=mat('Asphalt','202d35',.49,.07); grout=mat('Tile joints','42535a',.77); tileA=mat('Terrazzo pale','aab8ad',.48);tileB=mat('Terrazzo warm','c7c2aa',.52); tileC=mat('Terrazzo grey','929f98',.58)
    bronze=mat('Brushed brass','b18a53',.32,.55); oak=mat('American walnut','66472f',.55); oaklight=mat('Timber highlight','a98155'); wooddark=mat('Timber grain','5a3c2b')
    glass=mat('Atrium Glass','8ec7cd',.12,.05,alpha=.23); blueglass=mat('Facade tinted glass','32566b',.2,.3); warm=mat('Amber interior glow','faba69',.4,0,1.1); dim=mat('Dim warm window','9d714c',.5,0,.28)
    cold=mat('Cool lit glass','7cbcc8',.3,0,.5); light=mat('Ceiling light','fff2c6',.3,0,2.7); teal=mat('Hospital teal','1b6a68',.58); fabric=mat('Upholstery green','497267',.88)
    cushion=mat('Upholstery light','678b78',.9); white=mat('Hospital porcelain','e2e7df',.43); bedding=mat('Cotton','dee1c9',.85); dirt=mat('Soil','554432'); leaf=[mat('Leaf '+str(i),c,.67) for i,c in enumerate(['29483c','41664b','658451','385845','8d7750','626c3d'])]
    brick=[mat('Brownstone '+str(i),c) for i,c in enumerate(['875c48','986a50','724e46','ae7959','624e50'])]
    black=mat('Rubber','182328',.9); line=mat('Road markings','c3bca4'); taxi=mat('Taxi gold','c99b3e',.35,.15); red=mat('Tail light','d64535',.3,0,1.2); steel=mat('Brushed steel','a1aeb0',.3,.63)
    # city street, pavement and hospital court
    block('Ground',0,-.18,-8,100,.34,105,dark);block('Sidewalk foundation',0,-.06,8,43,.16,12,grout)
    pavers=[mat('Bluestone pavers '+str(i),c,.32+i*.035,.04) for i,c in enumerate(['596b76','687984','526570','7b8588','606e78','707d82'])]
    for j in range(0,16):
        z=.42+j*.91
        for i in range(-25,26):
            x=i*.88+(.44 if j%2 else 0)
            block('Honed wet bluestone paver',x,.035,z,.855,.075,.887,random.choice(pavers))
    # Stone boundary band and brass/teal wayfinding inlay. All strips sit flush above the tile.
    for x in [-13.8,13.8]:block('Courtyard rim',x,.077,7.0,.30,.014,13.9,limestone)
    inlay=mat('Wayfinding enamel','277a79',.33,.13);line_gold=mat('Wayfinding brass','c49b64',.32,.62)
    for x in [-.11,.11]:block('Brass direction border',x+.82,.083,2.8,.025,.014,11.7,line_gold)
    block('Inlaid route',.82,.081,2.8,.20,.010,11.7,inlay)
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
        cx=side*8.1;block('Hospital wing',cx,4.35,-1.0,10.4,8.7,1.7,limestone)
        # Carved spandrel courses and a warm masonry inset read from the sidewalk.
        for j in range(16):block('Stone coursing seam',cx,.55+j*.50,-.13,10.38,.018,.030,concrete)
        for col in range(6):
            xx=cx-5.02+col*2.02
            block('Pilaster engaged limestone',xx,4.15,.06,.15,8.28,.22,limestone)
            block('Pilaster bronze reveal',xx+.087,4.15,.175,.027,8.25,.026,bronze)
        for yy in [.75,3.55,6.15,8.48]:block('Limestone cornice',cx,yy,.11,10.42,.14,.15,limestone)
        block('Ground base',cx,.36,.04,10.4,.72,.32,navy)
        for floor in range(3):
            y=1.5+floor*2.55
            for col in range(5):
                x=cx-4.05+col*2.03
                block('Window recess',x,y,.03,1.68,1.70,.15,navy)
                window_mat=random.choices([blueglass,dim,warm,cold],[5,3,3,1])[0]
                block('Window glass',x,y,.12,1.48,1.48,.04,window_mat)
                # Mullions and interior blinds provide readable depth instead of flat neon rectangles.
                block('Horizontal bronze sash',x,y+.44,.166,1.50,.038,.045,bronze)
                if window_mat==warm or window_mat==dim:
                    for v in range(5):block('Window shade slat',x,y+.13+v*.105,.152,1.33,.023,.013,oaklight)
                block('Stone window reveal L',x-.82,y,.10,.075,1.76,.12,limestone);block('Stone window reveal R',x+.82,y,.10,.075,1.76,.12,limestone)
                block('Window mullion',x,y,.17,.07,1.55,.07,navy)
                block('Window sill',x,y-.83,.12,1.75,.09,.30,bronze)
            block('Facia ledge',cx,y+.98,.02,10.6,.12,.36,concrete)
        for x in [cx-5.15,cx+5.15]:
            block('Facade limestone pillar',x,4.4,.08,.34,8.8,.32,limestone)
            block('Copper edge',x,4.4,.28,.08,8.7,.075,bronze)
        block('Parapet',cx,8.95,-.95,10.8,.50,1.9,navy)
    # central entry two tall portal pylons and transom
    for x in [-2.62,2.62]:
        block('Entry pier',x,3.3,.38,.42,6.6,.76,navy)
        block('Gold inset',x,3.3,.80,.07,6.50,.06,bronze)
    cube('Brass framed portal sign',0,5.55,.27,5.7,1.5,.6,navy,.14);block('Raised sign trim',0,4.89,.59,5.5,.045,.05,bronze);block('Raised sign trim',0,6.21,.59,5.5,.045,.05,bronze)
    block('Portal top copper',0,6.39,.45,5.82,.12,.58,bronze)
    # generous porch canopy, underside lights
    cube('Sculpted bronze canopy',0,4.82,2.0,10.2,.27,4.4,navy,.13)
    block('Canopy warm edge',0,4.68,4.15,10.15,.085,.09,light)
    for x in [-4.55,4.55]:block('Canopy beam',x,4.56,2.0,.18,.19,4.35,bronze);block('Canopy column',x,2.30,4.05,.24,4.60,.24,navy)
    for x in [-3,-1,1,3]:
        cylinder('Recessed amber downlight',x,4.65,2.0,.14,.06,light);cylinder('Downlight brass surround',x,4.69,2.0,.20,.055,bronze)
    for x in [-4.55,4.55]:
        block('Canopy bronze inset',x,2.3,4.19,.07,4.50,.035,bronze);block('Column base',x,.17,4.05,.29,.34,.29,bronze)
    # Fixed doorway side glass and frame. Sliding panels are animated in runtime.
    for x in [-2.3,2.3]:
        block('Fixed entry glass',x,1.7,0,.78,3.4,.055,glass);block('Inner entry rail',x-.37*(1 if x>0 else -1),1.7,.02,.07,3.4,.12,navy)
    block('Door transom',0,3.5,0,5.05,.16,.25,navy)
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
    for cy,cz,rad in [(5.96,-3.5,1.32),(5.30,-3.5,.80),(5.84,-9.5,1.16)]:
        bpy.ops.mesh.primitive_torus_add(major_radius=rad,minor_radius=.042,major_segments=48,minor_segments=8,location=P(0,cy,cz));o=bpy.context.object;o.name='Atrium pendant ring light';o.data.materials.append(light)
        for v in [-1,1]:cylinder('Suspension rod',v*rad*.68,(cy+6.42)/2,cz,.013,6.42-cy,steel)
    for x in [-10.4,-7.8,-5.2,-2.6,0,2.6,5.2,7.8,10.4]:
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
    # reception desk with ribbed walnut face, monitor and task chair
    cube('Reception counter',-5.4,.62,-5.45,4.6,1.22,1.1,oak,.12);cube('Reception solid surface',-5.4,1.28,-5.45,4.77,.15,1.27,white,.07)
    for i in range(34):block('Reception fluted walnut',-7.60+i*.132,.61,-4.89,.052,1.04,.09,oaklight)
    block('Reception brass edge band',-5.4,1.14,-4.84,4.35,.055,.032,bronze)
    for x in [-7.63,-3.17]:
        for j in range(8):block('Reception side fluting',x,.61,-5.93+j*.13,.052,1.04,.057,oaklight)
    # Small, plausible workstation items, inside existing counter collider.
    for x in [-6.2,-4.7]:
        cube('Reception keyboard',x,1.382,-5.09,.65,.027,.22,navy,.012)
        for i in range(8):block('Keyboard detail',x-.28+i*.08,1.40,-5.09,.063,.013,.085,steel)
    cube('Closed intake folder',-3.83,1.39,-5.15,.42,.04,.30,teal,.015)
    cube('Paper intake stack',-7.02,1.385,-5.19,.30,.030,.45,white,.012)
    cylinder('Desk pen holder',-7.18,1.48,-5.41,.08,.22,bronze)
    for j in range(3):cylinder('Reception pen',-7.23+j*.05,1.61,-5.41,.009,.22,navy)
    block('Reception base lighting',-5.4,.13,-4.87,4.35,.055,.15,light)
    for x in [-6.15,-4.65]:
        cube('Reception monitor',x,1.72,-5.45,.88,.58,.13,navy,.045);block('Screen',x,1.72,-5.35,.76,.45,.028,cold);block('Stand',x,1.41,-5.45,.1,.23,.16,steel)
    # sofas and benches, grouped against walls, laptop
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
    for x in [-10.8,10.8]:
        for z in [-3.3,-7.4,-14.4]:sofa(x,z,True)
    for x in [-10.2,10.2]:cube('Coffee table',x,.46,-10.6,1.2,.11,2.0,oak,.06);cylinder('Coffee pedestal',x,.22,-10.6,.19,.45,steel)
    # care room offset east, partition behind clinical station with open corridor entrance
    for x,w in [(3.8,1.1),(10.1,3.8)]:block('Care room partition',x,1.7,-10.25,w,3.4,.18,glass);block('Care room partition frame',x,3.4,-10.25,w,.08,.15,navy)
    block('Care room side partition',2.9,1.7,-14.5,.12,3.4,8.1,glass);block('Care room side rail',2.9,3.4,-14.5,.10,.09,8.1,navy)
    # bed, equipment shelf and monitor
    bx=6.5;bz=-14.8
    cube('Bed frame',bx,.52,bz,1.42,.72,2.8,white,.12)
    cube('Mattress',bx,.99,bz,1.54,.28,2.79,bedding,.13);cube('Quilt',bx,1.19,bz+.36,1.48,.19,1.94,teal,.10);cube('Pillow',bx,1.22,bz-.88,1.03,.28,.61,bedding,.11)
    for x in [bx-.85,bx+.85]:
        block('Bed rail',x,1.27,bz+.24,.07,.13,1.75,steel)
        for z in [bz-.84,bz+.9]:cylinder('Rail support',x,1.14,z,.032,.40,steel)
    cube('Bed headboard',bx,1.1,bz-1.47,1.63,1.15,.18,white,.1)
    cylinder('IV pole',bx+1.5,1.25,bz-.9,.035,2.5,steel);block('IV top',bx+1.5,2.45,bz-.9,.47,.035,.06,steel);cube('IV pouch',bx+1.35,2.13,bz-.9,.23,.44,.09,white,.035)
    cube('Enlace standing terminal',6.5,.65,-11.9,1.17,1.24,.64,navy,.11)
    cube('Enlace screen bezel',6.5,1.62,-12.00,1.6,.95,.13,navy,.08)
    block('Terminal screen',6.5,1.62,-11.91,1.43,.77,.04,cold)
    block('Medical equipment cart',9.0,.55,-15,1.1,1.06,.83,white)
    for n in range(3):block('Cart drawer',9.0,.32+n*.24,-14.55,1.02,.20,.06,concrete);block('Drawer pull',9.0,.33+n*.24,-14.5,.30,.055,.04,steel)
    # planter with leaves
    def branch(a,b,r,m):
        av,bv=Vector(P(*a)),Vector(P(*b));v=bv-av
        bpy.ops.mesh.primitive_cone_add(vertices=8,radius1=r,radius2=r*.61,depth=v.length,location=(av+bv)/2)
        o=bpy.context.object;o.name='Tapered branch';o.rotation_mode='QUATERNION';o.rotation_quaternion=Vector((0,0,1)).rotation_difference(v.normalized());o.data.materials.append(m)
    def leafblade(base,end,width,m,curve=.06):
        # Native 3D five-point blade with longitudinal ridge, not a sprite.
        a=Vector(base);b=Vector(end);v=b-a;ln=v.length
        side=Vector((-v.z,0,v.x)).normalized()*width if abs(v.x)+abs(v.z)>.001 else Vector((width,0,0))
        mid=a+v*.53;ridge=mid+Vector((0,curve*ln,0));vs,fs=batch[m];n=len(vs)
        vs.extend([P(*a),P(*(mid+side)),P(*b),P(*(mid-side)),P(*ridge)])
        for f in [(0,1,4),(1,2,4),(2,3,4),(3,0,4)]:fs.append(tuple(n+i for i in f))
    def plant(x,z,scale=1):
        # Layered hand-formed terracotta/bronze pots with tapered stems and compound leaves.
        radius=.35*scale;h=.54*scale
        cylinder('Planter body',x,h/2,z,radius*.78,h,bronze,radius)
        cylinder('Planter lip',x,h,z,radius*1.05,.055*scale,bronze,radius*1.05)
        cylinder('Planter soil',x,h+.023,z,radius*.90,.055,dirt)
        for j in range(5):
            a=j*2.4;dx=math.cos(a);dz=math.sin(a);top=(x+dx*.12*scale,(1.16+.12*(j%3))*scale,z+dz*.12*scale)
            branch((x,.52*scale,z),top,.025*scale,oak)
            for q in range(5):
                angle=a+(q-2)*.58; yy=top[1]-.49*scale+q*.12*scale
                st=(x+dx*.065*scale,yy,z+dz*.065*scale)
                rr=(.30+.09*random.random())*scale; en=(st[0]+math.cos(angle)*rr,yy+.06*scale,z+math.sin(angle)*rr)
                leafblade(st,en,.105*scale,random.choice(leaf[:4]),.15)
    for x,z in [(-7.5,-2.6),(7.1,-2.4),(-4.0,-10),(1.9,-9.8),(-3.3,-16.0),(3.2,-16.7),(-5.7,5.9),(5.7,5.9),(-10,8),(10,8)]:plant(x,z,1.1 if z<0 else 1.4)
    # brownstone rows flank entrance with stylized brick details and fire escapes
    for side in [-1,1]:
        for row in range(3):
            x=side*(18.5+row*6.8);ht=8.4+(row%2)*2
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
    for x,z in [(-12,5),(12,5),(-8,11.5),(8,11.5)]:
        block('Tree planter stone',x,.13,z,1.8,.26,1.8,concrete);block('Tree soil',x,.28,z,1.55,.08,1.55,dirt)
        branch((x,.25,z),(x+.09,2.75,z-.03),.12,oak)
        # An irregular, airy crown with actual twigs and tapered leaves, constrained to proxy bounds.
        for j in range(9):
            th=j*2.4;rr=.46+.19*random.random();end=(x+math.cos(th)*rr,2.65+random.random()*.73,z+math.sin(th)*rr)
            branch((x+.07,1.65+j*.07,z),end,.055,oak)
            for k in range(3):
                ang=th+(k-1)*.7; tip=(end[0]+math.cos(ang)*.25,end[1]+.05+random.random()*.23,end[2]+math.sin(ang)*.25)
                branch(end,tip,.018,oak)
                for l in range(16):
                    theta=random.random()*6.283;dx=math.cos(theta);dz=math.sin(theta)
                    b=(tip[0]+random.uniform(-.22,.22),tip[1]+random.uniform(-.14,.18),tip[2]+random.uniform(-.22,.22)); r=random.uniform(.13,.22)
                    e=(b[0]+r*dx,b[1]+random.uniform(-.07,.15),b[2]+r*dz)
                    leafblade(b,e,r*.37,random.choices(leaf,[3,4,4,2,1,1])[0],.09)
        # Ground-grate segments and warm bronze enclosure.
        for oy in [-.76,.76]:block('Tree grate rim',x,.29,z+oy,1.59,.05,.066,bronze)
        for ox in [-.76,.76]:block('Tree grate rim',x+ox,.29,z,.066,.05,1.59,bronze)
        # car silhouettes parked far aside crossing
    for x in [-9,10]:
        cube('Taxi body',x,.67,17.2,3.6,.75,1.53,taxi,.22)
        cube('Taxi cabin',x-.2,1.22,17.2,1.94,.77,1.43,blueglass,.20)
        cube('Taxi rooftop',x-.2,1.5,17.2,1.82,.13,1.43,taxi,.06)
        cube('Taxi roof sign',x-.12,1.68,17.2,.62,.19,.34,warm,.05)
        for sx in [-1,1]:
            cube('Taxi bumper',x+sx*1.75,.45,17.2,.13,.17,1.43,black,.04)
            for zz in [-.53,.53]:cube('Car marker light',x+sx*1.81,.75,17.2+zz,.06,.21,.33,red if sx<0 else light,.035)
        for ss in [-1,1]:
            for ux in [-.9,.24]:block('Taxi door handle',x+ux,.89,17.2+ss*.77,.22,.046,.035,steel)
            block('Taxi belt trim',x,.94,17.2+ss*.77,2.20,.035,.045,black)
        for z in [16.46,17.94]:
            for dx in [-1.05,1.05]:
                o=cylinder('Taxi wheel',x+dx,.38,z,.36,.20,black);o.rotation_euler[0]=math.pi/2
            cube('Bumper light',x+1.77,.7,z*.03+16.68,.08,.22,.30,warm,.03)
    # Original authoring metadata; safe interaction points coincide with proven route.
    for name,loc in [('refArrival',(0,.08,9.8)),('refDoor',(0,.08,-1.2)),('refReception',(-3.45,.08,-3.80)),('refEnlace',(6.50,.08,-10.82)),('refCareWing',(6.5,.08,-7.4))]:
        o=bpy.data.objects.new(name,None);o.empty_display_type='PLAIN_AXES';o.location=P(*loc);bpy.context.collection.objects.link(o)
    save('hospital')

if __name__=="__main__": hospital()
