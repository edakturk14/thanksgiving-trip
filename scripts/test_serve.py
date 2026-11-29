"""Regression checks for the static trip guide and private-file handling."""
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.error import HTTPError
from urllib.request import urlopen
import unittest

from serve import PublicFiles


class QuietFiles(PublicFiles):
    def log_message(self, *args):
        pass


class StaticServerTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.root = Path(__file__).resolve().parents[1]
        cls.server = ThreadingHTTPServer(('127.0.0.1', 0), partial(QuietFiles, directory=str(cls.root)))
        cls.thread = Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()
        cls.base = f'http://127.0.0.1:{cls.server.server_port}'

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()
        cls.thread.join()

    def test_removed_films_are_not_served(self):
        for path in ['/assets/trailer.mp4', '/assets/film-light.mp4']:
            with self.subTest(path=path), self.assertRaises(HTTPError) as error:
                urlopen(self.base + path)
            self.assertEqual(error.exception.code, 404)

    def test_private_files_and_directory_listing_not_served(self):
        for path in ['/scripts/serve.py', '/%2egit/config', '/README.md', '/assets/']:
            with self.subTest(path=path), self.assertRaises(HTTPError) as error:
                urlopen(self.base + path)
            self.assertEqual(error.exception.code, 404)

    def test_homepage_serves(self):
        with urlopen(self.base + '/') as response:
            self.assertEqual(response.status, 200)
            self.assertIn(b'<title>Thanksgiving Trip', response.read())

    def test_private_policy_ignores_case(self):
        # Check the gate directly so Linux also detects case-insensitive-host leaks.
        handler = PublicFiles.__new__(PublicFiles)
        for path in ['/SCRIPTS/serve.py', '/ReAdMe.MD', '/%53CRIPTS/serve.py']:
            with self.subTest(path=path):
                handler.path = path
                self.assertTrue(handler._private_path())


if __name__ == '__main__':
    unittest.main()
