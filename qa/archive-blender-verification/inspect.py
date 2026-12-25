import bpy, hashlib, json, struct
h=lambda b:hashlib.sha256(b).hexdigest()
meshes=[]
for m in sorted(bpy.data.meshes,key=lambda m:m.name):
    b=bytearray()
    for v in m.vertices:b.extend(struct.pack('3f',*v.co))
    for e in m.edges:b.extend(struct.pack('2I',*e.vertices))
    for p in m.polygons:
        b.extend(struct.pack('I',len(p.vertices)))
        for v in p.vertices:b.extend(struct.pack('I',v))
    meshes.append([m.name,len(m.vertices),len(m.polygons),h(b)])
armatures=[]
for a in sorted(bpy.data.armatures,key=lambda a:a.name):
    armatures.append([a.name,len(a.bones),h(json.dumps([[b.name,b.parent.name if b.parent else None,[list(row) for row in b.matrix_local]] for b in a.bones]).encode())])
images=[]
for i in sorted(bpy.data.images,key=lambda i:i.name):
    files=[]
    for pf in i.packed_files:
        f=pf.packed_file; files.append([f.size,h(f.data)])
    images.append([i.name,list(i.size),files])
print('ARCHIVE_SEMANTIC '+json.dumps(dict(meshes=meshes,armatures=armatures,images=images),sort_keys=True))
