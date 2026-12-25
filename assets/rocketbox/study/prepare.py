import bpy,os,sys,math
from mathutils import Vector,Quaternion,Matrix
R=os.path.dirname(os.path.abspath(__file__))
def setup(n,relax=False):
 bpy.ops.wm.read_factory_settings(use_empty=True); f=f'Medical_Male_{n}'; d=os.path.join(R,'source/Assets/Avatars/Professions',f)
 bpy.ops.import_scene.fbx(filepath=os.path.join(d,'Export',f+'.fbx'),use_image_search=False)
 for m in bpy.data.materials:
  m.use_nodes=True; nt=m.node_tree; bs=nt.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.69
  for typ in ('color','normal','specular'):
   path=os.path.join(d,'Textures',m.name+'_'+typ+'.tga')
   if not os.path.exists(path):continue
   im=bpy.data.images.load(path); im.pack(); t=nt.nodes.new('ShaderNodeTexImage');t.image=im
   if typ=='color': nt.links.new(t.outputs['Color'],bs.inputs['Base Color'])
   elif typ=='normal':
    im.colorspace_settings.name='Non-Color'; nm=nt.nodes.new('ShaderNodeNormalMap');nm.inputs['Strength'].default_value=.75;nt.links.new(t.outputs['Color'],nm.inputs['Color']);nt.links.new(nm.outputs[0],bs.inputs['Normal'])
   else:
    im.colorspace_settings.name='Non-Color';nt.links.new(t.outputs['Color'],bs.inputs['Specular IOR Level'])
 arm=next(o for o in bpy.context.scene.objects if o.type=='ARMATURE'); root=bpy.data.objects.new('Study height normalization',None);bpy.context.scene.collection.objects.link(root)
 for o in [o for o in bpy.context.scene.objects if o.parent is None and o!=root]:
  world=o.matrix_world.copy();o.parent=root;o.matrix_world=world
 root.scale=(2.092/(1.7954 if n=='03' else 1.8172),)*3
 bpy.context.view_layer.update()
 if relax:
  for side,sign in [('L',1),('R',-1)]:
   b=arm.pose.bones[f'Bip01 {side} UpperArm']; basis=(arm.matrix_world@b.bone.matrix_local).to_quaternion(); local=basis.inverted()@Vector((0,1,0)); b.rotation_mode='QUATERNION';b.rotation_quaternion=Quaternion(local,math.radians(38)*sign)
  bpy.context.view_layer.update()
 bpy.ops.wm.save_as_mainfile(filepath=os.path.join(R,f'donor-{n}'+('-relaxed' if relax else '')+'.blend'))
for n in ['03','04']:
 setup(n);setup(n,True)
