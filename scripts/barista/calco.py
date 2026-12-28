from PIL import Image, ImageDraw, ImageFilter, ImageOps
import sys
src=sys.argv[1]
im=Image.open(src).convert('L')
W,H=im.size
d=ImageDraw.Draw(im)
d.rectangle([0,0,W,28],fill=255)            # texto de arriba
d.rectangle([0,640,205,H],fill=255)         # texto de abajo
d.ellipse([505,120,575,190],fill=255)       # botón >
d.polygon([(434,164),(480,186),(480,222),(434,222)],fill=255)  # flecha del mouse
im.save('limpio.png')
S=4
big=im.resize((W*S,H*S),Image.LANCZOS).filter(ImageFilter.GaussianBlur(3))
tinta=big.point(lambda v:0 if v<128 else 255).convert('1')
tinta.save('tinta.bmp')
# silueta: todo lo que no es fondo alcanzable desde afuera
m=big.point(lambda v:255 if v>=128 else 0).convert('L')
ImageDraw.floodfill(m,(10,400),128)
ImageDraw.floodfill(m,(W*S-10,40),128)
for x,y in [(250,430),(250,380),(568,546)]:  # huecos cerrados que en su dibujo son fondo (vaso↔cuello, orilla derecha)
    if m.getpixel((x*S,y*S))==255: ImageDraw.floodfill(m,(x*S,y*S),128)
    else: print('semilla no blanca',x,y,m.getpixel((x*S,y*S)))
sil=m.point(lambda v:255 if v==128 else 0).convert('1')
sil.save('silueta.bmp')
print(W,H)
