"""Build the pinned, game-agnostic EA asset decompressor used by the local reference extractor."""
from pathlib import Path
import concurrent.futures,json,subprocess,urllib.request
REV='12c0a2c198c81719bccdcac7b7e58bde1a93f842'
REPO='47PADO47/nfs-mw'
root=Path(__file__).resolve().parents[1]
target=root/'reports/native-mw/codec'
exe=target/'target/release/decode.exe'
if exe.exists() and (target/'LICENSE-MIT').exists() and (target/'LICENSE-APACHE').exists() and (target/'PROVENANCE.md').exists():
 print(exe)
 raise SystemExit(0)
target.mkdir(parents=True,exist_ok=True)
request=urllib.request.Request(f'https://api.github.com/repos/{REPO}/git/trees/{REV}?recursive=1',headers={'User-Agent':'WidgetGarage-native-reference'})
tree=json.load(urllib.request.urlopen(request))['tree']
paths=[x['path'] for x in tree if x['path'].startswith('libs/ea-compress/src/') and x['path'].endswith('.rs')]
paths+=['LICENSE-MIT','LICENSE-APACHE']
def fetch(src):
 out=target/src.removeprefix('libs/ea-compress/')
 out.parent.mkdir(parents=True,exist_ok=True)
 out.write_bytes(urllib.request.urlopen(f'https://raw.githubusercontent.com/{REPO}/{REV}/{src}').read())
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:list(pool.map(fetch,paths))
(target/'Cargo.toml').write_text('[package]\nname="ea-compress"\nversion="0.1.0"\nedition="2024"\nlicense="MIT OR Apache-2.0"\n[dependencies]\nthiserror="=2.0.21"\n',encoding='utf-8')
(target/'src/bin').mkdir(exist_ok=True)
(target/'src/bin/decode.rs').write_text('fn main(){let a:Vec<String>=std::env::args().collect();let b=std::fs::read(&a[1]).unwrap();let d=ea_compress::huff_decompress(&b).unwrap();std::fs::write(&a[2],d).unwrap();}',encoding='utf-8')
(target/'PROVENANCE.md').write_text(f'Source: https://github.com/{REPO}/tree/{REV}/libs/ea-compress\nOnly the dependency manifest and a small CLI wrapper are local; codec sources retain their original license. No game code is included.\n',encoding='utf-8')
subprocess.run(['cargo','build','--release','--manifest-path',str(target/'Cargo.toml'),'--bin','decode'],check=True,cwd=root)
print(exe)
