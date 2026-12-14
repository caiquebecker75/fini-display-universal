# recorta cada embalagem (fundo branco do site) no contorno real e guarda o contorno por linha para a malha 3D
import cv2,numpy as np,json,glob,os
SEL={ # id: arquivo, tamanho
 'dentaduras80':'1000x1000_AF_G_DENTADURAS_80G','minhocas80':'1000x1000_AF_G_MINHOCAS_CITRICAS_80G','bananas80':'1000x1000_AF_G-BANANAS_80G',
 'ursinhos80':'1000x1000_AF_G1_URSINHOS_80G','amoras80':'1000x1000_AF_G_AMORAS_80G','beijos80':'1000x1000_AF_G_BEIJOS_80G',
 'oceanitos80':'1000x1000_AF_G_OCEANITOS_80G','ovos80':'1000x1000_AF_G_OVOS_FRITOS_80G','sorvetinho80':'1000x1000_AF_G_SORVETINHO80G',
 'sapo80':'1000x1000_G_SAPO_80G','rato80':'1000x1000_AF_G_RATO_80G','mix80':'1000x1000_MIX_SURPRESA_80G_2','morango80':'MOCKUP_MORANGO_SILVESTRE_80G_1000X1000',
 'dentaduras250':'1000x1000_G_DENTADURAS_250G','minhocas250':'AF_G_MINHOCAS_250G_1000X1000','bananas250':'1000x1000_G_BANANAS_250G','beijos250':'1000x1000_G_BEIJOS_250G',
 'ursinhos250':'1000x1000_G_URSINHOS_250G','minhocascit250':'1000X1000_AF_G_MINHOCAS_CITRICAS_250G','sapo250':'1000x1000_G_SAPO_250G',
 'dentaduras500':'1000x1000_G_DENTADURAS_500G','beijos500':'1000x1000_G_BEIJOS_500G','ursinhos500':'1000x1000_G_URSINHOS_500G','amoras500':'1000x1000_G_AMORAS_500G','minhocas500':'1000x1000_G_MINHOCAS_500G'}
os.makedirs('emb',exist_ok=True);info={}
todos=glob.glob('produtos/*')
for k,n in SEL.items():
    f=[p for p in todos if os.path.splitext(os.path.basename(p))[0].lower()==n.lower()] or [p for p in todos if os.path.basename(p).lower().startswith(n.lower()[:34])]
    if not f: print('FALTA',k,n);continue
    im=cv2.imread(f[0]);h,w=im.shape[:2]
    m=np.zeros((h+2,w+2),np.uint8);t=im.copy()
    for s in((0,0),(w-1,0),(0,h-1),(w-1,h-1)): cv2.floodFill(t,m,s,(0,0,0),(5,)*3,(5,)*3,4|cv2.FLOODFILL_FIXED_RANGE|cv2.FLOODFILL_MASK_ONLY|(255<<8))
    fg=(m[1:-1,1:-1]==0).astype(np.uint8)*255
    n_,lb,st,_=cv2.connectedComponentsWithStats(fg);fg=((lb==1+np.argmax(st[1:,4]))*255).astype(np.uint8)
    cs,_=cv2.findContours(fg,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);fg[:]=0;cv2.drawContours(fg,cs,-1,255,-1)
    # silhueta por linha, suavizada: fecha o vazamento onde o contorno branco do mascote encosta na borda
    x,y,bw,bh=cv2.boundingRect(fg)
    if k.startswith('sapo80'): bh=int(bh*.97)
    from scipy.ndimage import median_filter
    L=np.array([np.where(fg[r]>0)[0].min() if fg[r].any() else x for r in range(y,y+bh)]);R=np.array([np.where(fg[r]>0)[0].max() if fg[r].any() else x+bw for r in range(y,y+bh)])
    L=median_filter(L,int(bh*.22)|1,mode='nearest');R=median_filter(R,int(bh*.22)|1,mode='nearest')
    T=np.array([np.where(fg[:,c]>0)[0].min() if fg[:,c].any() else y for c in range(x,x+bw)]);B=np.array([np.where(fg[:,c]>0)[0].max() if fg[:,c].any() else y+bh for c in range(x,x+bw)])
    T=int(np.median(T));B=int(np.median(B));fg[:]=0
    for i,r in enumerate(range(y,y+bh)):
        if T+1<=r<=B-1: fg[r,L[i]+2:R[i]-1]=255
    x,y,bw,bh=cv2.boundingRect(fg)
    # furo europeu: mancha branca no topo
    faixa=np.zeros_like(fg);faixa[y+int(bh*.01):y+int(bh*.09),x+int(bw*.35):x+int(bw*.65)]=255
    br=((im.min(2)>238)&(faixa>0)).astype(np.uint8)*255
    furo=cv2.dilate(br,np.ones((3,3),np.uint8)) if (br>0).sum()>120 else br*0
    a=cv2.GaussianBlur(fg,(3,3),0);a[furo>0]=0
    # fundo da arte estendido até a borda para não vazar branco
    o=np.dstack([im,a])[y:y+bh,x:x+bw];cv2.imwrite(f'emb/{k}.png',o)
    lin=[]
    for r in np.linspace(0,bh-1,14).astype(int):
        xs=np.where(fg[y+r]>0)[0];lin.append([round((xs.min()-x)/bw,4),round((xs.max()-x)/bw,4)] if len(xs) else [0.02,.98])
    ys,xs=np.where(furo>0)
    info[k]=dict(w=bw,h=bh,asp=round(bw/bh,4),lin=lin,furo=[round(float(xs.mean()-x)/bw,3),round(float(ys.mean()-y)/bh,3)] if len(xs) else None)
    print(k,os.path.basename(f[0]),bw,bh,info[k]['asp'],info[k]['furo'])
json.dump(info,open('emb/info.json','w'))
