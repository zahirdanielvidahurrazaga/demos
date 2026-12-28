from PIL import Image, ImageDraw
im=Image.open('tinta.bmp').convert('L')
W,H=im.size
for seed in [(220*4,440*4),(140*4,470*4),(215*4,400*4)]:
    print(seed, im.getpixel(seed))
m=im.copy()
ImageDraw.floodfill(m,(220*4,440*4),128)
v=m.point(lambda p:255 if p==128 else 0)
bb=v.getbbox(); print('bbox/4',[x//4 for x in bb], 'area', sum(1 for p in v.getdata() if p)//16)
v.convert('1').point(lambda p:0 if p else 255).save('vaso.bmp')
v.save('vaso.png')
