import pymupdf,numpy as np,collections
def fit(mos_pdf,mos_page,des_pdf,des_page):
    a=pymupdf.open(mos_pdf)[mos_page].get_text('words');b=pymupdf.open(des_pdf)[des_page].get_text('words')
    def idx(ws,xmax):
        d=collections.defaultdict(list)
        for w in ws:
            if w[4].startswith('L1.') and w[0]<xmax:d[w[4]].append(((w[0]+w[2])/2,(w[1]+w[3])/2))
        return d
    A=idx(a,770);B=idx(b,1185)
    P=[];Q=[]
    for k in A:
        if k in B and len(A[k])==1 and len(B[k])==1:P.append(A[k][0]);Q.append(B[k][0])
    P=np.array(P);Q=np.array(Q);print('pairs',len(P))
    # similarity: Q = s*P + t  (no rotation)
    s=0;
    for it in range(5):
        if it==0:keep=np.ones(len(P),bool)
        M=np.c_[P[keep,0],np.ones(keep.sum())];sx=np.linalg.lstsq(M,Q[keep,0],rcond=None)[0]
        M2=np.c_[P[keep,1],np.ones(keep.sum())];sy=np.linalg.lstsq(M2,Q[keep,1],rcond=None)[0]
        res=np.hypot(P[:,0]*sx[0]+sx[1]-Q[:,0],P[:,1]*sy[0]+sy[1]-Q[:,1]);keep=res<max(6,np.percentile(res,60)*2)
    print('scale',sx[0],sy[0],'resid median',np.median(res[keep]),keep.sum())
    return sx,sy   # design = sx0*mos_x+sx1 ; design_y = sy0*mos_y+sy1
def zone(x,y):
    def xl(y):
        if y<=271:return 323
        if y<311:return 323-(y-271)*22/40
        if y<=440:return 301
        if y<500:return 301+(y-440)*17/60
        return 320
    def xr(y):
        if y<=295:return 524
        if y<325:return 524+(y-295)*3/30
        if y<426:return 527-(y-325)*27/101
        return 501
    L,R=xl(y),xr(y)
    if y>=172 and y<615 and L<=x<=R:
        return '1.3' if y<302 else ('3.3' if y<426 else '2.3')
    if x<L or (y>=615 and x<R and False):
        pass
    if y>=615:
        return '3.1' if x<352 else '2.2'
    if x<L:
        if y<172:return '1.1' if x<392 else '1.2'
        if y<258:return '1.1'
        if y<520:return '3.2'
        return '3.1'
    # right of centre or top strip
    if y<172:return '1.1' if x<392 else '1.2'
    if y<212+max(0,(x-524))*19/110:return '1.2'
    if y<518:return '2.1'
    return '2.2'
if __name__=='__main__':
    sx,sy=fit('/mnt/user-data/uploads/CHUA DUYET/4-3-1-18--BPTC cốp pha dầm sàn Tầng 1/261114.FSO.SOL.BP2.RFA.MOS.029 Biện pháp thi công cốp pha dầm sàn T1.pdf',37,'/home/claude/work/design/s6.pdf',3)
