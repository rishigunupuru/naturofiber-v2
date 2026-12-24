import sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
SL,KE,GR='#2E3A46','#B8975A','#979DA3'
def mark(uid='nf'):
    # geometry measured from the approved artwork (2000x1140 grid)
    st=[]
    k=-2
    while 374+210*k<1900:
        x=374+210*k; c=GR if k%2==0 else KE
        st.append(f'<path fill="{c}" d="M{x} 438h184l-150 262h-184z"/>')
        k+=1
    return f'''<defs><mask id="{uid}-m" maskUnits="userSpaceOnUse" x="200" y="400" width="1600" height="340"><rect x="228" y="438" width="1543" height="262" rx="131" fill="#fff"/><rect x="689" y="400" width="621" height="340" fill="#000"/><rect x="1269" y="464" width="195" height="211" rx="40" fill="#000"/></mask></defs>
<g mask="url(#{uid}-m)">{''.join(st)}</g>
<path fill="{SL}" d="M729 203h162l247 484V203h394v131h-263v170h155v131h-155v305h-164L860 460v480H729z"/>'''
def text_path(txt,font,size,x,y,tr=0):
    f=TTFont(font); gs=f.getGlyphSet(); cmap=f.getBestCmap(); s=size/f['head'].unitsPerEm
    kern={}
    out=[];cx=x
    for ch in txt:
        g=cmap[ord(ch)]; pen=SVGPathPen(gs,ntos=lambda v:('%.1f'%v).rstrip('0').rstrip('.'))
        gs[g].draw(TransformPen(pen,(s,0,0,-s,cx,y))); out.append(pen.getCommands()); cx+=gs[g].width*s+tr
    return ''.join(out),cx
LS='/usr/share/fonts/truetype/liberation/LiberationSans-'
def lockup(size,tx,ty,gap=0,tr=0):
    a,cx=text_path('Naturo',LS+'Bold.ttf',size,tx,ty,tr)
    b,cx2=text_path('Fiber',LS+'Regular.ttf',size,cx+gap,ty,tr)
    return a+b,cx2
if __name__=='__main__':
    out=sys.argv[1]
    open(out+'/mark.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2000 1140" role="img" aria-label="NaturoFiber">{mark()}</svg>')
    size,tx,ty,gap,tr=[float(v) for v in sys.argv[2:7]]
    p,_=lockup(size,tx,ty,gap,tr)
    open(out+'/lockup-test.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2000 501"><rect width="2000" height="501" fill="#fff"/><g transform="translate(46 38.8) scale(.3704)">{mark()}</g><path fill="{SL}" d="{p}"/></svg>')
    open(out+'/mark-test.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2000 1140"><rect width="2000" height="1140" fill="#fff"/>{mark()}</svg>')
