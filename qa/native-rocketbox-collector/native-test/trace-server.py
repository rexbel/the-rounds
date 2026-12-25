from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
from urllib.parse import urlparse
import sys,json
root=Path(__file__).resolve().parent.parent;name='phase-rocketbox';port=int(sys.argv[1]);directory=root/'facing-dist';out=root/'native-test'/'results';out.mkdir(exist_ok=True)
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(directory),**kwargs)
 def do_POST(self):
  path=urlparse(self.path).path;length=int(self.headers.get('Content-Length','0'))
  if not (0<length<45*1024*1024):self.send_error(413);return
  data=self.rfile.read(length)
  if path=='/__qa/telemetry':
   try:json.loads(data)
   except Exception:self.send_error(400);return
   target=out/f'{name}-motion-telemetry.json'
  elif path=='/__qa/video' and data.startswith(b'\x1a\x45\xdf\xa3'):target=out/f'{name}-motion.webm'
  else:self.send_error(404);return
  target.write_bytes(data);self.send_response(200);self.end_headers();self.wfile.write(b'OK')
ThreadingHTTPServer(('127.0.0.1',port),Handler).serve_forever()
