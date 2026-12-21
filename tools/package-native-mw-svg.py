"""Make the local comparison sheet, portable documentation and SVG review archive."""
import json,pathlib,runpy,shutil,zipfile
from PIL import Image,ImageDraw,ImageFont

root=pathlib.Path(__file__).resolve().parents[1];out=root/'reports/native-mw/svg'
manifest=json.loads((out/'manifest.json').read_text(encoding='utf-8'))
runpy.run_path(str(root/'tools/build-native-mw-svg.py'))['gallery'](manifest)
shutil.copyfile(root/'docs/MW-SVG-CONVERSION.md',out/'CONVERSION-DETAILS.md')
shutil.copyfile(root/'reports/native-mw/reference/state-catalog.json',out/'native-states.json')
validation=json.loads((out/'validation.json').read_text(encoding='utf-8'))
assert not validation['failures'],'Comparison failures must be resolved before packaging'
assert validation['count']==len(manifest['entries']),'Stale validation report'
selected=[e for e in manifest['entries'] if (out/pathlib.Path(e['svg']).with_suffix('.svg-render.png')).exists()]
fontfile=pathlib.Path('C:/Windows/Fonts/arial.ttf');font=ImageFont.truetype(str(fontfile),18);heading=ImageFont.truetype(str(fontfile),30)
width=1280;cardw=608;cardh=266;margin=24;top=128
sheet=Image.new('RGB',(width,top+((len(selected)+1)//2)*(cardh+20)+margin),'#151b20');draw=ImageDraw.Draw(sheet)
draw.text((margin,24),'MW SVG / Original comparison',font=heading,fill='#f2c078')
draw.text((margin,70),'Decoded source left · SVG raster right · original proportions preserved',font=font,fill='#d1dae0')
for i,e in enumerate(selected):
 x=margin+(i%2)*(cardw+16);y=top+(i//2)*(cardh+20)
 draw.rounded_rectangle((x,y,x+cardw,y+cardh),radius=10,fill='#252e36',outline='#495661')
 draw.text((x+14,y+12),e['name'],font=font,fill='#f3f1e8')
 for side,p in enumerate([out/e['original'],out/pathlib.Path(e['svg']).with_suffix('.svg-render.png')]):
  source=Image.open(p).convert('RGBA');scale=min(260/source.width,182/source.height);scale=max(1,int(scale)) if scale>=1 else scale
  image=source.resize((max(1,round(source.width*scale)),max(1,round(source.height*scale))),Image.Resampling.NEAREST)
  panel=Image.new('RGBA',(284,190),'#35414a');pd=ImageDraw.Draw(panel)
  for yy in range(0,190,12):
   for xx in range(0,284,12):
    if (xx//12+yy//12)%2:pd.rectangle((xx,yy,xx+11,yy+11),fill='#2d363e')
  panel.alpha_composite(image,((284-image.width)//2,(190-image.height)//2));sheet.paste(panel.convert('RGB'),(x+14+side*296,y+44))
 draw.text((x+16,y+240),'Original',font=font,fill='#c4cfd6');draw.text((x+312,y+240),'SVG',font=font,fill='#c4cfd6')
sheet.save(out/'comparison.png')
archive=out/'MW-SVG-Reference.zip'
with zipfile.ZipFile(archive,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=6) as z:
 for p in sorted(out.rglob('*')):
  if p.is_file() and p!=archive:z.write(p,p.relative_to(out))
print('Archive',archive,archive.stat().st_size,'bytes')
print('Validation',validation['count'],'SVGs',validation['pixels'],'pixels','max errors',validation['maxAlpha'],validation['maxPremultiplied'],validation['maxComposite'])
