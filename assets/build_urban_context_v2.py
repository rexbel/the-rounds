"""Original dimensional Blue Hour streetscape extension, Blender 4.3+.

Uses the existing hospital mesh construction helpers without rebuilding the
hospital. Architecture is outside the core route, or above head height.
No downloaded model or image; editable source and compact runtime GLB.
"""
import os, sys, math, random
from mathutils import Vector
ROOT=os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0,ROOT)
from build_hospital_v5 import reset,mat,block,cube,cylinder,flush,save,P,add_mesh
rng=random.Random(281)
reset()
brick=[mat('Brownstone context '+str(i),c,.74) for i,c in enumerate(['59443d','75544b','4d4444','87685b'])]
stone=mat('Ivory limestone context','a79c8b',.69)
stoneDark=mat('Stone · cool limestone context','766e60',.66)
metal=mat('Powder coated metal context','252d31',.44,.44)
brass=mat('Brushed brass context','8a6b40',.39,.67)
glass=mat('Recessed dusk window context','263741',.17,.34)
warm=mat('Recessed warm interior context','c5a06c',.38,.05,.55)
dim=mat('Recessed amber office context','99754b',.46,0,.19)
roof=mat('Weathered roof masonry','403f3e',.75)
teal=mat('Hospital teal banner cloth','2a5b61',.83)
gold=mat('Brass wayfinding banner','b79b65',.52,.28)
bark=mat('Tree bark context','604832',.92)
# Stepped stone reveals around the actual broad lobby, without covering glass.
# Low extensions lie inside the small explicitly added collision proxies.
for s in [-1,1]:
    x=s*5.50
    cube('Carved local stone portal pier',x,2.52,.31,.68,5.04,.57,stone,.045)
    for y in [.36,1.0,1.65,2.31,2.97,3.63,4.29,4.92]:
        block('Dressed stone pier horizontal seam',x,y,.604,.65,.018,.014,stoneDark)
    for y in [.14,.30,4.76,4.96]:
        cube('Stepped limestone jamb moulding',x,y,.36,.80,.12,.69,stone,.02)
    block('Warm recessed metallic inner edge',x-s*.29,2.57,.62,.038,4.94,.023,brass)
# Actual external thick stone window frames; leave center open to the existing
# light-mapped window surfaces. Upper projection supplies side planes and depth.
for x in [-12.15,-10.13,-8.12,-6.09,6.09,8.12,10.13,12.15]:
    for y in [4.05,6.60]:
        if x>0 and y==6.60:continue # east glazed gallery stays the foreground
        for side in [-1,1]:
            cube('Projected masonry window reveal',x+side*.83,y,.205,.14,1.76,.37,stone,.018)
        cube('Deep carved sill',x,y-.85,.27,1.88,.16,.58,stoneDark,.024)
        cube('Projecting stone head',x,y+.86,.25,1.88,.16,.47,stone,.02)
        block('Bronze window surround detail',x,y+.72,.445,1.46,.023,.035,brass)
for x in [-12.92,-9.10,-7.08,7.08,12.92]:
    cube('Upper engaged masonry pier',x,6.05,.29,.27,4.28,.49,brick[1],.023)
    for y in [4.02,5.50,7.96]:
        block('Pillar limestone string course',x,y,.49,.33,.085,.07,stone)
# The upper east and rear wings create real staggered massing and rooftop depth.
# The bottom of these volumes is above all navigation/camera heights.
def upper_wing(x,z,w,h,base,which):
    d=3.25
    block('Setback high ward mass',x,base+h/2,z,w,h,d,brick[which%4])
    front=z+d/2
    for j in range(1,round(w/1.9)):
        xx=x-w/2+j*1.9
        for y in [base+1.15,base+3.6] if h>4.6 else [base+1.2]:
            block('High ward dark recess',xx,y,front+.035,1.3,1.44,.10,metal)
            block('High ward interior pane',xx,y,front+.108,1.14,1.27,.04,rng.choices([glass,warm,dim],[4,3,3])[0])
            block('High ward stone sill',xx,y-.77,front+.09,1.42,.1,.32,stone)
            block('Upper ward bronze sash',xx,y,front+.145,.043,1.31,.06,metal)
    for y in [base+.12,base+h-.12]:
        block('Upper ward dressed cornice',x,y,front+.03,w+.08,.17,.27,stoneDark)
    cube('High ward crown',x,base+h+.11,z,w+.22,.23,d+.22,roof,.026)
    for off in [-w*.29,w*.27]:
        block('Recessed rooftop utility volume',x+off,base+h+.62,z-.22,1.03,.95,1.0,roof)
