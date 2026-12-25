import bpy,bmesh,os,math,numpy as np,collections
from mathutils import Vector,Matrix
R=os.path.dirname(os.path.abspath(__file__));S=os.environ['ROCKETBOX_STUDY_ROOT'];body=next(o for o in bpy.context.scene.objects if o.type=='MESH' and o.name.startswith('m153'));arm=bpy.data.objects['Bip01'];m=body.data.materials[0];uv=body.data.uv_layers.active.data;source=bpy.data.images.load(S+'/source/Assets/Avatars/Professions/Medical_Male_03/Textures/m153_body_color.tga',check_existing=False);w,h=source.size;src=np.empty(w*h*4,np.float32);source.pixels.foreach_get(src);src=src.reshape(h,w,4)
# Identify actual modeled shirt/collar/tie UV regions, not the coat's white faces. Remove inner garment triangles only.
sel=[];world=body.matrix_world.copy()
for p in body.data.polygons:
 if p.material_index!=0:continue
 c=sum((world@body.data.vertices[i].co for i in p.vertices),Vector())/len(p.vertices); u=sum((uv[i].uv for i in p.loop_indices),Vector((0,0)))/len(p.loop_indices); U,V=u
 if not(abs(c.x)<.155 and c.y<.006 and 1.105<c.z<1.861):continue
 rgb=src[int(np.clip(V,0,.9999)*h),int(np.clip(U,0,.9999)*w),:3];r,g,b=rgb
 shirt=(b>r*1.10 and g>r*1.06 and .25<U<.75 and .24<V<.64)
 tie=(.36<U<.64 and V<.145 and abs(c.x)<.07)
 if shirt or tie:sel.append(p.index)
print('Removed 03 inner-shirt/tie polygons',len(sel),flush=True);assert len(sel)>50
bm=bmesh.new();bm.from_mesh(body.data);bm.faces.ensure_lookup_table();bmesh.ops.delete(bm,geom=[bm.faces[i] for i in sel],context='FACES');bm.to_mesh(body.data);bm.free();body.data.update()
# Exact donor04 texture and torso front geometry; same actual skeleton and local mesh coordinates. Cut only hidden side/back region.
with bpy.data.libraries.load(S+'/donor-04.blend',link=False) as (a,b):b.objects=[n for n in a.objects if n.startswith('m162_hipoly')]
patch=b.objects[0];bpy.context.scene.collection.objects.link(patch);patch.parent=arm;patch.parent_type='OBJECT';patch.matrix_world=world;patch.name='Rocketbox 04 authored scrub front under coat';
for mod in patch.modifiers:
 if mod.type=='ARMATURE':mod.object=arm
bpy.context.view_layer.update();sel=[]
for p in patch.data.polygons:
 vs=[patch.matrix_world@patch.data.vertices[i].co for i in p.vertices];c=sum(vs,Vector())/len(vs)
 # keep donor V-neck torso and tiny exposed upper chest skin, not cap/mask, arms, trousers or duplicate head
 keep=p.material_index in (0,1) and abs(c.x)<.195 and c.y<-.025 and 1.075<c.z<1.795 and max(v.z for v in vs)<1.827 and max(abs(v.x) for v in vs)<.255
 if keep:sel.append(p.index)
print('Kept source 04 front torso faces',len(sel),flush=True);assert len(sel)>90
bm=bmesh.new();bm.from_mesh(patch.data);bm.faces.ensure_lookup_table();bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.index not in set(sel)],context='FACES');bm.to_mesh(patch.data);bm.free();patch.data.update()
# Recolor actual 04 exposed chest skin to match approved head; texture still from authored 04, garment unchanged.
for i,mat in enumerate(patch.data.materials):
 if i==0:mat.name='Rocketbox 04 teal V-neck scrub cloth'
 elif i==1:mat.name='Rocketbox 04 chest skin adapted'
 elif i==2:mat.name='Rocketbox 04 unused protection'
 if i==1:
  nt=mat.node_tree; bs=nt.nodes.get('Principled BSDF'); base=bs.inputs['Base Color'];
  for l in list(base.links):nt.links.remove(l)
  base.default_value=(.145,.056,.029,1)
# Replace donor badge photo by remove small disconnected components actual front chest (separate mesh islands but same mesh).
# Restore the untouched source texture from repaired study prior accidental pixel patch, then derive actual badge neutral surface by face subset.
# Existing body texture embedded; generic badge removed geometrically rather than blanking wrong UV.
bm=bmesh.new();bm.from_mesh(body.data);bm.verts.ensure_lookup_table();rem=set(bm.verts);comps=[]
while rem:
 v=rem.pop();q=[v];c={v}
 while q:
  u=q.pop()
  for e in u.link_edges:
   v=e.other_vert(u)
   if v in rem:rem.remove(v);q.append(v);c.add(v)
 comps.append(c)
small=[]
for c in comps:
 pts=[world@v.co for v in c];center=sum(pts,Vector())/len(pts)
 if len(c)<60 and .08<center.x<.21 and 1.40<center.z<1.59 and center.y<-.07:small.extend(c)
print('Original portrait badge vertices removed:',len(small),flush=True)
if small:bmesh.ops.delete(bm,geom=small,context='VERTS')
bm.to_mesh(body.data);bm.free();body.data.update()
# Re-use the exact generic original hero badge objects (no portrait likeness) with their actual transform and bind to Spine2.
ref=os.environ['ROCKETBOX_ORIGINAL_HERO']
with bpy.data.libraries.load(ref,link=False) as (a,b):b.objects=[n for n in a.objects if n.startswith(('Hospital ID cream badge','ID teal header','ID generic portrait head','ID generic portrait jacket','ID photo field','ID graphic data stripe','Brass ID clip'))]
refs=__import__('json').load(open(S+'/hero-transforms.json'))
for o in b.objects:
 bpy.context.scene.collection.objects.link(o);mw=Matrix(refs[o.name]);o.parent=None;o.matrix_world=mw
 # exact original geometry shifted slightly forward to clear authored coat, and 2cm higher
 mw.translation+=Vector((-.015,-.022,.025));o.matrix_world=mw;o.data.transform(mw);o.matrix_world=Matrix.Identity(4);o.parent=arm;o.matrix_parent_inverse=arm.matrix_world.inverted();o.matrix_world=Matrix.Identity(4)
 for mod in list(o.modifiers):
  if mod.type=='ARMATURE':o.modifiers.remove(mod)
 o.vertex_groups.clear();g=o.vertex_groups.new(name='Bip01 Spine2');g.add(list(range(len(o.data.vertices))),1,'REPLACE');mod=o.modifiers.new('Rocketbox badge skin','ARMATURE');mod.object=arm
# Set parent directly arm for all skinning meshes, preserving world transforms (fix exporter warnings).
for o in list(bpy.context.scene.objects):
 if o.type!='MESH':continue
 mw=o.matrix_world.copy();o.parent=arm;o.parent_type='OBJECT';o.matrix_world=mw
 for v in o.data.vertices:
  pairs=sorted([(g.group,g.weight) for g in v.groups if g.weight>1e-8],key=lambda t:-t[1]);assert pairs,(o.name,v.index)
  keep=pairs[:4];total=sum(w for _,w in keep)
  for idx,w in pairs[4:]:o.vertex_groups[idx].remove([v.index])
  for idx,w in keep:o.vertex_groups[idx].add([v.index],w/total,'REPLACE')
bpy.context.view_layer.update();bpy.ops.wm.save_as_mainfile(filepath=R+'/garment-candidate.blend')
