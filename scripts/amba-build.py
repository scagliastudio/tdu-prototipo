import json, math, sys
from shapely.geometry import shape, box, mapping
from shapely.ops import unary_union
D='/tmp/geo/dep/'
NORTE={'VICENTE LOPEZ','SAN ISIDRO','SAN FERNANDO','TIGRE','ESCOBAR','PILAR','MALVINAS ARGENTINAS','JOSE C PAZ','SAN MIGUEL','GENERAL SAN MARTIN'}
OESTE={'TRES DE FEBRERO','HURLINGHAM','MORON','ITUZAINGO','MERLO','MORENO'}
CABA_ON={'COMUNA 10','COMUNA 11','COMUNA 12','COMUNA 13','COMUNA 15'}
NICE={'JOSE C PAZ':'José C. Paz','MORON':'Morón','ITUZAINGO':'Ituzaingó','VICENTE LOPEZ':'Vicente López','GENERAL SAN MARTIN':'San Martín','TRES DE FEBRERO':'Tres de Febrero','LA MATANZA':'La Matanza','LOMAS DE ZAMORA':'Lomas de Zamora','ESTEBAN ECHEVERRIA':'Esteban Echeverría','GENERAL RODRIGUEZ':'General Rodríguez','LUJAN':'Luján','EXALTACION DE LA CRUZ':'Exaltación de la Cruz','CAÑUELAS':'Cañuelas','PRESIDENTE PERON':'Presidente Perón','LANUS':'Lanús','ALMIRANTE BROWN':'Almirante Brown','MARCOS PAZ':'Marcos Paz','FLORENCIO VARELA':'Florencio Varela'}
def nice(n):
  if n in NICE: return NICE[n]
  if n.startswith('COMUNA'): return 'Comuna '+n.split()[1]
  return ' '.join(w.capitalize() if w not in('DE','LA','DEL') else w.lower() for w in n.split())
W0,E0,S0,N0=-59.0,-58.22,-34.80,-34.30
BB=box(W0,S0,E0,N0)
k=math.cos(math.radians(-34.6))
VW=1000; sx=VW/((E0-W0)*k); VH=(N0-S0)*sx
P=lambda x,y:((x-W0)*k*sx,(N0-y)*sx)
feats=[]
for f,src in [(f,'ba') for f in json.load(open(D+'departamentos-buenos_aires.json'))['features']]+[(f,'caba') for f in json.load(open(D+'departamentos-ciudad_autonoma_de_buenos_aires.json'))['features']]:
  g=shape(f['geometry'])
  if not g.is_valid: g=g.buffer(0)
  if not g.intersects(BB): continue
  g=g.intersection(BB).simplify(0.0012,preserve_topology=True)
  if g.is_empty or g.area<1e-6: continue
  n=f['properties']['departamento']
  grp='norte' if n in NORTE else 'oeste' if n in OESTE else ('caba' if n in CABA_ON else 'cabaoff') if src=='caba' else ''
  polys=[g] if g.geom_type=='Polygon' else list(getattr(g,'geoms',[]))
  d=''
  for p in polys:
    if p.geom_type!='Polygon' or p.area<2e-6: continue
    for ring in [p.exterior]+list(p.interiors):
      pts=[P(x,y) for x,y in ring.coords]
      d+='M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in pts)+'Z'
  c=g.representative_point() if g.geom_type!='Polygon' else g.representative_point()
  cx,cy=P(c.x,c.y)
  feats.append({'id':n,'name':nice(n),'g':grp,'d':d,'c':[round(cx),round(cy)]})
# CABA outline (union)
cab=unary_union([shape(f['geometry']).buffer(0) for f in json.load(open(D+'departamentos-ciudad_autonoma_de_buenos_aires.json'))['features']]).simplify(0.001)
cd=''
for p in ([cab] if cab.geom_type=='Polygon' else cab.geoms):
  cd+='M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in [P(*q) for q in p.exterior.coords])+'Z'
pins=[{'id':'sl','name':'CD Santos Lugares','sub':'Tres de Febrero','xy':[round(v) for v in P(-58.5435,-34.6000)]},
      {'id':'pa','name':'Pacheco Trade Center II','sub':'General Pacheco, Tigre','xy':[round(v) for v in P(-58.640,-34.445)]}]
out={'w':VW,'h':round(VH),'features':feats,'caba':cd,'pins':pins}
s=json.dumps(out,ensure_ascii=False,separators=(',',':'))
open(sys.argv[1],'w').write('// Generado desde la cartografía del IGN (github.com/mgaitan/departamentos_argentina).\n// Coberturas y ubicaciones de centros: supuestos a confirmar con TDU.\nexport default '+s+';\n')
print(len(feats),round(VH),len(s))
for f in feats: print(f['g'] or '-',f['name'],f['c'])