upper_wing(9.0,-3.25,7.6,4.35,8.9,0)
upper_wing(12.0,-7.7,6.1,6.1,8.45,2)
upper_wing(-10.9,-5.1,6.8,3.6,10.9,1)
# Side street behind existing rowhouses; true perpendicular side-wall windows
# and setback massing create parallax as visitors circle the court.
for side in [-1,1]:
    for k,z in enumerate([-11.4,-18.5,-25.7]):
        x=side*((22.1 if side<0 else 19.0)+(k%2)*.8);w=6.3;d=6.6;h=7.4+1.6*((k+1)%3)
        block('Setback side street brownstone',x,h/2,z,w,h,d,brick[(k+1)%4])
        inner=x-side*w/2
        near=z+d/2
        for j in range(3):
            zz=z-d/2+1.2+j*2.03
            for yy in [1.70,4.16,6.62]:
                if yy>h-.65:continue
                block('Side street recessed dark reveal',inner-side*.035,yy,zz,.12,1.71,1.20,metal)
                block('Side street evening pane',inner-side*.111,yy,zz,.04,1.49,1.02,rng.choice([glass,dim,warm,glass]))
                block('Side stone lintel',inner-side*.07,yy+.89,zz,.26,.10,1.40,stoneDark)
                block('Side stone sill',inner-side*.11,yy-.88,zz,.32,.12,1.40,stone)
                block('Side mullion',inner-side*.15,yy,zz,.055,1.54,.044,metal)
        for yy in [.48,3.1,5.75,h-.12]:
            block('Side street belt course',inner-side*.02,yy,z,.23,.12,d+.10,stoneDark)
        for zz in [near-.1,z-d/2+.12]:
            block('Side street corner quoin',inner-side*.035,h/2,zz,.22,h,.22,stoneDark)
        cube('Side street roof cap',x,h+.14,z,w+.30,.29,d+.3,roof,.05)
        # Cast iron fire escapes in the side lane, behind the player boundary.
        if k==0:
            for yy in [3.3,5.9]:
                block('Side street fire escape grate',inner-side*.47,yy,z+.65,.80,.11,2.12,metal)
                block('Side street fire escape rail',inner-side*.85,yy+.65,z+.65,.055,.06,2.15,metal)
                for j in range(7):block('Side street fire escape spindle',inner-side*.85,yy+.32,z-.35+j*.33,.047,.64,.047,metal)
# Distinct vertical hospital banner hung high on the west lamp mast; actual cloth
# panel and thin modeled gold mark. It stays above maximum outdoor camera height.
for x,z in [(-6.0,10.4)]:
    bx=x-.42
    block('Banner flag bracket top',bx,3.79,z,.82,.045,.06,metal)
    block('Banner flag bracket bottom',bx,2.97,z,.77,.041,.06,metal)
    # Subtle planar rippling at edge visible in orbit, two-sided via solid width.
    vs=[];faces=[]
    for j in range(10):
        xx=bx-.37+j*.082;zz=z+.09+.018*math.sin(j*.7)
        vs.extend([(xx,3.75,zz),(xx,3.01,zz)])
    for j in range(9): faces.append((j*2,j*2+1,j*2+3,j*2+2))
    panel=add_mesh('Original hanging campus flag',vs,faces,teal);m=panel.modifiers.new('Cloth thickness','SOLIDIFY');m.thickness=.016
    block('Campus banner gold vertical mark',bx,3.38,z+.122,.048,.28,.017,gold)
    block('Campus banner gold horizontal mark',bx,3.38,z+.122,.28,.052,.017,gold)

# Original tapered branches extending from the west courtyard tree toward camera.
# All new branches stay well above the head/normal exterior camera volume.
def bough(points,radii):
    sides=9;vs=[];faces=[]
    pp=[Vector(p) for p in points]
    for i,p in enumerate(pp):
        d=(pp[min(len(pp)-1,i+1)]-pp[max(0,i-1)]).normalized()
        t=d.cross(Vector((0,1,0)))
        if t.length<.01:t=d.cross(Vector((1,0,0)))
        t.normalize();b=d.cross(t).normalized()
        for j in range(sides):
            a=math.tau*j/sides;v=p+(t*math.cos(a)+b*math.sin(a))*radii[i];vs.append(tuple(v))
    for i in range(len(pp)-1):
        for j in range(sides):
            k=i*sides+j;m=i*sides+(j+1)%sides;faces.append((k,m,m+sides,k+sides))
    faces.extend([tuple(reversed(range(sides))),tuple(range((len(pp)-1)*sides,len(pp)*sides))])
    add_mesh('Tapering canopy bough',vs,faces,bark,flat=False)
trunk=[(-5.70,4.18,7.20),(-5.18,4.50,8.10),(-4.28,4.74,9.10),(-3.42,4.90,10.16),(-2.80,5.10,10.87)]
bough(trunk,[.083,.063,.043,.024,.008])
for i,(base,tip) in enumerate([
    (trunk[1],(-6.1,5.40,9.35)),(trunk[2],(-4.85,5.46,10.66)),(trunk[2],(-3.36,5.24,8.76)),
    (trunk[3],(-3.85,5.65,11.49)),(trunk[3],(-2.28,5.50,10.26)),(trunk[4],(-1.90,5.48,11.48))
]):
    mid=tuple((a+b)/2 for a,b in zip(base,tip));bough([base,mid,tip],[.027,.014,.0045])
save('urban-context')
