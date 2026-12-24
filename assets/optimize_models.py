import bpy, os
from collections import defaultdict
root=os.path.dirname(os.path.abspath(__file__))
for name in ['hospital','doctor']:
    bpy.ops.wm.open_mainfile(filepath=os.path.join(root,name+'.blend'))
    bymat=defaultdict(list)
    for o in bpy.context.scene.objects:
        if o.type=='MESH' and len(o.data.materials)==1:bymat[o.data.materials[0].name].append(o)
    for material,items in bymat.items():
        if len(items)<2:continue
        bpy.ops.object.select_all(action='DESELECT')
        for o in items:o.select_set(True)
        bpy.context.view_layer.objects.active=items[0]
        bpy.ops.object.join()
        bpy.context.object.name=material+' combined'
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(root,name+'-optimized.blend'),compress=True)
    bpy.ops.export_scene.gltf(filepath=os.path.join(root,'..','public','models',name+'.glb'),export_format='GLB',export_animations=False,export_materials='EXPORT',export_yup=True)
