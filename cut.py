from PIL import Image, ImageFilter
import numpy as np
from scipy import ndimage as N
for a,b in(('s1','stand'),('s2','open'),('room','room')): Image.open(f'src-{a}.jpg').save(f'public/art/{b}.webp',quality=80)
# 토리: 자홍 배경 제거
im=np.asarray(Image.open('src-tori.jpg').convert('RGB')).astype(float)
bg=np.median(np.concatenate([im[:40].reshape(-1,3),im[-20:].reshape(-1,3)]),0); print('bg',bg)
# 자홍 정도: 파랑이 초록보다 얼마나 높은가
k=(im[...,2]-im[...,1]); kb=bg[2]-bg[1]
al=1-np.clip(k/kb,0,1); al=np.clip((al-.12)/.55,0,1)
# 배경과 이어지지 않은 안쪽은 불투명
lab,n=N.label(al<.5); sz=N.sum(al<.5,lab,range(1,n+1)); keep=np.isin(lab,[i+1 for i,s in enumerate(sz) if s>250])
edge=N.binary_dilation(keep,iterations=4); al=np.where(edge,al,1)
rgb=(im-(1-al[...,None])*bg)/np.maximum(al[...,None],.15)
sp=np.minimum(rgb[...,2],rgb[...,1]*1.05+6); rgb[...,2]=np.where(edge,sp,rgb[...,2])
out=np.dstack([np.clip(rgb,0,255),al*255]).astype('uint8')
l2,n=N.label(al>.3); s2=N.sum(al>.3,l2,range(1,n+1)); big=[i+1 for i in np.argsort(s2)[::-1][:3]]; print('조각',sorted(s2)[-5:])
box=sorted([N.find_objects((l2==b).astype(int))[0] for b in big],key=lambda s:s[1].start)
solid=N.binary_erosion(al>.97,iterations=3)
_,ix=N.distance_transform_edt(~solid,return_indices=True)
near=im[ix[0],ix[1]]; fr=~N.binary_erosion(al>.97,iterations=3)
col=np.where(fr[...,None],near,im)
col[...,2]=np.where(fr,np.minimum(col[...,2],col[...,1]*.9+4),col[...,2])
for b,nm in zip(sorted(big,key=lambda b:N.find_objects((l2==b).astype(int))[0][1].start),('hi','think','cheer')):
    mk=N.binary_dilation(l2==b,iterations=3); A=np.where(mk,al,0); y,x=N.find_objects(mk.astype(int))[0]
    c=Image.fromarray(np.dstack([col,A*255]).clip(0,255).astype('uint8')[y,x])
    c.thumbnail((640,900)); c.save(f'public/art/tori-{nm}.webp',quality=86); print(nm,c.size)
# 물건: 흰 배경 제거 (바깥에서 이어진 흰색만)
it=np.asarray(Image.open('src-items.jpg').convert('RGB')).astype(float)
names=[['lemonslice','leaf','heart','mush'],['ribbon','star','cloud','cookie'],['lamp','plant','rug','shelf']]
ys=[0,440,885,1350]; xs=[[0,465,905,1380,1800]]*3
xs=[[0,470,930,1380,1800],[0,470,940,1380,1800],[0,440,868,1380,1800]]
for r in range(3):
  for c in range(4):
    t=it[ys[r]:ys[r+1],xs[r][c]:xs[r][c+1]]; d=255-t.min(2); w=d<16
    lb,n=N.label(w); bd=set(np.unique(np.concatenate([lb[0],lb[-1],lb[:,0],lb[:,-1]])))-{0}
    o=np.isin(lb,list(bd)); m=N.label(~o); ss=N.sum(~o,m[0],range(1,m[1]+1)); 
    mk=np.isin(m[0],[i+1 for i,z in enumerate(ss) if z>max(ss)*.004])
    for i in range(1,n+1):
        if i in bd: continue
        z=lb==i
        if z.sum()>110 and d[z].mean()<5: mk&=~N.binary_dilation(z,iterations=1)
    al=N.gaussian_filter(N.binary_erosion(mk,iterations=1).astype(float),.8)
    yy,xx=np.where(mk); pad=6; Y=slice(max(0,yy.min()-pad),yy.max()+pad); X=slice(max(0,xx.min()-pad),xx.max()+pad)
    q=Image.fromarray(np.dstack([t,al*255]).astype('uint8')[Y,X]); q.thumbnail((360,360)); q.save(f'public/art/{names[r][c]}.webp',quality=86)
