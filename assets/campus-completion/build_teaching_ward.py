import bpy,bmesh,math,os,json,numpy as np
from mathutils import Vector,Matrix
R=os.path.dirname(os.path.abspath(__file__));bpy.ops.wm.read_factory_settings(use_empty=True)
def P(x,y,z):return Vector((x,-z,y))
def lin(v):return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
def rgb(s):return tuple(lin(int(s[i:i+2],16)/255) for i in (0,2,4))
def mat(n,c,rough=.72,metal=0,emit=0):
 m=bpy.data.materials.new(n);m.use_nodes=True;bs=m.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=(*rgb(c),1);bs.inputs['Roughness'].default_value=rough;bs.inputs['Metallic'].default_value=metal
 if emit:bs.inputs['Emission Color'].default_value=(*rgb(c),1);bs.inputs['Emission Strength'].default_value=emit
 return m
def cube(n,x,y,z,w,h,d,m,b=.02):
 bpy.ops.mesh.primitive_cube_add(size=1,location=P(x,y,z));o=bpy.context.object;o.name=n;o.scale=(w,d,h);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(m)
 if b:mod=o.modifiers.new('Rounded clinical edges','BEVEL');mod.width=min(b,w/4,h/4,d/4);mod.segments=3;bpy.ops.object.modifier_apply(modifier=mod.name)
 for p in o.data.polygons:p.use_smooth=True
 mod=o.modifiers.new('Weighted normals','WEIGHTED_NORMAL');return o
def cyl(n,x,y,z,r,d,m,axis='Z'):
 bpy.ops.mesh.primitive_cylinder_add(vertices=24,radius=r,depth=d,location=P(x,y,z));o=bpy.context.object;o.name=n;o.data.materials.append(m)
 if axis=='front':o.rotation_euler[0]=math.pi/2
 if axis=='side':o.rotation_euler[1]=math.pi/2
 for p in o.data.polygons:p.use_smooth=True
 return o
def text(n,t,x,y,z,size,m,side=False):
 c=bpy.data.curves.new(n,'FONT');c.body=t;c.align_x='CENTER';c.align_y='CENTER';c.size=size;c.resolution_u=2;c.extrude=0;o=bpy.data.objects.new(n,c);bpy.context.collection.objects.link(o);o.location=P(x,y,z);o.rotation_euler=(math.pi/2,0,math.pi/2 if side else 0);c.materials.append(m);bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.convert(target='MESH');o.select_set(False);return o
# Actual CC0 adjustable bed, preserve generator's separately articulated backrest, chassis, side rails and controls.
bpy.ops.import_scene.gltf(filepath=R+'/source/grab3d-hospital-bed-light.glb');donors=[o for o in bpy.context.scene.objects if o.type=='MESH'];bedroot=next(o for o in bpy.context.scene.objects if o.type=='EMPTY' and o.parent is None)
# Color atlas adaptation: replace pastel mint and pink with quieter clinical sage/teal, blue with pale blue-grey, preserve source texture values/details.
for m in {m for o in donors for m in o.data.materials}:
 nt=m.node_tree;bs=nt.nodes.get('Principled BSDF');n=next(l.from_node for l in nt.links if l.to_node==bs and l.to_socket.name=='Base Color');src=n.image;w,h=src.size;px=np.empty(w*h*4,np.float32);src.pixels.foreach_get(px);px=px.reshape(h,w,4);orig=px[:,:,:3].copy();r,g,b=orig.transpose(2,0,1);avg=np.mean(orig,axis=2);mint=(g>r+.07)&(b>r+.025)&(g>b+.025)&(avg>.3);pink=(r>g+.075)&(r>b+.045)&(g>.38)&(avg>.45);blue=(b>r+.09)&(g>r+.03)&(avg>.30);pix=orig.copy()
 for mask,target,div in [(mint,[.40,.52,.51],.72),(pink,[.29,.43,.45],.68),(blue,[.62,.72,.74],.64)]:
  new=np.clip(avg[:,:,None]/div*np.array(target),0,1);pix[mask]=new[mask]
 if 'body_pbr' in m.name:
  # Removed physical emblem left a circular baked color shadow on actual mint footboard atlas island; blend same material nearby.
  gy,gx=np.mgrid[0:h,0:w];U=gx/(w-1);V=1-gy/(h-1);dist=np.sqrt(((U-.562)/.029)**2+((V-.785)/.029)**2);mask=np.clip((1.13-dist)/.23,0,1);sample=(U>.53)&(U<.595)&(V>.817)&(V<.846);tone=np.median(pix[sample],axis=0);pix=pix*(1-mask[:,:,None])+tone*mask[:,:,None]
 px[:,:,:3]=pix;im=bpy.data.images.new('Ward '+m.name+' recolored source atlas',width=w,height=h,alpha=True);im.colorspace_settings.name='sRGB';im.pixels.foreach_set(px.ravel());im.update();im.pack();n.image=im;m.name='Teaching ward '+m.name
 print('Bed atlas masks',m.name,int(mint.sum()),int(pink.sum()),int(blue.sum()))
