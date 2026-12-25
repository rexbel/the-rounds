from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from urllib.parse import urlparse,parse_qs
import sys
root=Path(__file__).resolve().parent.parent;label=sys.argv[2];out=root/'native-test'/'results'
class H(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(root/f'd1b-{label}-dist'),**kw)
 def do_POST(self):
  p=urlparse(self.path);name=parse_qs(p.query).get('name',[''])[0];n=int(self.headers.get('Content-Length','0'));ext='png' if p.path=='/__d1b/frame' else 'json' if p.path=='/__d1b/meta' else ''
  if name not in ['entrance','reception','ward'] or not ext or n>12000000 or n<=0:self.send_error(400);return
  (out/f'd1b-{label}-{name}.{ext}').write_bytes(self.rfile.read(n));self.send_response(200);self.end_headers()
ThreadingHTTPServer(('127.0.0.1',int(sys.argv[1])),H).serve_forever()
