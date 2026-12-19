"""Puts every Discord-Forum folder into Discord-Forum.zip (text + png) and Discord-Forum-GIF.zip (text + gif)."""
import os, zipfile
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
for out, ext in (('Discord-Forum.zip', 'png'), ('Discord-Forum-GIF.zip', 'gif')):
    with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
        for n in sorted(os.listdir('Discord-Forum')):
            for e in ('md', ext):
                z.write(f'Discord-Forum/{n}/{n}.{e}')
    print(out, len(zipfile.ZipFile(out).namelist()))
