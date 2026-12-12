from pathlib import Path
import http.server,functools,webbrowser,sys
base=Path(__file__).resolve().parent
root=base/'dist' if (base/'dist').is_dir() else base
if not (root/'index.html').exists():raise SystemExit('Falta la compilación. Ejecuta npm run build.')
with http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root))) as server:
 url='http://127.0.0.1:%d/'%server.server_port
 print(url,flush=True)
 if '--test' not in sys.argv:webbrowser.open(url)
 print('Cierra esta ventana para terminar la sesión local.')
 try:server.serve_forever()
 except KeyboardInterrupt:pass
