"""Rebuild the complete local reference, refreshing unresolved-resource discovery when needed."""
from pathlib import Path
import argparse,hashlib,json,os,subprocess,sys
root=Path(__file__).resolve().parents[1];os.chdir(root)
p=argparse.ArgumentParser(description=__doc__);p.add_argument('--game-dir',default=os.environ.get('NFSMW_GAME_DIR','C:/Games/NFSU 2/Most Wanted Game'));p.add_argument('--rescan',action='store_true');args=p.parse_args();game=Path(args.game_dir).resolve()
cache=root/'reports/native-mw/additional-textures.json';valid=False
if cache.exists():
 data=json.loads(cache.read_text(encoding='utf-8'));valid=str(data.get('gameDir','')).casefold()==str(game).casefold()
 for tex in data.get('textures',{}).values():
  path=game/tex['source']
  if not path.is_file() or hashlib.sha256(path.read_bytes()).hexdigest()!=tex.get('sourceSha256'):valid=False
if args.rescan or not valid:subprocess.run([sys.executable,'tools/find-native-mw-resources.py','--game-dir',str(game)],check=True)
subprocess.run([sys.executable,'tools/build-native-mw-reference.py','--game-dir',str(game)],check=True)
