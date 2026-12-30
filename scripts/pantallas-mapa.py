import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
src=sys.argv[1]; out=sys.argv[2]
im=Image.open(src).convert('RGB')
def coeffs(dst, srcpts):
    # returns coeffs mapping dst(x,y)->src for PIL PERSPECTIVE
    A=[];B=[]
    for (x,y),(u,v) in zip(dst,srcpts):
        A.append([x,y,1,0,0,0,-u*x,-u*y]);B.append(u)
        A.append([0,0,0,x,y,1,-v*x,-v*y]);B.append(v)
    return np.linalg.solve(np.array(A,float),np.array(B,float)).tolist()
Q1=[(82,267),(427,275),(427,440),(100,458)]
Q2=[(452,272),(704,283),(702,428),(448,437)]
Q3=[(710,284),(899,292),(897,420),(709,431)]
W,H=690,340
rect=[(0,0),(W,0),(W,H),(0,H)]
R=im.transform((W,H),Image.PERSPECTIVE,coeffs(rect,Q1),Image.BICUBIC)
R.save('/tmp/ph/rect.png')
res=im.copy()
S=4
for Q in (Q2,Q3):
    warped=R.transform(im.size,Image.PERSPECTIVE,coeffs(Q,rect),Image.BICUBIC)
    m=Image.new('L',(im.size[0]*S,im.size[1]*S),0)
    ImageDraw.Draw(m).polygon([(x*S,y*S) for x,y in Q],fill=255)
    m=m.resize(im.size,Image.LANCZOS)
    res=Image.composite(warped,res,m)
res.save(out,quality=82)
res.crop((40,230,940,500)).save('/tmp/ph/check.png')
