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
    flush();bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT,name+'.blend'),compress=True)
    bpy.ops.export_scene.gltf(filepath=os.path.join(MODELS,name+'.glb'),export_format='GLB',export_animations=False,export_materials='EXPORT',export_yup=True)
def hospital():
    reset()
    concrete=mat('Stone · cool limestone','8c9b99'); limestone=mat('Ivory limestone','c6bdab'); pale=mat('Warm plaster','d4c8ad'); navy=mat('Powder coated metal','173d47',.38,.25)
    dark=mat('Asphalt','26343c',.86); grout=mat('Tile joints','526b71'); tileA=mat('Terrazzo pale','aab8ad',.48);tileB=mat('Terrazzo warm','c7c2aa',.52); tileC=mat('Terrazzo grey','929f98',.58)
    bronze=mat('Brushed brass','ad8050',.35,.6); oak=mat('American walnut','7b5433',.55); oaklight=mat('Timber highlight','b08151'); wooddark=mat('Timber grain','5a3c2b')
    glass=mat('Atrium Glass','8ec7cd',.12,.05,alpha=.23); blueglass=mat('Facade tinted glass','32566b',.2,.3); warm=mat('Amber interior glow','faba69',.4,0,1.1); dim=mat('Dim warm window','9d714c',.5,0,.28)
    cold=mat('Cool lit glass','7cbcc8',.3,0,.5); light=mat('Ceiling light','fff2c6',.3,0,2.7); teal=mat('Hospital teal','1b6a68',.58); fabric=mat('Upholstery green','497267',.88)
    cushion=mat('Upholstery light','678b78',.9); white=mat('Hospital porcelain','e2e7df',.43); bedding=mat('Cotton','dee1c9',.85); dirt=mat('Soil','554432'); leaf=[mat('Leaf '+str(i),c) for i,c in enumerate(['366443','437954','638b5a','315544'])]
    brick=[mat('Brownstone '+str(i),c) for i,c in enumerate(['875c48','986a50','724e46','ae7959','624e50'])]
    black=mat('Rubber','182328',.9); line=mat('Road markings','c3bca4'); taxi=mat('Taxi gold','c99b3e',.35,.15); red=mat('Tail light','d64535',.3,0,1.2); steel=mat('Brushed steel','a1aeb0',.3,.63)
    # city street, pavement and hospital court
    block('Ground',0,-.18,-8,100,.34,105,dark);block('Sidewalk foundation',0,-.06,8,43,.16,12,grout)
    for x in range(-21,22,2):
        for z in range(1,15,2):
            block('Pavement tile',x,.035,z,1.965,.075,1.965,random.choice([concrete,concrete,tileC]))
    block('Curb',0,.08,14.4,43,.18,.28,limestone)
    for x in range(-21,22,4):block('Lane dash',x,.008,17,2.2,.018,.12,line)
    for x in range(-3,4):block('Crossing',x*.9,.013,15.8,.55,.024,2.8,line)
    # Large hospital wings with patterned curtain wall and limestone spandrels
    for side in (-1,1):
        cx=side*8.1;block('Hospital wing',cx,4.35,-1.0,10.4,8.7,1.7,limestone)
        block('Ground base',cx,.36,.04,10.4,.72,.32,navy)
        for floor in range(3):
            y=1.5+floor*2.55
            for col in range(5):
                x=cx-4.05+col*2.03
                block('Window recess',x,y,.03,1.68,1.70,.15,navy)
                block('Window glass',x,y,.12,1.48,1.48,.04,random.choices([blueglass,dim,warm,cold],[6,2,2,1])[0])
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
    block('Portal sign band',0,5.55,.27,5.7,1.5,.6,navy)
    block('Portal top copper',0,6.39,.45,5.82,.12,.58,bronze)
    # generous porch canopy, underside lights
    block('Canopy',0,4.82,2.0,10.2,.27,4.4,navy)
    block('Canopy warm edge',0,4.68,4.15,10.15,.085,.09,light)
    for x in [-4.55,4.55]:block('Canopy beam',x,4.56,2.0,.18,.19,4.35,bronze);block('Canopy column',x,2.30,4.05,.24,4.60,.24,navy)
    for x in [-3,-1,1,3]:block('Canopy luminaire',x,4.64,2.0,.65,.06,.24,light)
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
            block('Interior timber fin',x*.985,2.5,z,.16,5,.12,oak)
    block('Back plaster wall',0,3.5,-18.5,25.8,7,.35,pale)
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
    for i in range(22):block('Reception rib',-7.52+i*.20,.61,-4.87,.085,1.04,.12,oaklight)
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
    def plant(x,z,scale=1):
        cylinder('Planter',x,.29*scale,z,.36*scale,.58*scale,bronze,.43*scale)
        cylinder('Soil',x,.585*scale,z,.35*scale,.04,dirt)
        cylinder('Plant stem',x,1.08*scale,z,.035*scale,1.05*scale,oak)
        for i in range(12):
            a=i*2.4;rad=.25+.08*(i%3);o=ball('Plant foliage',x+math.cos(a)*rad*scale,(.77+i*.10)*scale,z+math.sin(a)*rad*scale,.52*scale,.24*scale,.32*scale,random.choice(leaf));o.rotation_euler[2]=a
    for x,z in [(-7.5,-2.6),(7.1,-2.4),(-4.0,-10),(1.9,-9.8),(-3.3,-16.0),(3.2,-16.7),(-5.7,5.9),(5.7,5.9),(-10,8),(10,8)]:plant(x,z,1.1 if z<0 else 1.4)
    # brownstone rows flank entrance with stylized brick details and fire escapes
    for side in [-1,1]:
        for row in range(3):
            x=side*(18.5+row*6.8);ht=8.4+(row%2)*2
            block('Brownstone core',x,ht/2,-2.4,6.5,ht,7.8,brick[row])
            block('Brownstone cornice',x,ht+.15,1.61,6.85,.28,.52,brick[3])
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
        block('Tree planter',x,.13,z,1.8,.26,1.8,bronze);block('Tree soil',x,.28,z,1.55,.08,1.55,dirt)
        cylinder('Tree trunk',x,1.65,z,.115,2.75,oak,.06)
        for j in range(8):
            a=j*2.4;ball('Tree canopy',x+math.cos(a)*.64,2.6+random.random()*.75,z+math.sin(a)*.64,1.30,1.35,1.40,random.choice(leaf))
    # car silhouettes parked far aside crossing
    for x in [-9,10]:
        cube('Taxi body',x,.67,17.2,3.6,.75,1.53,taxi,.22)
        cube('Taxi cabin',x-.2,1.22,17.2,1.94,.77,1.43,blueglass,.20)
        cube('Taxi rooftop',x-.2,1.5,17.2,1.82,.13,1.43,taxi,.06)
        for z in [16.46,17.94]:
            for dx in [-1.05,1.05]:
                o=cylinder('Taxi wheel',x+dx,.38,z,.36,.20,black);o.rotation_euler[0]=math.pi/2
            cube('Bumper light',x+1.77,.7,z*.03+16.68,.08,.22,.30,warm,.03)
    save('hospital')
