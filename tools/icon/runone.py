import cv2,os,traceback
cv2.setNumThreads(1)
def one(n):
    import icons as I
    try:
        k,f=I.S[n//30][n%30];a=I.Ic(k,n+11);f(a);os.makedirs('ic',exist_ok=True);cv2.imwrite(f'ic/{n:03d}.png',(a.out()[...,::-1]*255).round().astype('uint8'))
    except Exception:return n,traceback.format_exc()[-300:]
