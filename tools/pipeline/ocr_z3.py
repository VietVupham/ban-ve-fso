import glob,ocr_scan,pymupdf
from multiprocessing import Pool
B=ocr_scan.B
ocr_scan.FILES={'010d':glob.glob(B+'261123*STR.009.A*')[0],'015d':glob.glob(B+'261123*STR.015*')[0]}
if __name__=='__main__':
    jobs=[(c,i) for c,f in ocr_scan.FILES.items() for i in range(len(pymupdf.open(f)))]
    with Pool(3) as p: list(p.imap_unordered(ocr_scan.job,jobs))
    print('DONE')
