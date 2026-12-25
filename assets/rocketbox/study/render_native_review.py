import bpy,os,sys,time,math
from mathutils import Vector
ROOT=os.path.dirname(os.path.abspath(__file__));OUT=os.path.join(ROOT,'review')
def p(x,y,z):return Vector((x,-z,y))
def rgb(s):
 def lin(v):return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
 return tuple(lin(int(s[i:i+2],16)/255) for i in (0,2,4))
def material(name,col,rough=.80,metal=0):
 m=bpy.data.materials.new(name);m.use_nodes=True;bs=m.node_tree.nodes.get('Principled BSDF');c=rgb(col);bs.inputs['Base Color'].default_value=(*c,1);bs.inputs['Roughness'].default_value=rough;bs.inputs['Metallic'].default_value=metal;m.diffuse_color=(*c,1);return m
def configure_gpu(scene):
 scene.render.engine='CYCLES';prefs=bpy.context.preferences.addons['cycles'].preferences;prefs.compute_device_type='METAL';prefs.get_devices()
 for d in prefs.devices:d.use=(d.type=='METAL')
 active=[(d.name,d.type,d.use) for d in prefs.devices]
 assert any(d.type=='METAL' and d.use for d in prefs.devices)
 scene.cycles.device='GPU';scene.cycles.samples=64;scene.cycles.use_adaptive_sampling=True;scene.cycles.adaptive_threshold=.025;scene.cycles.use_denoising=True
 scene.cycles.max_bounces=6
 print('NATIVE_ART_GPU',active,scene.cycles.device,'BLENDER',bpy.app.version_string,flush=True)
def render(name,mode):
 s=bpy.context.scene
 for o in list(s.objects):
  if o.type in ('CAMERA','LIGHT'):bpy.data.objects.remove(o,do_unlink=True)
 d=bpy.data.cameras.new('Review camera');c=bpy.data.objects.new('Review camera',d);s.collection.objects.link(c);s.camera=c
 pos,target,scale={'front':((.45,1.42,4.25),(0,1.05,0),2.36),'side':((4.25,1.42,.07),(0,1.05,0),2.36),'rear':((.40,1.42,-4.25),(0,1.05,0),2.36),'close':((.52,1.68,3.1),(0,1.46,0),1.15),'game':((1.033,2.34,-3.885),(0,1.92,.60),3.0)}[mode]
 c.location=p(*pos);c.rotation_euler=(p(*target)-c.location).to_track_quat('-Z','Y').to_euler();d.type='PERSP' if mode=='game' else 'ORTHO';d.ortho_scale=scale;d.sensor_fit='VERTICAL';d.lens=24/(2*math.tan(math.radians(33))) if mode=='game' else 50
 def light(n,pos,target,power,color,size):
  l=bpy.data.lights.new(n,'AREA');l.energy=power;l.color=rgb(color);l.shape='DISK';l.size=size;a=bpy.data.objects.new(n,l);s.collection.objects.link(a);a.location=p(*pos);a.rotation_euler=(p(*target)-a.location).to_track_quat('-Z','Y').to_euler()
 if not s.world:s.world=bpy.data.worlds.new('Blue hour warm study')
 s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[0].default_value=(*rgb('344d5f'),1);s.world.node_tree.nodes['Background'].inputs[1].default_value=.75
 light('warm entrance',(-1.6,2.9,2.8),(0,1.6,0),300,'ffdfb6',2.3);light('blue rim',(1.5,2.6,-1.6),(0,1.5,0),330,'b4d8ff',1.7);light('cool fill',(1.45,1.8,2.7),(0,1.5,0),105,'dbe7ef',2.5)
 # Ground plane at exact original sole floor, diffuse slate (review only)
 if not any(o.name=='Study ground' for o in s.objects):
  bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,.005));o=bpy.context.object;o.name='Study ground';o.data.materials.append(material('Study slate','3A4851',.84))
 configure_gpu(s);s.render.resolution_x=1440 if mode=='game' else 960;s.render.resolution_y=810 if mode=='game' else 1200;s.render.resolution_percentage=100;s.view_settings.view_transform='AgX';s.render.filepath=os.path.join(OUT,name+'.png')
 then=time.perf_counter();bpy.ops.render.render(write_still=True);print('NATIVE_ART_RENDER',name,round(time.perf_counter()-then,4),flush=True)
args=sys.argv[sys.argv.index('--')+1:];prefix=args[0];modes=args[1:];assert modes
for mode in modes:render(prefix+'_'+mode,mode)
