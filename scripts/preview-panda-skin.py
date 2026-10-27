#!/usr/bin/env python3
"""Open the skin collection using the standard local platform simulator."""
import argparse
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path

from preview_server import PreviewHandler

PROJECT = Path(__file__).resolve().parent.parent


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--port', type=int, default=4187)
    args = parser.parse_args()
    with ThreadingHTTPServer(('127.0.0.1', args.port), partial(PreviewHandler, directory=str(PROJECT / 'src'))) as server:
        print('Skin collection: http://127.0.0.1:%d/?simulate=1' % args.port, flush=True)
        server.serve_forever()
