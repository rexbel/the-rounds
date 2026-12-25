import bpy,os,math
from mathutils import Vector
from mathutils.bvhtree import BVHTree
R=os.path.dirname(os.path.abspath(__file__));patch=bpy.data.objects['Rocketbox 04 authored scrub front under coat'];head=bpy.data.objects['CC0 continuous head and fitted neck'];
def smooth(a,b,x):t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)
# Bound true inner scrub layer to center opening, removing side-panel overlap. Preserve central V neckline.
inv=patch.matrix_world.inverted();n=0
for v in patch.data.vertices:
 p=patch.matrix_world@v.co;q=p.copy();factor=.60+.40*smooth(1.55,1.70,p.z);q.x*=factor;q.y=min(q.y,.002);v.co=inv@q;n+=int((q-p).length>1e-6)
patch.data.update();print('Centered actual scrub underlayer vertices',n)
# Lower neck only: bring the existing neck base to same surface as donor chest patch. No eyes/head/jaw/groom geometry changed.
coords=[patch.matrix_world@v.co for v in patch.data.vertices];tris=[tuple(p.vertices) for p in patch.data.polygons if p.material_index==1];tree=BVHTree.FromPolygons(coords,tris,all_triangles=True);inv=head.matrix_world.inverted();n=0
for v in head.data.vertices:
 p=head.matrix_world@v.co
 if p.z>=1.782 or p.y>-.025:continue
 hit=tree.ray_cast(Vector((p.x,-.4,p.z)),Vector((0,1,0)),.8)[0]
 if hit is None:continue
 a=(1-smooth(1.742,1.782,p.z))*smooth(-.025,-.065,p.y) if False else (1-smooth(1.742,1.782,p.z))*smooth(.025,.065,-p.y)
 q=p.copy();q.y+=(max(-.026,min(.045,hit.y-p.y)))*a;v.co=inv@q;n+=int((q-p).length>1e-6)
head.data.update();print('Lower anterior neck boundary matched vertices',n)
bpy.context.view_layer.update();bpy.ops.wm.save_as_mainfile(filepath=R+'/art-final.blend')
