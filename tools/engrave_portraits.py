"""Turn a public-domain portrait into a line engraving: line weight follows darkness, lines bend with the form."""
import sys, numpy as np
from PIL import Image, ImageOps, ImageFilter
INK=(16,41,43); OUT_W=600
def engrave(src,out,box,W=900,H=1125,pitch=9.5,bend=9,gamma=1.0):
    im=Image.open(src).convert('L'); w,h=im.size
    cx,cy,f=box; cw=w*f; ch=cw*H/W; x0=cx*w-cw/2; y0=cy*h-ch/2
    im=im.crop((int(x0),int(y0),int(x0+cw),int(y0+ch))) if (x0>=0 and y0>=0 and x0+cw<=w and y0+ch<=h) else ImageOps.expand(im,border=int(max(w,h)),fill=int(np.array(im)[:8].mean())).crop((int(x0+max(w,h)),int(y0+max(w,h)),int(x0+max(w,h)+cw),int(y0+max(w,h)+ch)))
    S=2; im=im.resize((W*S,H*S),Image.LANCZOS)
    im=ImageOps.autocontrast(im.filter(ImageFilter.GaussianBlur(2.2*S)),cutoff=1.5)
    g=np.asarray(im,float)/255
    form=np.asarray(im.filter(ImageFilter.GaussianBlur(16*S)),float)/255
    yy,xx=np.mgrid[0:H*S,0:W*S].astype(float)
    d=np.clip(1-g,0,1)**gamma
    ph=(yy+ (form-.5)*bend*S*3 + 5*S*np.sin(xx/(W*S)*np.pi))/(pitch*S)
    tri=np.abs((ph%1)-.5)*2
    a=np.clip((d*0.98-tri)*pitch*S*.55+.5,0,1)*(d>.10)
    ph2=(yy*.62+xx*.78+(form-.5)*bend*S*2)/(pitch*S)          # cross-hatch only in deep shade
    tri2=np.abs((ph2%1)-.5)*2
    a=np.maximum(a,np.clip(((d-.62)*1.1-tri2)*pitch*S*.55+.5,0,1)*(d>.62))
    r=np.sqrt(((xx/(W*S)-.5)/.5)**2+((yy/(H*S)-.5)/.5)**2)
    a*=np.clip((1.0-r)/.16,0,1)
    A=Image.fromarray((a*255).astype('uint8')).resize((W,H),Image.LANCZOS)
    A=A.resize((OUT_W,OUT_W*H//W),Image.LANCZOS); o=Image.new('RGBA',A.size,INK+(0,)); o.putalpha(A.point(lambda v:v//24*24 if v<250 else 255)); o.save(out,'WEBP',quality=60,alpha_quality=70,method=5)
# crop per portrait: centre x, centre y, width (fractions of the source image)
BOX={'leibniz':(.52,.36,.62),'jbernoulli':(.5,.36,.62),'euler':(.50,.36,.80),'hardy':(.48,.34,.52),'ramanujan':(.50,.46,.95),'macmahon':(.48,.42,.95),'polya':(.50,.45,.95),'ono':(.60,.46,.72)}
FACE={'leibniz':(.52,.30,.44),'jbernoulli':(.50,.27,.38),'euler':(.47,.19,.34),'hardy':(.48,.21,.30),'macmahon':(.47,.30,.66),'ramanujan':(.50,.37,.62),'polya':(.50,.40,.86),'ono':(.62,.42,.56)}
def face(src,out,f,size=176):
    im=Image.open(src).convert('L'); w,h=im.size; cx,cy,k=f; s=int(w*k)
    x=max(0,min(w-s,int(cx*w-s/2))); y=max(0,min(h-s,int(cy*h-s/2)))
    im=ImageOps.autocontrast(im.crop((x,y,x+s,y+s)).resize((size,size),Image.LANCZOS),cutoff=1)
    ImageOps.colorize(im,black=INK,mid=(120,150,146),white=(250,252,250)).save(out,'WEBP',quality=80,method=5)
if __name__=='__main__':
    # usage: python engrave_portraits.py SOURCE_FOLDER OUTPUT_FOLDER   (source files named <key>.img)
    from concurrent.futures import ThreadPoolExecutor
    src,out=sys.argv[1],sys.argv[2]
    with ThreadPoolExecutor(3) as ex: list(ex.map(lambda k:engrave(f'{src}/{k}.img',f'{out}/{k}.webp',BOX[k]),BOX))
    for k in FACE: face(f'{src}/{k}.img',f'{out}/{k}-face.webp',FACE[k])
