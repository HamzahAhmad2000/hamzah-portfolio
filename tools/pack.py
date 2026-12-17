"""Export and verify the portable, offline version of the website."""
from pathlib import Path
import sys
import zipfile

root = Path('dist')
dest = Path(sys.argv[1]) if len(sys.argv) > 1 else Path('.build/Hamzah_Ahmad_Portfolio_Website.zip')
dest.parent.mkdir(exist_ok=True, parents=True)
files = sorted(p for p in root.rglob('*') if p.is_file())
allowed = {'.webp', '.svg', '.css', '.js', '.html', '.pdf', '.jpg', '.png', '.woff2', '.txt', '.bib'}
assert len(list(root.glob('*.html'))) == 10
assert len(list(root.glob('*.pdf'))) == 1
assert (root / 'index.html').is_file() and (root / 'comic.html').is_file()
assert all(p.suffix in allowed and not p.is_symlink() for p in files)
assert not any(part.startswith('.') for p in files for part in p.parts)
names = [p.relative_to(root).as_posix() for p in files]
assert len(names) == len(set(n.lower() for n in names))
tmp = dest.with_suffix('.zip.part')
with zipfile.ZipFile(tmp, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
    for path, name in zip(files, names):
        archive.write(path, name)
with zipfile.ZipFile(tmp) as archive:
    assert archive.namelist() == names
    assert archive.testzip() is None
    for path, name in zip(files, names):
        assert path.read_bytes() == archive.read(name)
tmp.replace(dest)
print(f'{dest} · {len(files)} files · {dest.stat().st_size:,} bytes')
