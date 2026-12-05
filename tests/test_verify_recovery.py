import importlib.util
import pathlib
import tempfile
import unittest

spec = importlib.util.spec_from_file_location('verifier', pathlib.Path(__file__).resolve().parents[1] / 'scripts/verify-recovery.py')
v = importlib.util.module_from_spec(spec)
spec.loader.exec_module(v)

class DestinationTests(unittest.TestCase):
    def test_fresh_destination(self):
        with tempfile.TemporaryDirectory() as d:
            v.validate_destination(pathlib.Path(d) / 'new')

    def test_existing_destination(self):
        with tempfile.TemporaryDirectory() as d:
            with self.assertRaises(ValueError):
                v.validate_destination(pathlib.Path(d))

    def test_missing_parent(self):
        with tempfile.TemporaryDirectory() as d:
            with self.assertRaises(OSError):
                v.validate_destination(pathlib.Path(d) / 'missing' / 'new')

    def test_symlink_ancestor(self):
        with tempfile.TemporaryDirectory() as d:
            root = pathlib.Path(d)
            (root / 'real').mkdir()
            try:
                (root / 'link').symlink_to(root / 'real', target_is_directory=True)
            except OSError as exc:
                self.skipTest(str(exc))
            with self.assertRaises(ValueError):
                v.validate_destination(root / 'link' / 'new')
            self.assertFalse((root / 'real' / 'new').exists())

    def test_unsafe_components(self):
        for name in ('..', 'NUL.txt', 'COM1', 'foo.', 'a\\b'):
            self.assertFalse(v.safe_component(name))
        self.assertTrue(v.safe_component('index-Abc.js'))

if __name__ == '__main__':
    unittest.main()
