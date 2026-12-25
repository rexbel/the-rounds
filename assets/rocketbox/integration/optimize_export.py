import bpy,os,collections,math,json,numpy as np
from mathutils import Vector,Matrix
R=os.path.dirname(os.path.abspath(__file__));os.makedirs(R+'/maps',exist_ok=True);s=bpy.context.scene;arm=bpy.data.objects['Bip01'];meshes=[o for o in s.objects if o.type=='MESH'];assert len(arm.data.bones)==80
# Delete unused material slots to avoid unneeded maps (do not change mesh face material semantics).
for o in meshes:
 for i in reversed(range(len(o.data.materials))):
  if not any(p.material_index==i for p in o.data.polygons):o.data.materials.pop(index=i)
# Clean stale imported empty texture links, specular set ordinary PBR, all live authored color+normal maps preserved.
mats=set(m for o in meshes for m in o.data.materials if m);converted={}
for m in mats:
 if not m.use_nodes:continue
 nt=m.node_tree;bs=nt.nodes.get('Principled BSDF')
 for n in list(nt.nodes):
  if n.type=='TEX_IMAGE' and (n.image is None or min(n.image.size)<=0):nt.nodes.remove(n)
 if m.name.startswith('Rocketbox'):
  if bs:
   for l in list(bs.inputs['Specular IOR Level'].links):nt.links.remove(l)
   for l in list(bs.inputs['Metallic'].links):nt.links.remove(l)
   bs.inputs['Metallic'].default_value=0.0
   bs.inputs['Specular IOR Level'].default_value=.35;bs.inputs['Roughness'].default_value=.7 if 'shoe' not in m.name.lower() else .57
 # Keep only graph reachable from actual output, remove unused nodes / dangling imported maps.
 output=next((n for n in nt.nodes if n.type=='OUTPUT_MATERIAL' and n.is_active_output),None);seen=set();q=[output] if output else []
 while q:
  n=q.pop()
  if n in seen:continue
  seen.add(n)
  for l in nt.links:
   if l.to_node==n:q.append(l.from_node)
 for n in list(nt.nodes):
  if n not in seen:nt.nodes.remove(n)
 for n in nt.nodes:
  if n.type!='TEX_IMAGE' or not n.image:continue
  im=n.image;key=im.name
  if im.size[0]<=256 and im.size[1]<=256:continue
  if key not in converted:
   w,h=im.size;target=1024 if max(w,h)>1024 else max(w,h);f=target/max(w,h);img=im.copy();img.scale(max(1,round(w*f)),max(1,round(h*f)))
   path=R+'/maps/'+''.join(c if c.isalnum() or c in '-_' else '_' for c in key)+'.jpg';img.filepath_raw=path;img.file_format='JPEG';img.save();new=bpy.data.images.load(path,check_existing=False);new.colorspace_settings.name=im.colorspace_settings.name;new.pack();converted[key]=new;print('PORTABLE JPEG',key,new.size[:],os.path.getsize(path))
  n.image=converted[key]
# Four-weight normalization and exact nonempty hierarchy. Remove unused orphaned datablocks only in study.
for o in meshes:
 assert o.parent==arm,(o.name,o.parent)
 weights=0;mx=0
 for v in o.data.vertices:
  p=sorted([(g.group,g.weight) for g in v.groups if g.weight>1e-8],key=lambda x:-x[1]);assert p,(o.name,v.index);keep=p[:4];tot=sum(w for _,w in keep)
  for idx,w in p[4:]:o.vertex_groups[idx].remove([v.index])
  for idx,w in keep:o.vertex_groups[idx].add([v.index],w/tot,'REPLACE');assert o.vertex_groups[idx].name in arm.data.bones
  mx=max(mx,len(keep));weights+=len(keep)
 o.data.calc_loop_triangles();print('SKIN',o.name,len(o.data.vertices),len(o.data.loop_triangles),'MAX',mx,'weights',weights)
 # If first UV texture slot glTF bind expects vertex colors, active skinTone is the actual material attribute.
 if o.data.color_attributes.get('skinTone'):
  o.data.color_attributes.active_color=o.data.color_attributes['skinTone']
for b in arm.pose.bones:b.matrix_basis=Matrix.Identity(4)
bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();stats={}
for o in meshes:
 ev=o.evaluated_get(dg);me=ev.to_mesh();v=np.array([list(ev.matrix_world@x.co) for x in me.vertices]);assert np.isfinite(v).all(),o.name;stats[o.name]={'count':len(v),'bounds':[v.min(0).tolist(),v.max(0).tolist()]};ev.to_mesh_clear()
print('REST STATS',json.dumps(stats))
for o in s.objects:o.select_set(o.type in {'MESH','ARMATURE','EMPTY'})
bpy.context.view_layer.objects.active=arm
s['Rocketbox source']='MIT Copyright 2020 Microsoft, commit 0943055db6ec570bcef9f2c8b41c9e5467c808f9. 03 authored coat/body and 04 actual trimmed V-neck torso; original CC0 approved hero face, generic badge. A-pose, 80 joints. Adapted original head/neck and texture, no runtime claim before independent tests.'
# Orphans purge cleans stale textures without deleting referenced data; actual original asset preserved separately.
bpy.data.orphans_purge(do_recursive=True);bpy.ops.wm.save_as_mainfile(filepath=R+'/playable-doctor-rocketbox.blend')
bpy.ops.export_scene.gltf(filepath=R+'/playable-doctor-rocketbox.glb',export_format='GLB',use_selection=True,export_yup=True,export_apply=False,export_animations=False,export_skins=True,export_def_bones=False,export_materials='EXPORT',export_image_format='AUTO',export_texcoords=True,export_normals=True,export_vertex_color='MATERIAL',export_all_vertex_colors=False)
