from pathlib import Path
from PIL import Image, ImageDraw

root=Path(__file__).resolve().parents[1]/'public/skit'
out=root/'speaker-avatars'
out.mkdir(exist_ok=True)
for name in ('hendrik','riel','raffi'):
    body=Image.open(root/'characters'/name/'body.png').convert('RGBA')
    w,h=body.size
    body=body.crop((0,0,w,round(h*0.56)))
    intact=body.crop(body.getbbox())
    intact.thumbnail((360,480),Image.Resampling.LANCZOS)
    intact.save(out/f'{name}-intact.png')
    # Replace the original head with the matching expression artwork.
    hw,hh=round(w*0.47),round(h*0.185)
    x=(w-hw)//2
    mask=Image.new('L',body.size,255)
    d=ImageDraw.Draw(mask)
    d.polygon([(x-8,0),(x+hw+8,0),(x+hw+8,round(hh*0.70)),
        (x+hw*0.82,hh+6),(x+hw*0.18,hh+6),(x-8,round(hh*0.70))],fill=0)
    for expr in range(6):
        base=body.copy()
        from PIL import ImageChops
        base.putalpha(ImageChops.multiply(base.getchannel('A'),mask))
        face=Image.open(root/'kit-faces'/f'{name}-{expr}.png').convert('RGBA')
        face=face.crop(face.getbbox()).resize((hw,hh),Image.Resampling.LANCZOS)
        base.alpha_composite(face,(x,4))
        bbox=base.getbbox()
        if bbox: base=base.crop(bbox)
        base.thumbnail((360,480),Image.Resampling.LANCZOS)
        base.save(out/f'{name}-{expr}.png')
