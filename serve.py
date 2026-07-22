"""Lokale ontwikkelserver.

`python -m http.server` verwerkt één verzoek tegelijk. Een galerijpagina vraagt
zeventien foto's tegelijk op, waardoor verbindingen sneuvelen en afbeeldingen
willekeurig 'kapot' lijken. Deze variant is threaded en stuurt geen caching mee,
zodat je wijzigingen altijd meteen ziet.

    python serve.py [poort]
"""
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class Handler(SimpleHTTPRequestHandler):
    # HTTP/1.1 zet keep-alive aan. Zonder dat opent de browser een losse TCP-
    # verbinding per afbeelding; een galerij van zeventien foto's laat er dan
    # willekeurig een paar sneuvelen.
    protocol_version = 'HTTP/1.1'

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, must-revalidate')
        super().end_headers()

    def log_message(self, fmt, *args):
        if not args or not str(args[0]).endswith('200 -'):
            super().log_message(fmt, *args)


class Server(ThreadingHTTPServer):
    daemon_threads = True
    request_queue_size = 128


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 5177
    server = Server(('127.0.0.1', port), partial(Handler, directory='.'))
    print('SkyView draait op http://localhost:%d  (ctrl+c om te stoppen)' % port)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print('\ngestopt')


if __name__ == '__main__':
    main()
