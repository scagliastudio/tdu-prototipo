import json, math, sys
from shapely.geometry import shape, box, Polygon, MultiPolygon, LineString
from shapely.ops import unary_union, polygonize, linemerge, snap
from shapely import set_precision
sys.path.insert(0,'/mnt/project-files/prototipo-tdu-react')
D='/tmp/geo/dep/'
src=open('/mnt/project-files/prototipo-tdu-react/scripts-amba-build.py').read()
ns={}; exec(src.split("W0,E0")[0].split("D='/tmp/geo/dep/'")[1],ns)  # NORTE, OESTE, CABA_ON, NICE, nice
NORTE,OESTE,CABA_ON,nice=ns['NORTE'],ns['OESTE'],ns['CABA_ON'],ns['nice']
W0,E0,S0,N0=-59.0,-58.22,-34.80,-34.30
BB=box(W0,S0,E0,N0); BBX=BB.buffer(0.05)
k=math.cos(math.radians(-34.6)); VW=1000; sx=VW/((E0-W0)*k); VH=(N0-S0)*sx
P=lambda x,y:((x-W0)*k*sx,(N0-y)*sx)
items=[]
for fn,s in [('departamentos-buenos_aires.json','ba'),('departamentos-ciudad_autonoma_de_buenos_aires.json','caba')]:
  for f in json.load(open(D+fn))['features']:
    g=shape(f['geometry']).buffer(0)
    if not g.intersects(BBX): continue
    items.append([f['properties']['departamento'],s,g.intersection(BBX)])
# snap CABA to the BA neighbours so the two datasets meet
ba=unary_union([g for n,s,g in items if s=='ba'])
for it in items:
  if it[1]=='caba': it[2]=snap(it[2],ba,0.0015).buffer(0)
# CABA wins over overlapping BA; the rest of the overlaps go to the first
caba_all=unary_union([g for n,s,g in items if s=='caba'])
for it in items:
  if it[1]=='ba': it[2]=it[2].difference(caba_all).buffer(0)
# planar topology: node every boundary, simplify each edge once, rebuild faces
lines=unary_union([g.boundary for n,s,g in items]+[BBX.boundary])
merged=linemerge(lines)
edges=list(merged.geoms) if hasattr(merged,'geoms') else [merged]
TOL=0.0022
simp=[e.simplify(TOL,preserve_topology=False) for e in edges]
simp=[e for e in simp if e.length>0]
faces=list(polygonize(unary_union(simp)))
owner={}
for i,fc in enumerate(faces):
  pt=fc.representative_point(); best=None;ba_=0
  for j,(n,s,g) in enumerate(items):
    a=g.intersection(fc).area
    if a>ba_: ba_,best=a,j
  if best is not None and ba_>0.3*fc.area: owner.setdefault(best,[]).append(fc)
  elif fc.area<2e-5:
    # sliver/gap: give it to the neighbour with the longest shared border
    bestj=max(range(len(items)),key=lambda j:items[j][2].boundary.intersection(fc.buffer(1e-6)).length)
    if items[bestj][2].distance(fc)<1e-4: owner.setdefault(bestj,[]).append(fc)
feats=[]
def path(g):
  d=''
  for p in ([g] if g.geom_type=='Polygon' else g.geoms):
    if p.area<1e-6: continue
    for ring in [p.exterior]+list(p.interiors):
      d+='M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in (P(*q) for q in ring.coords[:-1]))+'Z'
  return d
for j,fl in owner.items():
  n,s,_=items[j]
  g=unary_union(fl).intersection(BB)
  if g.is_empty or g.area<1e-6: continue
  if g.geom_type=='GeometryCollection': g=unary_union([x for x in g.geoms if x.area>0])
  grp='norte' if n in NORTE else 'oeste' if n in OESTE else ('caba' if n in CABA_ON else 'cabaoff') if s=='caba' else ''
  c=g.representative_point(); cx,cy=P(c.x,c.y)
  feats.append({'id':n,'name':nice(n),'g':grp,'d':path(g),'c':[round(cx),round(cy)],'_g':g})
cab=unary_union([f['_g'] for f in feats if f['g'] in('caba','cabaoff')])
cd=''.join('M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in (P(*q) for q in p.exterior.coords[:-1]))+'Z' for p in ([cab] if cab.geom_type=='Polygon' else cab.geoms) if p.area>1e-6)
for f in feats: del f['_g']
pins=[{'id':'sl','name':'CD Santos Lugares','sub':'Tres de Febrero','xy':[round(v) for v in P(-58.5435,-34.6000)]},
      {'id':'pa','name':'Pacheco Trade Center II','sub':'General Pacheco, Tigre','xy':[round(v) for v in P(-58.640,-34.445)]}]
out={'w':VW,'h':round(VH),'features':feats,'caba':cd,'pins':pins}
s=json.dumps(out,ensure_ascii=False,separators=(',',':'))
open(sys.argv[1],'w').write('// Generado desde la cartografía del IGN (github.com/mgaitan/departamentos_argentina), con topología compartida.\n// Coberturas y ubicaciones de centros: supuestos a confirmar con TDU.\nexport default '+s+';\n')
print(len(feats),len(s),pins)
