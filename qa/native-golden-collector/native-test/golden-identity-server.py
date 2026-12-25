from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
import sys,time,json
root=Path(__file__).resolve().parent.parent;mode=sys.argv[2];out=root/'native-test'/'results';out.mkdir(exist_ok=True)
class H(SimpleHTTPRequestHandler):
 def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(root/'identity-dist'),**kwargs)
 def do_GET(self):
  p=self.path.split('?')[0]
  if mode in ('texture','missing') and p in ('/environment/golden-slate-albedo.webp','/environment/golden-slate-detail.png'):self.send_error(404);return
  if p=='/models/golden-entrance-details.glb':
   if mode=='missing':self.send_error(404);return
   if mode=='wrong':self.path='/models/doctor.glb';super().do_GET();return
   if mode=='late':time.sleep(7)
  super().do_GET()
 def do_POST(self):
  if self.path!='/__identity':self.send_error(404);return
  n=int(self.headers.get('Content-Length','0'))
  if not 0<n<1000000:self.send_error(400);return
  b=self.rfile.read(n);v=json.loads(b)
  if v['mode']!=mode:self.send_error(400);return
  (out/f'golden-identity-{mode}.json').write_bytes(b);self.send_response(200);self.end_headers()
ThreadingHTTPServer(('127.0.0.1',int(sys.argv[1])),H).serve_forever()
