import bpy,json,os
bpy.context.view_layer.update();out={o.name:[list(r) for r in o.matrix_world] for o in bpy.context.scene.objects if o.type=='MESH'};open(os.path.join(os.environ['ROCKETBOX_STUDY_ROOT'],'hero-transforms.json'),'w').write(json.dumps(out,indent=2))
