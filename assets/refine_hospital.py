# Generate the Blue Hour authoring source from the retained V2 source.
# This script is not required to render the app; build_hospital_v3.py is standalone.
from pathlib import Path
p=Path(__file__).parent
s=(p/'build_models.py').read_text().split('def doctor():')[0]
s=s.replace("def save(name):\n    flush();bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT,name+'.blend'),compress=True)\n    bpy.ops.export_scene.gltf(filepath=os.path.join(MODELS,name+'.glb'),export_format='GLB',export_animations=False,export_materials='EXPORT',export_yup=True)", '''def save(name):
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
    bpy.ops.export_scene.gltf(filepath=os.path.join(MODELS,name+'.glb'),export_format='GLB',export_animations=False,export_materials='EXPORT',export_yup=True)''')
s=s.replace("concrete=mat('Stone · cool limestone','8c9b99'); limestone=mat('Ivory limestone','c6bdab'); pale=mat('Warm plaster','d4c8ad')", "concrete=mat('Stone · cool limestone','74838a',.39,.06); limestone=mat('Ivory limestone','b7afa1',.68); pale=mat('Warm plaster','c6bca9',.77)")
s=s.replace("dark=mat('Asphalt','26343c',.86); grout=mat('Tile joints','526b71')", "dark=mat('Asphalt','202d35',.49,.07); grout=mat('Tile joints','42535a',.77)")
s=s.replace("bronze=mat('Brushed brass','ad8050',.35,.6); oak=mat('American walnut','7b5433',.55); oaklight=mat('Timber highlight','b08151')", "bronze=mat('Brushed brass','b18a53',.32,.55); oak=mat('American walnut','66472f',.55); oaklight=mat('Timber highlight','a98155')")
s=s.replace("leaf=[mat('Leaf '+str(i),c) for i,c in enumerate(['366443','437954','638b5a','315544'])]", "leaf=[mat('Leaf '+str(i),c,.67) for i,c in enumerate(['29483c','41664b','658451','385845','8d7750','626c3d'])]")
s=s.replace("for x in range(-21,22,2):\n        for z in range(1,15,2):\n            block('Pavement tile',x,.035,z,1.965,.075,1.965,random.choice([concrete,concrete,tileC]))", '''pavers=[mat('Bluestone pavers '+str(i),c,.32+i*.035,.04) for i,c in enumerate(['596b76','687984','526570','7b8588','606e78','707d82'])]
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
    for x in [-3.2,3.2]:block('Tactile threshold',x,.083,1.1,1.04,.01,.21,bronze)''')
s=s.replace("block('Canopy',0,4.82,2.0,10.2,.27,4.4,navy)","cube('Sculpted bronze canopy',0,4.82,2.0,10.2,.27,4.4,navy,.13)")
s=s.replace("block('Portal sign band',0,5.55,.27,5.7,1.5,.6,navy)","cube('Brass framed portal sign',0,5.55,.27,5.7,1.5,.6,navy,.14);block('Raised sign trim',0,4.89,.59,5.5,.045,.05,bronze);block('Raised sign trim',0,6.21,.59,5.5,.045,.05,bronze)")
s=s.replace("for x in [-3,-1,1,3]:block('Canopy luminaire',x,4.64,2.0,.65,.06,.24,light)","for x in [-3,-1,1,3]:\n        cylinder('Recessed amber downlight',x,4.65,2.0,.14,.06,light);cylinder('Downlight brass surround',x,4.69,2.0,.20,.055,bronze)\n    for x in [-4.55,4.55]:\n        block('Canopy bronze inset',x,2.3,4.19,.07,4.50,.035,bronze);block('Column base',x,.17,4.05,.29,.34,.29,bronze)")
s=s.replace("block('Hospital wing',cx,4.35,-1.0,10.4,8.7,1.7,limestone)","""block('Hospital wing',cx,4.35,-1.0,10.4,8.7,1.7,limestone)
        # Carved spandrel courses and a warm masonry inset read from the sidewalk.
        for j in range(16):block('Stone coursing seam',cx,.55+j*.50,-.13,10.38,.018,.030,concrete)
        for col in range(6):
            xx=cx-5.02+col*2.02
            block('Pilaster engaged limestone',xx,4.15,.06,.15,8.28,.22,limestone)
            block('Pilaster bronze reveal',xx+.087,4.15,.175,.027,8.25,.026,bronze)
        for yy in [.75,3.55,6.15,8.48]:block('Limestone cornice',cx,yy,.11,10.42,.14,.15,limestone)""")
s=s.replace("block('Window glass',x,y,.12,1.48,1.48,.04,random.choices([blueglass,dim,warm,cold],[6,2,2,1])[0])", """window_mat=random.choices([blueglass,dim,warm,cold],[5,3,3,1])[0]
                block('Window glass',x,y,.12,1.48,1.48,.04,window_mat)
                # Mullions and interior blinds provide readable depth instead of flat neon rectangles.
                block('Horizontal bronze sash',x,y+.44,.166,1.50,.038,.045,bronze)
                if window_mat==warm or window_mat==dim:
                    for v in range(5):block('Window shade slat',x,y+.13+v*.105,.152,1.33,.023,.013,oaklight)
                block('Stone window reveal L',x-.82,y,.10,.075,1.76,.12,limestone);block('Stone window reveal R',x+.82,y,.10,.075,1.76,.12,limestone)""")
