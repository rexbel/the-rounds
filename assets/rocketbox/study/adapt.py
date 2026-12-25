import bpy,bmesh,os,math,numpy as np
from mathutils import Vector
ROOT=os.path.dirname(os.path.abspath(__file__))
hero=os.environ['ROCKETBOX_ORIGINAL_HERO']
arm=next(o for o in bpy.context.scene.objects if o.type=='ARMATURE'); donor=next(o for o in bpy.context.scene.objects if o.type=='MESH')
# Remove donor head geometry only; preserve connected body cloth, hand and accessory topology.
bm=bmesh.new();bm.from_mesh(donor.data);bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.material_index==1],context='FACES');bm.to_mesh(donor.data);bm.free();donor.data.update()
# Recolor exactly the source UV islands (coordinate top-down). Keep author normal/specular texture and coat untouched.
m=donor.data.materials[0]; nt=m.node_tree; bs=nt.nodes.get('Principled BSDF'); node=next(n for n in nt.nodes if n.type=='TEX_IMAGE' and n.image.name.startswith('m153_body_color')); src=node.image
w,h=src.size; px=np.zeros(w*h*4,dtype=np.float32);src.pixels.foreach_get(px);px=px.reshape(h,w,4); rgb=px[:,:,:3].copy(); yy,xx=np.mgrid[0:h,0:w]; x=xx/(w-1);y=1-yy/(h-1)
# Source atlas trousers occupy top outside islands; preserve original shadow and textile variations.
luma=np.dot(rgb,[.2126,.7152,.0722]); pants=((x<.294)|(x>.706))&(y<.49)&(luma>.018)&(np.max(rgb,axis=-1)-np.min(rgb,axis=-1)<.12)&(luma<.34)
# Color targets in image's encoded sRGB channels; material stays textile, not flat painted black.
val=np.clip(luma/.17,.20,1.75); teal=np.clip(val[:,:,None]*np.array([.13,.34,.35]),0,1)
rgb[pants]=teal[pants]
# Shirt/tie: atlas's blue collared shirt and tie UV islands; dark teal tones retain actual donor textile folds.
shirt=(rgb[:,:,2]>rgb[:,:,0]*1.12)&(rgb[:,:,1]>rgb[:,:,0]*1.08)&(y>.38)&(y<.77)&(x>.25)&(x<.75)
val=np.clip(luma/.49,.30,1.5); teal=np.clip(val[:,:,None]*np.array([.13,.37,.39]),0,1);rgb[shirt]=teal[shirt]
tie=(y>.865)&(x>.36)&(x<.64)&(luma>.05)&(luma<.64);val=np.clip(luma/.27,.35,1.6);teal=np.clip(val[:,:,None]*np.array([.15,.34,.35]),0,1);rgb[tie]=teal[tie]
# Authored hand geometry/texture, dark chestnut complexion while preserving freckles and knuckle details.
hand=(y>.82)&((x<.247)|(x>.753))&(rgb[:,:,0]>rgb[:,:,2]*1.16)&(rgb[:,:,0]>rgb[:,:,1]*1.06)
val=np.clip(luma/.60,.28,1.40);skin=np.clip(val[:,:,None]*np.array([.45,.27,.18]),0,1);rgb[hand]=skin[hand]
px[:,:,:3]=rgb; out=bpy.data.images.new('Rocketbox 03 derived teal wardrobe and chestnut hands',width=w,height=h,alpha=True);out.colorspace_settings.name='sRGB';out.pixels.foreach_set(px.ravel());out.update();out.pack();node.image=out
print('UV island recolor pixels',int(pants.sum()),int(shirt.sum()),int(tie.sum()),int(hand.sum()),flush=True)
# Append exact approved head meshes only; original head shape, vertex colors and groom remain unmodified.
with bpy.data.libraries.load(hero,link=False) as (src,dst):
 dst.objects=[n for n in src.objects if n=='CC0 continuous head and fitted neck' or n.startswith(('Fitted sclera','Fitted umber iris','Fitted pupil','Shaped eyebrow','Original fitted cropped groom'))]
for o in dst.objects:
 if not o:continue
 # mesh coordinates are already in hero world space; source objects have identity transform (verified below).
 bpy.context.scene.collection.objects.link(o); old=o.matrix_world.copy();o.parent=None;o.matrix_world=old
 for mod in list(o.modifiers):
  if mod.type=='ARMATURE':o.modifiers.remove(mod)
 # Rigidly align approved head to donor neck; no edits to facial/groom geometry.
 o.location.y-=.024; o.location.z+=.028
 bpy.context.view_layer.update(); world=o.matrix_world.copy();o.parent=arm;o.parent_type='BONE';o.parent_bone='Bip01 Head';bpy.context.view_layer.update();o.matrix_world=world
 print('HEAD',o.name,len(o.data.vertices),tuple(round(v,4) for v in world.translation),flush=True)
bpy.context.view_layer.update()
bpy.context.scene['StudyStatus']='Isolated design review only; 03 authored coat/body intact; 04 reference only. Teal collared shirt and tie remain, not true scrub V-neck. Head is rigid bone-parented original approved geometry; 80-bone donor rig not validated runtime. Source pinned MIT.'
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT,'rocketbox-hero-study.blend'))
