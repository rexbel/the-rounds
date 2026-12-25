import bpy,math
from mathutils import Vector,Quaternion
arm=bpy.data.objects['Bip01']
for side,sign in [('L',1),('R',-1)]:
 b=arm.pose.bones[f'Bip01 {side} UpperArm'];basis=(arm.matrix_world@b.bone.matrix_local).to_quaternion();local=basis.inverted()@Vector((0,1,0));b.rotation_mode='QUATERNION';b.rotation_quaternion=Quaternion(local,math.radians(38)*sign)
bpy.context.view_layer.update()