# Vary interior wall materials, use long carved timber fins with grooves and built-in wall trim.
s=s.replace("block('Interior timber fin',x*.985,2.5,z,.16,5,.12,oak)", "block('Interior timber fin',x*.985,2.5,z,.16,5,.12,oak);block('Brass dividing seam',x*.978,2.5,z,.026,4.98,.065,bronze)")
s=s.replace("block('Back plaster wall',0,3.5,-18.5,25.8,7,.35,pale)","""block('Back plaster wall',0,3.5,-18.5,25.8,7,.35,pale)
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
        for v in [-1,1]:cylinder('Suspension rod',v*rad*.68,(cy+6.42)/2,cz,.013,6.42-cy,steel)""")
s=s.replace("for i in range(22):block('Reception rib',-7.52+i*.20,.61,-4.87,.085,1.04,.12,oaklight)", """for i in range(34):block('Reception fluted walnut',-7.60+i*.132,.61,-4.89,.052,1.04,.09,oaklight)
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
    for j in range(3):cylinder('Reception pen',-7.23+j*.05,1.61,-5.41,.009,.22,navy)""")
# Replace floating sphere plants with individually bent leaves and stems.
a=s.index('    def plant(');b=s.index('    for x,z in [(-7.5',a)
s=s[:a]+'''    def branch(a,b,r,m):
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
    '''+s[b:]
# Need indentation on for following cut: inserted 4 spaces end + original 4 spaces -> 8; fix.
s=s.replace('        for x,z in [(-7.5,-2.6)', '    for x,z in [(-7.5,-2.6)')
# Architectural scale on surrounding brownstones: steps, trim and stoops are outside movement boundary.
s=s.replace("block('Brownstone cornice',x,ht+.15,1.61,6.85,.28,.52,brick[3])", """block('Brownstone cornice',x,ht+.15,1.61,6.85,.28,.52,brick[3])
            # Articulated base, stoop, blackened iron rail and narrow townhouse portal.
            block('Brownstone rusticated base',x,.42,1.61,6.5,.84,.22,brick[(row+2)%5])
            block('Brownstone portal',x,.99,1.87,1.15,1.97,.24,oak)
            block('Portal recessed glass',x,1.51,2.01,.75,.68,.045,blueglass)
            for step in range(5):block('Stone stoop tread',x,.10+step*.12,2.75-step*.19,1.67,.20,.39,limestone)
            for sgn in [-1,1]:
                for q in range(4):block('Stoop iron rail',x+sgn*.85,.55+q*.10,2.75-q*.2,.046,.93,.048,navy)
                block('Door frame',x+sgn*.65,1.10,2.00,.10,2.2,.16,limestone)""")
# Add branch architecture and leaf clusters, no huge sphere foliage.
a=s.index('    for x,z in [(-12,5)');b=s.index('    # car silhouettes',a)
s=s[:a]+'''    for x,z in [(-12,5),(12,5),(-8,11.5),(8,11.5)]:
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
    '''+s[b:]
s=s.replace("    # car silhouettes parked far aside crossing", "    # car silhouettes parked far aside crossing")
# Richer taxi forms and sidewalk details outside walking route.
s=s.replace("cube('Taxi rooftop',x-.2,1.5,17.2,1.82,.13,1.43,taxi,.06)", """cube('Taxi rooftop',x-.2,1.5,17.2,1.82,.13,1.43,taxi,.06)
        cube('Taxi roof sign',x-.12,1.68,17.2,.62,.19,.34,warm,.05)
        for sx in [-1,1]:
            cube('Taxi bumper',x+sx*1.75,.45,17.2,.13,.17,1.43,black,.04)
            for zz in [-.53,.53]:cube('Car marker light',x+sx*1.81,.75,17.2+zz,.06,.21,.33,red if sx<0 else light,.035)
        for ss in [-1,1]:
            for ux in [-.9,.24]:block('Taxi door handle',x+ux,.89,17.2+ss*.77,.22,.046,.035,steel)
            block('Taxi belt trim',x,.94,17.2+ss*.77,2.20,.035,.045,black)""")
# Add scene metadata for later runtime area refactor, non-renderable Blender empties.
s=s.replace("    save('hospital')", """    # Original authoring metadata; safe interaction points coincide with proven route.
    for name,loc in [('refArrival',(0,.08,9.8)),('refDoor',(0,.08,-1.2)),('refReception',(-3.45,.08,-3.80)),('refEnlace',(6.50,.08,-10.82)),('refCareWing',(6.5,.08,-7.4))]:
        o=bpy.data.objects.new(name,None);o.empty_display_type='PLAIN_AXES';o.location=P(*loc);bpy.context.collection.objects.link(o)
    save('hospital')""")
s+='\nif __name__=="__main__": hospital()\n'
(p/'build_hospital_v3.py').write_text(s)
