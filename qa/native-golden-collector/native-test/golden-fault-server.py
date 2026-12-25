from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
import sys,time
root=Path(__file__).resolve().parent.parent
mode=sys.argv[2]
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(root/'qa-dist'),**kwargs)
 def do_GET(self):
  if mode=='texture' and self.path.split('?')[0] in ('/environment/golden-slate-albedo.webp','/environment/golden-slate-detail.png'):
   self.send_error(404,'Intentional optional slate texture missing');return
  if self.path.split('?')[0]=='/models/golden-entrance-details.glb':
   if mode=='missing':self.send_error(404,'Intentional optional art missing');return
   if mode=='wrong':self.path='/models/doctor.glb';super().do_GET();return
   if mode=='late':time.sleep(7)
  super().do_GET()
ThreadingHTTPServer(('127.0.0.1',int(sys.argv[1])),Handler).serve_forever()
