"""Auditoría estática reproducible. Python 3; no requiere .NET ni librerías externas."""
from pathlib import Path
import hashlib, sqlite3, xml.etree.ElementTree as ET
import re, tempfile, shutil
ROOT = Path(__file__).resolve().parents[1]
CONTENT = ROOT / 'DietaFacil.Windows/Content'
sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
def manifest(p):
    out = {}
    for line in p.read_text(encoding='utf-8-sig').splitlines():
        digest, rel = line.split('  ', 1)
        assert re.fullmatch('[a-f0-9]{64}', digest) and rel not in out, line
        assert not Path(rel).is_absolute() and '..' not in Path(rel).parts
        out[rel] = digest
    return out

def verify(base, entries, manifest_name):
    files = {f.relative_to(base).as_posix() for f in base.rglob('*') if f.is_file()}
    assert files == set(entries) | {manifest_name}, 'Diferencias en los archivos declarados'
    for rel, digest in entries.items():
        assert sha(base / rel) == digest, rel

def include(f):
    rel = f.relative_to(CONTENT)
    return f.is_file() and rel.parts[0] != 'pruebas' and not (len(rel.parts) == 1 and (f.name in ('00_LEEME_PRIMERO_FASE_3.txt', 'motor_29_respaldo.js') or (f.name.startswith('INFORME_') and f.suffix == '.md')))

inner = manifest(CONTENT / 'MANIFEST_SHA256.txt')
with tempfile.TemporaryDirectory() as tmp:
    dest = Path(tmp)
    for f in CONTENT.rglob('*'):
        if include(f):
            target = dest / f.relative_to(CONTENT)
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(f, target)
    verify(dest, inner, 'MANIFEST_SHA256.txt')
    print(f'Publicación simulada: {len(inner)}/{len(inner)} hashes y conjunto exacto.')
    target = dest / 'index.html'; original = target.read_bytes()
    for kind in ('modificado', 'ausente', 'sobrante'):
        if kind == 'modificado': target.write_bytes(original + b'\n')
        elif kind == 'ausente': target.unlink()
        else: (dest / 'sobrante.txt').write_text('prueba')
        try: verify(dest, inner, 'MANIFEST_SHA256.txt')
        except AssertionError: print('Rechazo correcto:', kind)
        else: raise AssertionError('No detectado: ' + kind)
        target.write_bytes(original)
        if kind == 'sobrante': (dest / 'sobrante.txt').unlink()

project = ET.parse(ROOT / 'DietaFacil.Windows/DietaFacil.Windows.csproj').getroot()
for tag, expected in [('Version','4.0.3'), ('AssemblyVersion','4.0.3.0'), ('FileVersion','4.0.3.0'), ('TargetFramework','net10.0-windows'), ('UseWindowsForms','true')]:
    assert project.find('.//' + tag).text == expected, tag
assert project.find(".//PackageReference[@Include='Microsoft.Web.WebView2']").attrib['Version'] == '1.0.2903.40'
assert project.find(".//Target[@Name='RemoveUnusedWebView2Wpf']").attrib['BeforeTargets'] == 'ResolveAssemblyReferences'
for name in ['Crear-Instalador.ps1','Herramientas/Crear-Instalador.ps1']:
    script = (ROOT / name).read_text(encoding='utf-8-sig')
    assert "^4\\.0\\.3\\.0$" in script and 'DietaFacil_4_0_3_OPTIMIZADO' in script
    assert 'Compare-Object' in script and 'Microsoft.Web.WebView2.WinForms.dll' in script
assert 'DietaFacil_4_0_3_OPTIMIZADO' in (ROOT / 'Instalador.iss').read_text(encoding='utf-8-sig')
with sqlite3.connect((ROOT/'DietaFacil.sqlite').as_uri()+'?mode=ro', uri=True) as db:
    assert db.execute('pragma integrity_check').fetchall() == [('ok',)]
    assert db.execute('pragma foreign_key_check').fetchall() == []
    print('SQLite: integridad y relaciones correctas.')
# La comprobación de la entrega completa debe ejecutarse en una extracción fuente limpia,
# antes de crear binarios, o después de retirar los archivos generados por la compilación.
outer = ROOT / 'MANIFESTO_SHA256_ENTREGA.txt'
entries = manifest(outer)
for rel, digest in entries.items(): assert sha(ROOT / rel) == digest, rel
print(f'Entrega: {len(entries)}/{len(entries)} hashes correctos.')
print('No equivale a ejecutar MSBuild, PowerShell, Inno Setup ni Windows.')
