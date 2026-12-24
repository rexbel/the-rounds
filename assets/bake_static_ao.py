"""Bake original static meshes' ambient contact shading in vertex colors.

Run AFTER regenerating hospital and landscape GLBs. Uses BVH raycasts on
combined visible geometry; no external material, texture or pre-rendered scene.
Writes .ao.glb candidates so they can be checked before replacing runtime GLBs.
"""
import bpy, math, os, time, sys
from mathutils import Vector
from mathutils.bvhtree import BVHTree
ROOT=os.path.dirname(os.path.abspath(__file__)); MODELS=os.path.join(ROOT,'..','public','models')
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
for m in list(bpy.data.materials):
    if m.users==0:bpy.data.materials.remove(m)
groups={}
for name in ('hospital','landscape'):
    before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=os.path.join(MODELS,name+'.glb'));groups[name]=[o for o in bpy.data.objects if o not in before]
objects=[o for obs in groups.values() for o in obs if o.type=='MESH'];bpy.context.view_layer.update()
# Avoid transparent panes and thin route inlays as occluders. Include foliage/branches
# for ambient canopy/planter contact but preserve their own leaf colors.
def material(o):return o.data.materials[0].name if len(o.data.materials) else ''
def skip_occluder(name):return any(s in name for s in ['Atrium Glass','Wayfinding enamel','Wayfinding brass','Ceiling light','glow','glass','lens','illuminated brass letters','Leaf card','Plant leaf card','Hydrangea card'])
vertices=[];faces=[]
for o in objects:
    if skip_occluder(material(o)):continue
    mat=o.matrix_world;idx=len(vertices);vertices.extend(mat@v.co for v in o.data.vertices)
    faces.extend(tuple(idx+i for i in f.vertices) for f in o.data.polygons)
print('Combined AO BVH',len(vertices),'vertices',len(faces),'faces',flush=True)
tree=BVHTree.FromPolygons(vertices,faces,all_triangles=False,epsilon=.0001)
# Twelve cosine-ish directions plus a direct normal sample. Stable deterministic
# rotation per vertex position avoids obvious streaks on nearby repeated objects.
SAMPLES=16;MAX_DIST=1.65;GOLD=math.pi*(3-math.sqrt(5));up=Vector((0,0,1));axis=Vector((0,1,0));
counts=0;allshade=[];start=time.time()
for o in objects:
    name=material(o);m=o.data
    if skip_occluder(name) or name.startswith(('Leaf','Plant leaf','Hydrangea')):continue
    if 'AO_contact' in m.color_attributes:m.color_attributes.remove(m.color_attributes['AO_contact'])
    attr=m.color_attributes.new(name='AO_contact',type='BYTE_COLOR',domain='POINT');m.color_attributes.active_color=attr
    world=o.matrix_world;normal_matrix=world.to_3x3().inverted().transposed()
    for v in m.vertices:
        point=world@v.co;n=(normal_matrix@v.normal).normalized()
        if n.length<.9: n=up.copy()
        t=n.cross(up if abs(n.dot(up))<.92 else axis).normalized();b=n.cross(t).normalized()
        twist=(point.x*12.9898+point.y*78.233+point.z*24.31)%6.283
        occlusion=0
        for k in range(SAMPLES):
            # Cosine weighted hemisphere; rays go well above the tangent to
            # suppress self intersections along flat masonry and paver edges.
            q=(k+.5)/SAMPLES;radius=math.sqrt(q)*.94;z=math.sqrt(max(.02,1-radius*radius));ang=GOLD*k+twist
            d=t*(radius*math.cos(ang))+b*(radius*math.sin(ang))+n*z
            hit,no,index,dist=tree.ray_cast(point+n*.020,d,MAX_DIST)
            if hit is not None and dist is not None:occlusion+=(1-dist/MAX_DIST)**.8
        # Multiply material albedo with gentle ambient contact. Preserve direct
        # fixture warmth and avoid crushing dark brick/clothes.
        shade=max(.47,1-.68*occlusion/SAMPLES)
        attr.data[v.index].color=(shade,shade,shade,1);allshade.append(shade)
    counts+=len(m.vertices)
print('Baked',counts,'vertices','min/mean/max',min(allshade),sum(allshade)/len(allshade),max(allshade),'elapsed',time.time()-start,flush=True)
for name,obs in groups.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs:o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=os.path.join(MODELS,name+'.ao.glb'),export_format='GLB',use_selection=True,export_animations=False,export_materials='EXPORT',export_yup=True,export_vertex_color='ACTIVE',export_all_vertex_colors=False)
