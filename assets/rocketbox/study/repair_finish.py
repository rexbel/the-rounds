import bpy,os,math,numpy as np
from mathutils import Vector
R=os.path.dirname(os.path.abspath(__file__));o=bpy.data.objects['CC0 continuous head and fitted neck']; inv=o.matrix_world.inverted();changed=0
# Posterior neck only: restore the clearance of the donor collar and rear stethoscope. No anterior face/ear/groom edits.
def smooth(a,b,x):
 t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)
for v in o.data.vertices:
 p=o.matrix_world@v.co
 if p.y>.025 and p.z<1.888:
  a=smooth(.025,.068,p.y)*(1-smooth(1.85,1.888,p.z)); q=p.copy();q.y-=a*max(0,p.y-.048);v.co=inv@q;changed+=int((q-p).length>1e-6)
print('Posterior lower-neck vertices changed:',changed)
o.data.update()
# Blank donor card (tiny UV island), retain a generic cream name card and teal stripe instead of prior portrait.
m=bpy.data.materials['m153_body'];node=next(n for n in m.node_tree.nodes if n.type=='TEX_IMAGE' and n.image.name.startswith('Rocketbox 03 derived'));im=node.image;w,h=im.size;px=np.empty(w*h*4,np.float32);im.pixels.foreach_get(px);px=px.reshape(h,w,4);yy,xx=np.mgrid[0:h,0:w];x=xx/(w-1);y=1-yy/(h-1);card=(x>.892)&(x<.950)&(y>.965)&(y<.998);stripe=card&(y<.971);px[card,:3]=[.81,.82,.76];px[stripe,:3]=[.16,.39,.40];im.pixels.foreach_set(px.ravel());im.update();im.pack();print('Generic ID texels',int(card.sum()))
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(R,'rocketbox-hero-study-final.blend'))
