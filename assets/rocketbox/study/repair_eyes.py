import bpy,json,os
from mathutils import Matrix,Vector
R=os.path.dirname(os.path.abspath(__file__));refs=json.load(open(os.path.join(R,'hero-transforms.json')))
for o in bpy.context.scene.objects:
 if o.name.startswith(('Fitted sclera','Fitted umber iris','Fitted pupil')):
  world=Matrix(refs[o.name]);world.translation+=Vector((0,-.024,.028));o.matrix_world=world;bpy.context.view_layer.update();b=[o.matrix_world@Vector(c) for c in o.bound_box]; assert min(v.z for v in b)>1.88, (o.name,b);print(o.name,tuple(o.matrix_world.translation))
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(R,'rocketbox-hero-study-repaired.blend'))
