import argparse, hashlib, os, pathlib, re, stat, sys, zipfile

def digest(data): return hashlib.sha256(data).hexdigest()
def require(ok, message):
    if not ok: raise ValueError(message)

def safe_component(part):
    return (part not in ('', '.', '..') and not part.endswith('.')
            and re.fullmatch(r'[A-Za-z0-9_.@+-]+', part)
            and not re.fullmatch(r'CON|PRN|AUX|NUL|COM[0-9]|LPT[0-9]', part.split('.')[0], re.I))


def validate_destination(root):
    # Require an existing trusted parent; do not resolve away symlinks.
    for parent in reversed(root.absolute().parents):
        info = parent.lstat()
        require(stat.S_ISDIR(info.st_mode) and not stat.S_ISLNK(info.st_mode)
                and not (getattr(info, 'st_file_attributes', 0) & 0x400),
                f'Unsafe extraction ancestor: {parent}')
    require(not os.path.lexists(root), 'Output already exists')


def verify(archive, expected, output):
    root = pathlib.Path(output)
    require(re.fullmatch(r'[0-9a-fA-F]{64}', expected), 'Invalid archive SHA-256')
    require(digest(pathlib.Path(archive).read_bytes()) == expected.lower(), 'Archive digest mismatch')
    with zipfile.ZipFile(archive) as z:
        files = {}
        seen = set()
        for entry in z.infolist():
            name = entry.filename
            parts = name.rstrip('/').split('/')
            require(all(safe_component(p) for p in parts), 'Unsafe ZIP path')
            require((entry.external_attr >> 16) & 0o170000 not in (0o120000,), 'Symlink rejected')
            key = name.rstrip('/').lower()
            require(key not in seen, 'Duplicate ZIP path')
            seen.add(key)
            if entry.is_dir(): continue
            files[name] = z.read(entry)
        manifest = files.pop('recovery.sha256').decode('utf-8')
        hashes = {}
        for line in manifest.splitlines():
            match = re.fullmatch(r'([0-9a-f]{64})  (.+)', line)
            require(match, 'Invalid manifest line')
            h, name = match.groups()
            require(name not in hashes, 'Duplicate manifest path')
            hashes[name] = h
        require(set(files) == {'site/'+name for name in hashes}, 'Manifest coverage mismatch')
        for name,h in hashes.items(): require(digest(files['site/'+name]) == h, 'File digest mismatch: '+name)
        required = ['index.html','sw.js','THIRD-PARTY-NOTICES.md','licenses/INDEX.txt','licenses/Firebase-UPSTREAM-LICENSE.txt','licenses/node_modules__tslib__CopyrightNotice.txt']
        require(all(n in hashes for n in required), 'Required recovery files missing')
        require(files['site/sw.js'].replace(b'\r\n', b'\n') == (pathlib.Path(__file__).resolve().parent.parent/'recovery/sw.js').read_bytes().replace(b'\r\n', b'\n'), 'Unexpected recovery worker')
        require(hashes[required[4]] == '065e45b5674f9bf76670496e5472611b3fbd87fbeaf99336725430a9909cb687', 'Firebase license mismatch')
        validate_destination(root)
        root.mkdir(parents=False, exist_ok=False)
        for name in hashes:
            target = root / name
            target.parent.mkdir(parents=True, exist_ok=True)
            with target.open("xb") as stream:
                stream.write(files['site/'+name])
    print(f'Verified {len(hashes)} recovery files')


def main():
    parser = argparse.ArgumentParser(description='Verify and extract a UNS recovery archive into a fresh directory.')
    parser.add_argument('archive')
    parser.add_argument('expected', help='Trusted SHA-256 hex digest')
    parser.add_argument('output', help='New directory under an existing trusted parent')
    args = parser.parse_args()
    try:
        verify(args.archive, args.expected, args.output)
    except (ValueError, OSError, KeyError, RuntimeError, zipfile.BadZipFile) as exc:
        print(f'Recovery verification failed: {exc}', file=sys.stderr)
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
