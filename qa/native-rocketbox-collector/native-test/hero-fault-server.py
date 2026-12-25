from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
import sys,time
root=Path(__file__).resolve().parent.parent;mode=sys.argv[2]
class H(SimpleHTTPRequestHandler):
 def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(root/'qa-dist'),**kwargs)
 def do_GET(self):
  p=self.path.split('?')[0]
  if p=='/models/playable-doctor-rocketbox.glb':
   if mode=='missing':self.send_error(404,'Intentional optional hero missing');return
   if mode=='wrong':self.path='/models/rounds-staff.glb';super().do_GET();return
   if mode=='malformed':
    blob=b'not a glTF asset';self.send_response(200);self.send_header('Content-Type','model/gltf-binary');self.send_header('Content-Length',str(len(blob)));self.end_headers();self.wfile.write(blob);return
   if mode in ('late','earlyloss'):time.sleep(8)
  super().do_GET()
ThreadingHTTPServer(('127.0.0.1',int(sys.argv[1])),H).serve_forever()
