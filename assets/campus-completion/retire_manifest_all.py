import bpy,json,os,math
from mathutils import Vector
R=os.path.dirname(os.path.abspath(__file__))
def k(v):return [round(v.x*10000),round(v.z*10000),round(-v.y*10000)]
props=[]
exact=['Hospital patient bed lower chassis','Hospital bed frame','Hospital mattress','Hospital linen quilt','Patient pillow','Patient bed headboard','Patient bed footboard','Privacy curtain textile Architectural Batch','Upholstery light Architectural Batch','Interior signage 02  PATIENT ROOM.001','Interior signage SIMULATED CARE CONTEXT','Interior signage CARE TEAM']
for o in bpy.context.scene.objects:
 if o.type!='MESH':continue
 if o.name not in exact and not o.name.startswith(('Bed caster','Patient bed rail support')):continue
 if o.name in ['Upholstery light Architectural Batch','Privacy curtain textile Architectural Batch']:
  v=[o.matrix_world@Vector(c) for c in o.bound_box];assert min(p.x for p in v)>7.6 and min(p.y for p in v)>14.1,(o.name,v)
 o.data.calc_loop_triangles();vs=[k(o.matrix_world@v.co) for v in o.data.vertices];tri=[[vs[i] for i in t.vertices]for t in o.data.loop_triangles];props.append({'name':o.name,'material':o.data.materials[0].name,'triangles':len(tri),'vertices':sorted({tuple(p) for p in vs}),'tri_keys':[sorted(f) for f in tri]})
# Original generator block() merged two exact side rails into steel batch. Their known 8 corners identify only those 12 triangles each.
for side,x in [('L',10.16-.80),('R',10.16+.80)]:
 vs=[[round((x+a*.07/2)*10000),round((1.32+b*.14/2)*10000),round((-16.22+.16+c*1.62/2)*10000)]for a,b,c in [(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)]];props.append({'name':'Patient bed side rail '+side,'material':'Brushed steel','triangles':12,'vertices':vs,'tri_keys':[]})
# Ensure exact text found, source room bounds and precise original pieces only.
print([(p['name'],p['material'],p['triangles'])for p in props]);assert any(p['name']=='Interior signage SIMULATED CARE CONTEXT' for p in props);assert len(props)==22,len(props)
open(R+'/retire-manifest-all.json','w').write(json.dumps({'quantization':'0.1 mm actor-space exact source vertex membership','objects':props},indent=2))
