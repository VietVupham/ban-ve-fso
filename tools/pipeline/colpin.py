import pymupdf,re,collections,numpy as np,json
def grid(p,xlo=0,xhi=260):
    X={};Y={}
    for w in p.get_text('words'):
        t=w[4];cx=(w[0]+w[2])/2;cy=(w[1]+w[3])/2
        if re.fullmatch(r'P\d{1,2}',t) and (xlo<=cx<xhi): Y.setdefault(t,[]).append(cy)
        elif re.fullmatch(r"P[A-G]'?|PC2",t) and cy<100: X.setdefault(t,[]).append(cx)
    return {k:np.mean(v) for k,v in X.items()},{k:np.mean(v) for k,v in Y.items()}
def fitlin(a,b):
    ks=[k for k in a if k in b];A=np.array([a[k] for k in ks]);B=np.array([b[k] for k in ks]);s,t=np.polyfit(A,B,1);res=np.abs(A*s+t-B);print(len(ks),s,t,res.max());return s,t
if __name__=='__main__':
    A=pymupdf.open('design/s2.pdf')[15];B=pymupdf.open('design/s6.pdf')[3]
    XA,YA=grid(A);XB,YB=grid(B,1200,1300);print(XA,XB,YA,YB,sep='\n')
    sx=fitlin(XA,XB);sy=fitlin(YA,YB)
    W=A.get_text('words');out=collections.defaultdict(list)
    for i,w in enumerate(W):
        if w[4]=='=' and i>0 and i+1<len(W) and W[i-1][4]=='D' and re.fullmatch(r'\d{4}',W[i+1][4]):
            x=(W[i-1][0]+W[i+1][2])/2;y=(w[1]+w[3])/2;out[W[i+1][4]].append((x,y,x*sx[0]+sx[1],y*sy[0]+sy[1]))
    print({k:len(v) for k,v in out.items()})
    json.dump(out,open('colpins.json','w'))
