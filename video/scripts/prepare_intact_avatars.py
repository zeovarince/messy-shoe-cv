from pathlib import Path
from PIL import Image
root=Path(__file__).resolve().parents[1]/'public/skit'
out=root/'speaker-avatars'
out.mkdir(exist_ok=True)
for name in ('hendrik','riel','raffi'):
    image=Image.open(root/'characters'/name/'body.png').convert('RGBA')
    image=image.crop((0,0,image.width,round(image.height*0.56)))
    image=image.crop(image.getbbox())
    image.thumbnail((360,480),Image.Resampling.LANCZOS)
    image.save(out/(name+'-intact.png'))
