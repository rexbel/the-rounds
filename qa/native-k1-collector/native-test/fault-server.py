from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
import sys,time
root=Path(__file__).resolve().parent.parent
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(root/(sys.argv[2] if len(sys.argv)>2 else 'dist')),**kwargs)
 def do_GET(self):
  if self.path.split('?')[0]=='/models/hospital.glb':
   time.sleep(15);
   if len(sys.argv)>3 and sys.argv[3]=='late-success':super().do_GET();return
   self.send_error(503,'Intentional required-asset failure for isolated QA');return
  super().do_GET()
ThreadingHTTPServer(('127.0.0.1',int(sys.argv[1])),Handler).serve_forever()
