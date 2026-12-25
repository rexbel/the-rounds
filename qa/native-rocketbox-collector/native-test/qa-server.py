from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
from urllib.parse import urlparse,parse_qs
import re,sys,json
root=Path(__file__).resolve().parent.parent;name='phase-rocketbox';port=int(sys.argv[1]);directory=root/'qa-dist';out=root/'native-test'/'results';out.mkdir(exist_ok=True)
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(directory),**kwargs)
 def do_POST(self):
  url=urlparse(self.path);length=int(self.headers.get('Content-Length','0'))
  if length<=0 or length>30*1024*1024:self.send_error(413);return
  data=self.rfile.read(length)
  if url.path=='/__qa/report':
   try:json.loads(data)
   except Exception:self.send_error(400);return
   target=out/f'{name}-report.json'
  elif url.path=='/__qa/frame':
   frame=parse_qs(url.query).get('name',[''])[0]
   if not re.fullmatch(r'[a-z0-9-]{1,30}',frame) or not data.startswith(b'\x89PNG\r\n\x1a\n'):self.send_error(400);return
   target=out/f'{name}-{frame}.png'
  elif url.path=='/__qa/video':
   if not data.startswith(b'\x1a\x45\xdf\xa3'):self.send_error(400);return
   target=out/f'{name}-gameplay.webm'
  elif url.path=='/__qa/ambient':
   try:json.loads(data)
   except Exception:self.send_error(400);return
   target=out/f'{name}-ambient.json'
  else:self.send_error(404);return
  target.write_bytes(data);self.send_response(200);self.end_headers();self.wfile.write(b'OK')
ThreadingHTTPServer(('127.0.0.1',port),Handler).serve_forever()