# Remove actual detached decorative footboard emblem only, verified its x>1.092 bounds and distinct island geometry.
body=next(o for o in donors if o.name.endswith('_body'));bm=bmesh.new();bm.from_mesh(body.data);bm.verts.ensure_lookup_table();delete=[v for v in bm.verts if (body.matrix_world@v.co).x>1.0915 and .53<(body.matrix_world@v.co).z<.75 and -.081<(body.matrix_world@v.co).y<.127];assert len(delete)>50;print('Removed emblem vertices',len(delete));bmesh.ops.delete(bm,geom=delete,context='VERTS');bm.to_mesh(body.data);bm.free();body.data.update()
# Cloth material uses real ambientCG CC0 woven fabric normal; applied only to actual blanket faces and curtain.
normal_src=bpy.data.images.load(R+'/source/Fabric036_1K-JPG_NormalGL.jpg');normal_src.colorspace_settings.name='Non-Color';normal_src.scale(512,512);normal_src.pack()
linen=mat('Teaching ward CC0 woven teal linen','49696b',.88,0);nt=linen.node_tree;bs=nt.nodes.get('Principled BSDF');tx=nt.nodes.new('ShaderNodeTexImage');tx.image=normal_src;nm=nt.nodes.new('ShaderNodeNormalMap');nm.inputs['Strength'].default_value=.25;nt.links.new(tx.outputs['Color'],nm.inputs['Color']);nt.links.new(nm.outputs['Normal'],bs.inputs['Normal'])
body.data.materials.append(linen);uv=body.data.uv_layers.active.data;count=0
# Existing donor blanket exact geometry: folded components x .5111.. .931, z .662.. .756; select all verts in isolated size range.
for p in body.data.polygons:
 v=[body.matrix_world@body.data.vertices[i].co for i in p.vertices]
 if min(x.x for x in v)>.508 and max(x.x for x in v)<.934 and min(x.z for x in v)>.6605 and max(x.z for x in v)<.758 and max(abs(x.y) for x in v)<.50:
  p.material_index=len(body.data.materials)-1;count+=1
  for i in p.loop_indices:
   pt=body.matrix_world@body.data.vertices[body.data.loops[i].vertex_index].co;uv[i].uv=((pt.x-.51)*3,pt.y*3)
print('Actual blanket triangles woven material',count);assert count>50
# Subtle drape deformation of actual blanket geometry only, retain source seams and corners (no new generic cloth model).
ids={i for p in body.data.polygons if p.material_index==len(body.data.materials)-1 for i in p.vertices};inv=body.matrix_world.inverted()
for i in ids:
 v=body.data.vertices[i];q=body.matrix_world@v.co;f=math.sin(math.pi*max(0,min(1,(q.x-.51)/.42)))**2; q.z+=.008*f*math.cos(q.y*21)+.004*f*math.sin(q.y*39+q.x*8);v.co=inv@q
