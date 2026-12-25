import bpy,os,math,collections,json
from mathutils import Vector,Matrix
R=os.path.dirname(os.path.abspath(__file__));s=bpy.context.scene;arm=bpy.data.objects['Bip01'];root=bpy.data.objects['Study height normalization'];body=next(o for o in s.objects if o.type=='MESH' and o.name.startswith('m153'))
# all bones original bind A pose; preserve structural hierarchy and local transforms.
for b in arm.pose.bones:b.matrix_basis=Matrix.Identity(4)
bpy.context.view_layer.update(); headparts=[o for o in s.objects if o.type=='MESH' and o!=body]
for o in headparts:
 world=o.matrix_world.copy();o.parent=None;o.matrix_world=world;bpy.context.view_layer.update()
 # Bake actual object transform into mesh geometry; preserve UV/color/topology and exact world coordinates.
 o.data.transform(world);o.matrix_world=Matrix.Identity(4)
 o.parent=root;o.matrix_parent_inverse=root.matrix_world.inverted();bpy.context.view_layer.update()
 o.vertex_groups.clear(); gh=o.vertex_groups.new(name='Bip01 Head');gn=o.vertex_groups.new(name='Bip01 Neck')
 for v in o.data.vertices:
  z=v.co.z;y=v.co.y
  # Face and all discrete eyes/brows/hair stay rigid to head; lower rear/underside neck blends to neck.
  t=1.0
  if o.name=='CC0 continuous head and fitted neck' and z<1.80:
   t=max(0,min(1,(z-1.745)/.055)); t=t*t*(3-2*t);t=max(t,.76 if y<-.075 else 0)
  if t>0:gh.add([v.index],t,'REPLACE')
  if t<1:gn.add([v.index],1-t,'REPLACE')
 m=o.modifiers.new('Rocketbox approved head skin','ARMATURE');m.object=arm;o.data.update()
# Normalized positive-weight body; no zero-sum vertices.
mat=body.data.materials[0];mat.name='Rocketbox authored white coat teal textile skin';body.data.materials[2].name='Rocketbox stethoscope';sole=mat.copy();sole.name='Rocketbox shoe sole';shoe=mat.copy();shoe.name='Rocketbox leather shoes';body.data.materials.append(sole);body.data.materials.append(shoe)
for p in body.data.polygons:
 if p.material_index!=0:continue
 zz=[(body.matrix_world@body.data.vertices[i].co).z for i in p.vertices]
 if max(zz)<.045:p.material_index=3
 elif max(zz)<.122:p.material_index=4
# Preserve normalized original body weights. 4 influences required by browser skinning; retain dominant four and normalize.
for o in [body,*headparts]:
 for v in o.data.vertices:
  pairs=sorted([(g.group,g.weight) for g in v.groups if g.weight>1e-8],key=lambda x:-x[1]); assert pairs,(o.name,v.index)
  keep=pairs[:4];total=sum(w for _,w in keep)
  for idx,w in pairs[4:]:o.vertex_groups[idx].remove([v.index])
  for idx,w in keep:o.vertex_groups[idx].add([v.index],w/total,'REPLACE')
# Move whole normalized hierarchy to positive exact ground, not rebase pelvis.
low=min((body.matrix_world@v.co).z for v in body.data.vertices);root.location.z-=low;bpy.context.view_layer.update()
print('GROUND OFFSET',-low,'ARM',len(arm.data.bones),'HEIGHT',max((o.matrix_world@v.co).z for o in [body,*headparts] for v in o.data.vertices),flush=True)
print('SOLE MATS',collections.Counter(p.material_index for p in body.data.polygons),flush=True)
# Exclude non-character extras, preserve source armature and body hierarchy.
for o in bpy.context.scene.objects:o.select_set(o.type in {'MESH','ARMATURE','EMPTY'})
bpy.context.view_layer.objects.active=arm
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(R,'runtime-draft.blend'))
bpy.ops.export_scene.gltf(filepath=os.path.join(R,'playable-doctor-rocketbox-draft.glb'),export_format='GLB',use_selection=True,export_yup=True,export_apply=False,export_animations=False,export_skins=True,export_def_bones=False,export_materials='EXPORT',export_image_format='AUTO',export_texcoords=True,export_normals=True,export_vertex_color='MATERIAL',export_all_vertex_colors=False)
