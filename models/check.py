import sys; sys.stdout.reconfigure(encoding="utf-8")
import openpyxl
p=sys.argv[1]
wf=openpyxl.load_workbook(p); wv=openpyxl.load_workbook(p,data_only=True)
nf=0; errs=[]; none=[]
for ws in wf:
    for row in ws.iter_rows():
        for c in row:
            if isinstance(c.value,str) and c.value.startswith('='):
                nf+=1
                v=wv[ws.title][c.coordinate].value
                if isinstance(v,str) and v.startswith('#'): errs.append((ws.title,c.coordinate,v,c.value[:90]))
                if v is None: none.append((ws.title,c.coordinate))
print('formulas',nf,'errors',len(errs),'none',len(none))
for e in errs[:40]: print(e)
print(none[:10])
