import numpy as np
from PIL import Image,ImageFilter
C=144;A=Image.new('RGB',(15*C,14*C))
for n in range(210):
    im=Image.open(f'ic/{n:03d}.png').convert('RGB').resize((C,C),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1,45,1));A.paste(im,(n%15*C,n//15*C))
A.save('../../ui/skills.webp',quality=86,method=6);import os;print(os.path.getsize('../../ui/skills.webp'))