def doctor():
    reset()
    skin=mat('Skin warm chestnut','9f694c',.78);hair=mat('Hair','1c291f',.85);coat=mat('White lab cotton','e5e4ce',.7);seam=mat('Coat seams','c5d2ca');scrub=mat('Forest scrubs','1c6e61');pants=mat('Dark teal trousers','174c49');shoe=mat('Leather shoes','263535',.61);sole=mat('Shoe sole','9aa99a');badge=mat('Badge teal','2d7c72');gold=mat('Badge brass','deb16e');black=mat('Eyes','20332f')
    # Create true skeleton, single-bone weighted parts for a stylized rigid-segment character.
    arm_data=bpy.data.armatures.new('Doctor skeleton');rig=bpy.data.objects.new('DoctorRig',arm_data);bpy.context.collection.objects.link(rig);bpy.context.view_layer.objects.active=rig;rig.select_set(True);bpy.ops.object.mode_set(mode='EDIT')
    def bone(name,head,tail,parent=None):
        b=arm_data.edit_bones.new(name);b.head=P(*head);b.tail=P(*tail)
        if parent:b.parent=arm_data.edit_bones[parent]
        return b
    bone('Root',(0,0,0),(0,.20,0));bone('Spine',(0,.78,0),(0,1.49,0),'Root');bone('Head',(0,1.49,0),(0,2.05,0),'Spine')
    for name,sgn in [('L',-1),('R',1)]:
        bone('Hip_'+name,(.16*sgn,.81,0),(.16*sgn,.44,0),'Root')
        bone('Knee_'+name,(.16*sgn,.44,0),(.16*sgn,.11,0),'Hip_'+name)
        bone('UpperArm_'+name,(.40*sgn,1.43,0),(.43*sgn,1.12,0),'Spine')
        bone('Forearm_'+name,(.43*sgn,1.12,0),(.43*sgn,.82,0),'UpperArm_'+name)
    bpy.ops.object.mode_set(mode='OBJECT')
    def weight(o,b):
        bpy.context.view_layer.objects.active=o;o.select_set(True)
        bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
        vg=o.vertex_groups.new(name=b);vg.add(list(range(len(o.data.vertices))),1.0,'REPLACE')
        mod=o.modifiers.new('Character skeleton','ARMATURE');mod.object=rig
        o.parent=rig
        return o
    def c(n,x,y,z,w,h,d,m,b,bevel=.08):return weight(cube(n,x,y,z,w,h,d,m,bevel),b)
    def b(n,x,y,z,w,h,d,m,bn):return weight(ball(n,x,y,z,w,h,d,m),bn)
    # Rounded, proportionate, original character with coat folds and pockets.
    c('Body coat',0,1.17,0,.70,.70,.43,coat,'Spine',.14);c('Coat skirt',0,.87,0,.74,.37,.46,coat,'Spine',.12)
    c('Scrub opening',0,1.24,.225,.29,.52,.05,scrub,'Spine',.045)
    for s in [-1,1]:
        o=c('Coat lapel',s*.18,1.28,.253,.11,.50,.043,seam,'Spine',.022);o.rotation_euler[1]=s*.19
        c('Coat pocket',s*.22,.91,.246,.16,.15,.043,seam,'Spine',.024)
    c('ID badge',.22,1.31,.29,.15,.22,.035,badge,'Spine',.024);c('Badge clip',.22,1.43,.315,.12,.045,.028,gold,'Spine',.012)
    b('Neck',0,1.56,0,.24,.27,.23,skin,'Head')
    b('Head',0,1.83,0,.59,.68,.56,skin,'Head');b('Hair cap',0,2.03,-.035,.60,.30,.56,hair,'Head')
    for i in range(16):
        a=i*2.4;b('Hair curl',math.cos(a)*.22,2.12+math.sin(a)*.035,-.027+math.sin(a)*.20,.13,.14,.13,hair,'Head')
    for s in [-1,1]:
        b('Ear',s*.285,1.83,-.02,.13,.17,.12,skin,'Head');b('Eye',s*.10,1.86,.267,.053,.06,.03,black,'Head');c('Eyebrow',s*.1,1.925,.269,.09,.018,.022,hair,'Head',.007)
    b('Nose',0,1.81,.278,.10,.093,.095,skin,'Head');c('Mouth',0,1.727,.269,.10,.020,.021,mat('Lips','754f40'),'Head',.008)
    # Stethoscope using little linked dark tubing segments; chest piece.
    for i in range(11):
        a=math.pi*.2+i*.16*math.pi;b('Stethoscope tube',math.cos(a)*.17,1.43+math.sin(a)*.15,.271,.048,.048,.048,black,'Spine')
    b('Stethoscope head',.165,1.25,.30,.12,.12,.05,steel if False else gold,'Spine')
    for suff,sgn in [('L',-1),('R',1)]:
        x=sgn*.16
        c('Trouser thigh',x,.62,0,.255,.39,.29,pants,'Hip_'+suff,.10)
        c('Trouser calf',x,.29,0,.23,.35,.25,pants,'Knee_'+suff,.08)
        c('Leather shoe',x,.105,.08,.255,.19,.39,shoe,'Knee_'+suff,.09);c('Sole',x,.028,.08,.262,.06,.40,sole,'Knee_'+suff,.023)
        x=sgn*.43
        c('Coat upper sleeve',x,1.30,0,.25,.36,.26,coat,'UpperArm_'+suff,.11);c('Coat lower sleeve',x,.99,0,.222,.32,.23,coat,'Forearm_'+suff,.09);b('Hand',x,.80,0,.18,.19,.18,skin,'Forearm_'+suff)
    save('doctor')
if __name__=='__main__':
    hospital();doctor()
