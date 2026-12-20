from pathlib import Path
from PIL import Image,ImageDraw,ImageOps,ImageFilter
import numpy as np
from collections import deque
root=Path(__file__).resolve().parents[1]
pub=root/'public'
out=pub/'skit/kit-faces';out.mkdir(parents=True,exist_ok=True)
# Crop the illustrated heads from the existing expression sheets.
spec={
 'hendrik': (408, (85,28,323,291), [(85,28),(323,28),(323,201),(291,238),(268,266),(235,286),(190,286),(148,264),(117,237),(85,201)]),
 'riel': (407,(82,18,325,284),[(147,18),(260,18),(288,39),(307,67),(320,98),(325,128),(325,195),(294,230),(269,259),(239,279),(186,279),(151,258),(112,228),(82,195),(82,128),(87,98),(102,67),(121,39)]),
 'raffi': (398,(78,18,320,286),[(78,18),(320,18),(320,197),(291,232),(267,260),(232,282),(184,282),(145,259),(110,231),(78,197)]),
 'pakmul': (383,(60,0,323,326),[(60,0),(323,0),(323,228),(294,264),(267,296),(233,314),(177,314),(137,292),(99,260),(60,228)])
}
for name,(width,box,poly) in spec.items():
 for idx in range(6):
  src=pub/'skit/characters'/name/('expr_r%dc%d.png'%(idx//2+1,idx%2+1))
  im=Image.open(src).convert('RGBA')
  # Some sheets have slightly different dimensions. Coordinates follow the neutral sheet.
  sx=im.width/width
  baseh=468 if name=='pakmul' else width
  sy=im.height/baseh
  b=tuple(round(v*(sx if j%2==0 else sy)) for j,v in enumerate(box))
  im=im.crop(b); a=np.array(im)
  rgb=a[:,:,:3].astype(int)
  # Flood only pale neutral pixels connected to the crop boundary.
  candidate=(rgb.min(axis=2)>120)&((rgb.max(axis=2)-rgb.min(axis=2))<(35 if name=='riel' else 100))
  h,w=candidate.shape; seen=np.zeros((h,w),dtype=bool); q=deque()
  for x in range(w):
   for y in (0,h-1):
    if candidate[y,x] and not seen[y,x]:seen[y,x]=True;q.append((y,x))
  for y in range(h):
   for x in (0,w-1):
    if candidate[y,x] and not seen[y,x]:seen[y,x]=True;q.append((y,x))
  while q:
   y,x=q.popleft()
   for yy,xx in ((y-1,x),(y+1,x),(y,x-1),(y,x+1)):
    if 0<=yy<h and 0<=xx<w and candidate[yy,xx] and not seen[yy,xx]:
     seen[yy,xx]=True;q.append((yy,xx))
  mask=Image.new('L',(w,h),0);d=ImageDraw.Draw(mask)
  d.polygon([(round(x*sx)-b[0],round(y*sy)-b[1]) for x,y in poly],fill=255)
  a[:,:,3]=np.minimum(a[:,:,3],np.array(mask)); a[:,:,3][seen]=0
  # Retain the connected head, removing isolated portrait-frame fragments.
  opaque=a[:,:,3]>20; visited=np.zeros((h,w),dtype=bool); largest=[]
  for yy,xx in zip(*np.nonzero(opaque)):
   if visited[yy,xx]:continue
   part=[];q=deque([(yy,xx)]);visited[yy,xx]=True
   while q:
    y,x=q.popleft();part.append((y,x))
    for y2,x2 in ((y-1,x),(y+1,x),(y,x-1),(y,x+1)):
     if 0<=y2<h and 0<=x2<w and opaque[y2,x2] and not visited[y2,x2]:
      visited[y2,x2]=True;q.append((y2,x2))
   if len(part)>len(largest):largest=part
  keep=np.zeros((h,w),dtype=bool)
  if largest:
   yy,xx=zip(*largest);keep[yy,xx]=True
  a[:,:,3][~keep]=0
  Image.fromarray(a).save(out/(name+'-'+str(idx)+'.png'))
# Center the person in each photograph while retaining a softly blurred backdrop.
crops={'riel':(155,580,765,1380),'rafi':(145,520,745,1300),'hendrik':(0,0,1254,1254)}
for name,box in crops.items():
 im=Image.open(pub/'team'/(name+'.jpeg')).convert('RGB')
 bg=ImageOps.fit(im,(1080,860),method=Image.Resampling.LANCZOS).filter(ImageFilter.GaussianBlur(32))
 bg=Image.blend(bg,Image.new('RGB',bg.size,'#132538'),0.32)
 crop=im.crop(box);crop.thumbnail((1080,860),Image.Resampling.LANCZOS)
 # Resize up as well, preserving the full selected portrait.
 factor=min(1080/crop.width,860/crop.height)
 crop=crop.resize((round(crop.width*factor),round(crop.height*factor)),Image.Resampling.LANCZOS)
 mask=Image.new('L',crop.size,255); md=ImageDraw.Draw(mask)
 feather=min(28,crop.width//10)
 for x in range(feather):
  alpha=round(255*x/feather);md.line((x,0,x,crop.height),fill=alpha);md.line((crop.width-1-x,0,crop.width-1-x,crop.height),fill=alpha)
 bg.paste(crop,((1080-crop.width)//2,(860-crop.height)//2),mask)
 target=pub/'team'/(name+'-centered.jpg')
 if not target.exists(): bg.save(target,quality=94)
# Contact sheet for visual review.
sheet=Image.new('RGB',(6*150,4*165),'#384352')
for row,name in enumerate(spec):
 for i in range(6):
  im=Image.open(out/(name+'-'+str(i)+'.png')).convert('RGBA');im.thumbnail((140,155))
  sheet.paste(im,(i*150+(150-im.width)//2,row*165),im)
sheet.save(root/'out/kit-heads-review.png')