body.data.update();bedroot.name='Teaching ward CC0 bed root';bedroot.matrix_world=Matrix.Translation(P(10.16,.08,-16.38))@Matrix.Rotation(-math.pi/2,4,'Z')@Matrix.Scale(1.18,4);bpy.context.view_layer.update()
# Original replacement continuous soft pleated privacy fabric within exact old folded curtain collision proxy.
curtain=mat('Teaching ward CC0 woven privacy textile','819c96',.90,0);nt=curtain.node_tree;bs=nt.nodes.get('Principled BSDF');tx=nt.nodes.new('ShaderNodeTexImage');tx.image=normal_src;nm=nt.nodes.new('ShaderNodeNormalMap');nm.inputs['Strength'].default_value=.22;nt.links.new(tx.outputs['Color'],nm.inputs['Color']);nt.links.new(nm.outputs['Normal'],bs.inputs['Normal'])
vs=[];faces=[];NX=65;NZ=25;X0=7.705;X1=8.255
for j in range(NZ):
 t=j/(NZ-1)
 for i in range(NX):
  u=i/(NX-1);x=X0+(X1-X0)*u;depth=.042*math.sin(u*math.tau*6+.3*t)+.012*math.sin(u*math.tau*2+t*2);height=.96+t*1.88+.014*math.cos(u*math.tau*6)*(1-t);vs.append(P(x,height,-14.29+depth))
for j in range(NZ-1):
 for i in range(NX-1):a=j*NX+i;faces.append((a,a+1,a+NX+1,a+NX))
