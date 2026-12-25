from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from urllib.parse import urlparse,parse_qs
import sys,json
root=Path(__file__).resolve().parent.parent;label=sys.argv[2];out=root/'native-test'/'results';out.mkdir(exist_ok=True)
class H(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(root/'golden-dist'),**kw)
 def do_POST(self):
  p=urlparse(self.path);name=parse_qs(p.query).get('name',[''])[0];length=int(self.headers.get('Content-Length','0'))
  if name not in ['normal','locked'] or length>10000000 or length<=0:self.send_error(400);return
  b=self.rfile.read(length);ext='png' if p.path=='/__golden/frame' else 'json' if p.path=='/__golden/meta' else ''
  if not ext:self.send_error(400);return
  (out/f'golden-{label}-{name}.{ext}').write_bytes(b);self.send_response(200);self.end_headers()
ThreadingHTTPServer(('127.0.0.1',int(sys.argv[1])),H).serve_forever()
