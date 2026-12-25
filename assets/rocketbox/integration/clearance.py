import bpy,os,math,numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
R=os.path.dirname(os.path.abspath(__file__));S=os.environ['ROCKETBOX_STUDY_ROOT'];body=next(o for o in bpy.context.scene.objects if o.type=='MESH' and o.name.startswith('m153'));patch=bpy.data.objects['Rocketbox 04 authored scrub front under coat'];head=bpy.data.objects['CC0 continuous head and fitted neck'];
# Clearance relative to actual unchanged outer coat mesh: every interior patch vertex inset behind shell, then smooth conservative extra margin.
def smooth(a,b,x):
 t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)
coords=[body.matrix_world@v.co for v in body.data.vertices];tri=[tuple(p.vertices) for p in body.data.polygons if p.material_index==0];tree=BVHTree.FromPolygons(coords,tri,all_triangles=True)
inv=patch.matrix_world.inverted();moved=0;big=0
for v in patch.data.vertices:
 p=patch.matrix_world@v.co;q=p.copy()
 # Uniform inset lower garment creates physical underlayer clearance; taper only toward neck.
 q.y+=.065*(1-smooth(1.57,1.735,p.z))+.016
 hit=tree.ray_cast(Vector((p.x,-1,p.z)),Vector((0,1,0)),1.4)[0]
 if hit is not None and hit.y<-.035 and abs(p.x)>.025:q.y=max(q.y,hit.y+.032)
 # Prevent overlap of actual source chest and approved lower neck; keep front skin under the original jaw/neck.
 if p.z>1.73:q.y+=.032*smooth(1.73,1.79,p.z)
 q.y=min(q.y,p.y+.13);v.co=inv@q;delta=(q-p).length;moved+=int(delta>1e-6);big=max(big,delta)
patch.data.update();print('Sanitized underlayer clearance vertices',moved,'max displacement',big)
# Match source donor04 exposed chest to actual original lower-neck skin vertex colors, while preserving exact material normals.
attr=head.data.color_attributes.get('skinTone');samples=[]
for v in head.data.vertices:
 p=head.matrix_world@v.co
 if 1.74<p.z<1.81 and p.y<-.055:samples.append(attr.data[v.index].color[:3])
med=np.median(samples,axis=0);print('Approved neck linear median',med)
col=patch.data.color_attributes.get('skinTone') or patch.data.color_attributes.new(name='skinTone',type='FLOAT_COLOR',domain='POINT')
for d in col.data:d.color=(*med,1)
patch.data.materials[1]=head.data.materials[0]
# Rebuild color atlas from original source and original textile/hand recolor, without failed badge UV mask; original badge geometry removed.
source=bpy.data.images.load(S+'/source/Assets/Avatars/Professions/Medical_Male_03/Textures/m153_body_color.tga',check_existing=False);w,h=source.size;px=np.empty(w*h*4,np.float32);source.pixels.foreach_get(px);px=px.reshape(h,w,4);rgb=px[:,:,:3].copy(); yy,xx=np.mgrid[0:h,0:w];x=xx/(w-1);y=1-yy/(h-1);luma=np.dot(rgb,[.2126,.7152,.0722]);pants=((x<.294)|(x>.706))&(y<.49)&(luma>.018)&(np.max(rgb,axis=-1)-np.min(rgb,axis=-1)<.12)&(luma<.34);val=np.clip(luma/.17,.20,1.75);teal=np.clip(val[:,:,None]*np.array([.13,.34,.35]),0,1);rgb[pants]=teal[pants]
# Chestnut target in encoded sRGB based on approved head linear color; preserve hand detail and no teal fingertip artifacts.
def srgb(t):return 12.92*t if t<.0031308 else 1.055*t**(1/2.4)-.055
enc=np.array([srgb(t) for t in med]);print('Hand target encoded',enc);hand=(y>.82)&((x<.247)|(x>.753))&(rgb[:,:,0]>rgb[:,:,2]*1.16)&(rgb[:,:,0]>rgb[:,:,1]*1.06);val=np.clip(luma/.60,.40,1.36);skin=np.clip(val[:,:,None]*enc,0,1);rgb[hand]=skin[hand]
# Rear collar remains actual existing cloth, recolor blue accent to teal; no tie remains in front.
shirt=(rgb[:,:,2]>rgb[:,:,0]*1.12)&(rgb[:,:,1]>rgb[:,:,0]*1.08)&(y>.38)&(y<.77)&(x>.25)&(x<.75);val=np.clip(luma/.49,.30,1.5);teal=np.clip(val[:,:,None]*np.array([.13,.37,.39]),0,1);rgb[shirt]=teal[shirt]
px[:,:,:3]=rgb;im=bpy.data.images.new('Rocketbox 03 coat teal and matched skin final',width=w,height=h,alpha=True);im.colorspace_settings.name='sRGB';im.pixels.foreach_set(px.ravel());im.update();im.pack();
for mat in [body.data.materials[i] for i in (0,3,4)]:
 for n in mat.node_tree.nodes:
  if n.type=='TEX_IMAGE' and n.image and n.image.name.startswith('Rocketbox 03 derived'):n.image=im
bpy.context.view_layer.update();bpy.ops.wm.save_as_mainfile(filepath=R+'/garment-clearance.blend')
