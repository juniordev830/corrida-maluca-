"""Create a deterministic private web ZIP from the three generated files."""
import hashlib
import io
from pathlib import Path
import sys
import zipfile

ROOT = Path(__file__).resolve().parents[1]


def build(destination):
    files = {}
    for name, source in [('index.html', 'jogo-corrida.html'), ('game.js', 'game.js'), ('styles.css', 'styles.css')]:
        path = ROOT / 'www' / name
        if not path.is_file() or path.is_symlink() or path.read_bytes() != (ROOT / source).read_bytes():
            raise ValueError('Rebuild www before packaging; missing, linked or stale asset')
        files[name] = path.read_bytes()
    files['README.md'] = (ROOT / 'README.md').read_bytes()
    files['SHA256SUMS'] = ''.join(f'{hashlib.sha256(value).hexdigest()}  {name}\n' for name, value in sorted(files.items())).encode()
    buffer = io.BytesIO()
    with zipfile.ZipFile(buffer, 'w', compression=zipfile.ZIP_STORED) as archive:
        for name, value in sorted(files.items()):
            entry = zipfile.ZipInfo(name, (1980, 1, 1, 0, 0, 0))
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            archive.writestr(entry, value)
    with destination.open('xb') as out:
        out.write(buffer.getbuffer())


if __name__ == '__main__':
    if len(sys.argv) != 2:
        raise SystemExit('Use: python3 scripts/package-web.py output.zip')
    build(Path(sys.argv[1]))
