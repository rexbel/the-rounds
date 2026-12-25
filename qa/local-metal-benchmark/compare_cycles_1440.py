import bpy,json,sys,time,os
from mathutils import Vector
mode,out=sys.argv[sys.argv.index("--")+1:]
sc=bpy.context.scene
for obj in list(bpy.data.objects):
    if obj.type in {'LIGHT','CAMERA'}: bpy.data.objects.remove(obj,do_unlink=True)
sc.render.engine='CYCLES'
sc.cycles.samples=128;sc.cycles.use_adaptive_sampling=False;sc.cycles.use_denoising=False;sc.cycles.seed=42
sc.cycles.max_bounces=6
sc.render.resolution_x=1440;sc.render.resolution_y=810;sc.render.resolution_percentage=100
sc.render.image_settings.file_format='PNG';sc.render.filepath=os.path.join(out,mode+'.png')
sc.render.film_transparent=False
world=bpy.data.worlds.new('Benchmark neutral world'); sc.world=world;world.use_nodes=True
world.node_tree.nodes.get('Background').inputs[0].default_value=(.12,.17,.25,1);world.node_tree.nodes.get('Background').inputs[1].default_value=.4
bpy.ops.mesh.primitive_plane_add(size=20,location=(0,0,0));p=bpy.context.object
m=bpy.data.materials.new('Benchmark slate');m.diffuse_color=(.15,.18,.21,1);m.use_nodes=True
bs=m.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=(.15,.18,.21,1);bs.inputs['Roughness'].default_value=.38;p.data.materials.append(m)
def aim(obj,point):obj.rotation_euler=(Vector(point)-obj.location).to_track_quat('-Z','Y').to_euler()
def light(n,pos,energy,color,size):
 d=bpy.data.lights.new(n,'AREA');d.energy=energy;d.color=color;d.shape='DISK';d.size=size;o=bpy.data.objects.new(n,d);sc.collection.objects.link(o);o.location=pos;aim(o,(0,0,1.1))
light('Warm key',(2.5,-3,3.5),650,(1,.78,.6),3)
light('Cool fill',(-2,-1,2.5),300,(.58,.72,1),3)
light('Rim',(1,3,3.8),450,(.72,.84,1),2)
d=bpy.data.cameras.new('Benchmark camera');cam=bpy.data.objects.new('Benchmark camera',d);sc.collection.objects.link(cam);cam.location=(3.2,-5,2.3);aim(cam,(0,0,1.05));d.lens=50;sc.camera=cam
prefs=bpy.context.preferences.addons['cycles'].preferences
prefs.compute_device_type='METAL';prefs.get_devices()
devices=[{'name':d.name,'type':d.type,'id':d.id} for d in prefs.devices]
for d in prefs.devices:d.use=(d.type=='METAL') if mode=='metal' else False
if mode=='metal' and not any(d.type=='METAL' and d.use for d in prefs.devices):raise RuntimeError('No Metal device found')
sc.cycles.device='GPU' if mode=='metal' else 'CPU'
print('BENCHMARK_DEVICES',json.dumps(devices), 'ACTIVE',[(d.name,d.type,d.use) for d in prefs.devices], 'SCENE_DEVICE',sc.cycles.device,flush=True)
start=time.perf_counter();bpy.ops.render.render(write_still=True);secs=time.perf_counter()-start
result={'mode':mode,'blender':bpy.app.version_string,'scene_device':sc.cycles.device,'devices':devices,'active':[{'name':d.name,'type':d.type} for d in prefs.devices if d.use],'elapsed_seconds':secs,'resolution':[1440,810],'samples':128,'seed':42,'adaptive':False,'denoise':False,'source':'approved playable-doctor.blend f098219a97776e418f7842fc6c6b5301a288d71c4caa2fb567357adb55e113ca','camera':[3.2,-5,2.3],'lens':50}
open(os.path.join(out,mode+'.json'),'w').write(json.dumps(result,indent=2));print('BENCHMARK_RESULT',json.dumps(result),flush=True)
