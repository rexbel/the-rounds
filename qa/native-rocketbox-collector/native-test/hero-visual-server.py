from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from urllib.parse import urlparse,parse_qs
import sys
root=Path(__file__).resolve().parent.parent;label=sys.argv[2];out=root/'native-test'/'results';out.mkdir(exist_ok=True)
class H(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(root/'hero-visual-dist'),**kw)
 def do_GET(self):
  if label=='missing' and self.path.split('?')[0]=='/models/playable-doctor-rocketbox.glb':self.send_error(404,'Intentional playable model missing');return
  super().do_GET()
 def do_POST(self):
  p=urlparse(self.path);name=parse_qs(p.query).get('name',[''])[0];n=int(self.headers.get('Content-Length','0'))
  if name not in ['intro','game','front','side','back','close','warm'] or n>10000000 or n<=0:self.send_error(400);return
  ext='png' if p.path=='/__hero/frame' else 'json' if p.path=='/__hero/meta' else ''
  if not ext:self.send_error(400);return
  (out/f'hero-{label}-{name}.{ext}').write_bytes(self.rfile.read(n));self.send_response(200);self.end_headers()
ThreadingHTTPServer(('127.0.0.1',int(sys.argv[1])),H).serve_forever()
