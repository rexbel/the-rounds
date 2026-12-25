from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
import sys,time
root=Path(__file__).resolve().parent.parent;mode=sys.argv[2]
class H(SimpleHTTPRequestHandler):
 def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(root/'qa-dist'),**kwargs)
 def do_GET(self):
  p=self.path.split('?')[0]
  if p=='/environment/d2-slate-scan.png' and mode=='scanmissing':self.send_error(404,'Intentional optional D2 scan missing');return
  if p=='/environment/d2-slate-scan.png' and mode=='scanwrong':self.path='/environment/golden-slate-detail.png';super().do_GET();return
  if p=='/models/hospital-completed-campus.glb':
   if mode=='missing':self.send_error(404,'Intentional optional campus missing');return
   if mode=='wrong':self.path='/models/hospital.glb';super().do_GET();return
   if mode=='malformed':
    blob=b'not a glTF asset';self.send_response(200);self.send_header('Content-Type','model/gltf-binary');self.send_header('Content-Length',str(len(blob)));self.end_headers();self.wfile.write(blob);return
   if mode=='late':time.sleep(8)
  super().do_GET()
 def do_POST(self):
  if self.path=='/__qa/report':
   body=self.rfile.read(int(self.headers['Content-Length']));(root/'native-test'/'results'/f'd2-fallback-{mode}.json').write_bytes(body);self.send_response(200);self.end_headers();return
  self.send_error(404)
ThreadingHTTPServer(('127.0.0.1',int(sys.argv[1])),H).serve_forever()