me=bpy.data.meshes.new('Actual gathered fabric surface');me.from_pydata(vs,[],faces);me.update();ob=bpy.data.objects.new('Teaching ward folded privacy curtain',me);bpy.context.collection.objects.link(ob);me.materials.append(curtain);u=me.uv_layers.new(name='UVMap');
for p in me.polygons:
 p.use_smooth=True
 for i in p.loop_indices:v=me.loops[i].vertex_index;u.data[i].uv=(v%NX/(NX-1)*1.6,v//NX/(NZ-1)*4)
bpy.context.view_layer.objects.active=ob;ob.select_set(True);mod=ob.modifiers.new('Fabric edge thickness','SOLIDIFY');mod.thickness=.002;bpy.ops.object.modifier_apply(modifier=mod.name);ob.select_set(False)
# Detailed clinical fixtures, all within the existing headwall/sink/equipment footprints. No patient or device reading claims.
white=mat('Teaching ward matte clinical enamel','d5ded6',.72);dark=mat('Teaching ward dark graphite polymer','303f43',.68);sage=mat('Teaching ward muted teal signage enamel','265656',.67);steel=mat('Teaching ward satin brushed steel','a9b4ae',.4,.72);rubber=mat('Teaching ward black elastomer','273237',.78);cream=mat('Teaching ward warm white lettering','f1ebd9',.75);opal=mat('Teaching ward warm opal task light','fff0d4',.45,0,2.0)
# Existing service strip retained. Add physically flush rail and recessed outlet accents on its visible face.
cube('Teaching ward bedhead service rail',10.16,1.815,-17.782,2.84,.205,.038,white,.014)
for dx in [-1.08,-.78,.82,1.08]:
 x=10.16+dx;cyl('Teaching ward recessed socket surround',x,1.82,-17.754,.049,.021,steel,'front');cyl('Teaching ward dark socket insert',x,1.82,-17.741,.028,.014,dark,'front')
cube('Teaching ward generic call plate',10.16+.47,1.82,-17.752,.14,.12,.022,white,.012);cyl('Teaching ward generic call button',10.16+.47,1.82,-17.736,.030,.015,sage,'front');
cube('Teaching ward shielded task light aluminium frame',10.16,2.36,-17.768,2.04,.112,.09,steel,.023);cube('Teaching ward warm task light diffuser',10.16,2.35,-17.712,1.96,.071,.027,opal,.013)
# Keep screen blank; a small inactive standby indicator and physical bezel keys are nonclinical.
for i in range(3):cube('Teaching ward monitor bezel keys',8.75+i*.065,1.696,-17.140,.035,.016,.012,rubber,.003)
cube('Teaching ward monitor standby indicator',9.095,1.696,-17.14,.024,.013,.013,sage,.004)
# Existing basin footprint retained; refined physical chrome fixture cap and separate cold/warm-neutral lever.
cyl('Teaching ward sink faucet base collar',8.28,1.018,-13.44,.044,.018,steel);cube('Teaching ward faucet lever',8.28,1.263,-13.35,.105,.023,.038,steel,.009)
# Existing sign plaque relettered, physically correct scale, original door anchor/proxy remains.
text('Teaching ward doorway lettering','02  TEACHING WARD',10.40,3.075,-12.542,.112,cream)
text('Teaching ward doorway context','SYNTHETIC CARE EXHIBIT',10.40,2.952,-12.542,.055,cream)
# Small actual plaque on west wall, within wall thickness except ~3cm trim; facing actual aisle +X. No new floor obstacles.
cube('Crowd Dx wall exhibit plaque',7.825,1.64,-15.85,.07,.46,1.02,sage,.018)
text('Crowd Dx plaque title','CROWD DX',7.865,1.72,-15.85,.12,cream,side=True)
text('Crowd Dx plaque subtitle','DIAGNOSTIC COLLABORATION',7.866,1.57,-15.85,.046,cream,side=True)
for name,coords in [('refCrowdDx',(9.25,.08,-14.25)),('refCrowdDxSign',(7.87,1.64,-15.85))]:o=bpy.data.objects.new(name,None);o.location=P(*coords);o.rotation_euler[2]=math.pi/2 if name.endswith('Sign') else 0;bpy.context.collection.objects.link(o)
# All new donor/room meshes selected; precise authored geometry within accepted footprints. No scene lights or camera in export.
for o in bpy.context.scene.objects:o.select_set(o.type in {'MESH','EMPTY'})
bpy.context.view_layer.update();print('Bed actual bounds',[[min((o.matrix_world@v.co)[i] for o in donors for v in o.data.vertices),max((o.matrix_world@v.co)[i] for o in donors for v in o.data.vertices)]for i in range(3)])
bpy.ops.wm.save_as_mainfile(filepath=R+'/teaching-ward-details.blend')
# Runtime-only batch small fixtures by material after saving editable named source.
from collections import defaultdict
fixture_groups=defaultdict(list)
for o in list(bpy.context.scene.objects):
 if o.type=='MESH' and o.name.startswith('Teaching ward ') and not any(x in o.name for x in ('folded privacy curtain','doorway lettering','doorway context')) and len(o.data.materials)==1:
  fixture_groups[o.data.materials[0].name].append(o)
for matname,group in fixture_groups.items():
 if len(group)<2:continue
 bpy.ops.object.select_all(action='DESELECT')
 for o in group:
  bpy.context.view_layer.objects.active=o;o.select_set(True)
  for mod in list(o.modifiers):
   if mod.type=='WEIGHTED_NORMAL':bpy.ops.object.modifier_apply(modifier=mod.name)
  o.select_set(False)
 for o in group:o.select_set(True)
 bpy.context.view_layer.objects.active=group[0];bpy.ops.object.join();bpy.context.object.name='Teaching ward fixture batch '+matname
for o in bpy.context.scene.objects:o.select_set(o.type in {'MESH','EMPTY'})
bpy.ops.export_scene.gltf(filepath=R+'/teaching-ward-details.glb',export_format='GLB',use_selection=True,export_yup=True,export_animations=False,export_apply=True,export_materials='EXPORT',export_image_format='AUTO',export_vertex_color='MATERIAL')
