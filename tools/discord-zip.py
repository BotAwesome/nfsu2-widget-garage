"""Puts every Discord-Forum folder into Discord-Forum.zip (text + png, colour overview) and Discord-Forum-GIF.zip (text + gif)."""
import os, zipfile
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
for out, ext in (('Discord-Forum.zip', 'png'), ('Discord-Forum-GIF.zip', 'gif')):
    with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
        for n in sorted(x for x in os.listdir('Discord-Forum') if os.path.isdir(f'Discord-Forum/{x}')):
            for e in ('md', ext):
                z.write(f'Discord-Forum/{n}/{n}.{e}')
            if os.path.exists(f'Discord-Forum/{n}/{n} Colours.png'):
                z.write(f'Discord-Forum/{n}/{n} Colours.png')
    print(out, len(zipfile.ZipFile(out).namelist()))
