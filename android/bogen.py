"""Schreibt alle Testbilder als kleinen Bogen in Base64 ins Protokoll: python bogen.py <Ordner>"""
import base64, io, pathlib, sys
from PIL import Image
b = sorted(pathlib.Path(sys.argv[1]).glob('*.png'), key=lambda p: int(p.name.split('-')[0]))
bogen = Image.new('RGB', (280 * len(b), 640), '#777')
for i, p in enumerate(b): bogen.paste(Image.open(p).convert('RGB').resize((270, 600)), (280 * i, 0))
o = io.BytesIO(); bogen.save(o, 'JPEG', quality=60); t = base64.b64encode(o.getvalue()).decode()
print([p.name for p in b])
for i in range(0, len(t), 4000): print('BILD:' + t[i:i + 4000])
