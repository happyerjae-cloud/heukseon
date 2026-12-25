"""Round the exported Blender mesh's lip; preserve original GLB and topology."""
from pathlib import Path
import struct,json,math
root=Path(__file__).resolve().parents[1]
b=(root/'models/heukseon-twisted-vase.glb').read_bytes()
n=struct.unpack_from('<I',b,12)[0]; doc=json.loads(b[20:20+n]); binary=bytearray(b[28+n:])
def offset(a):
 return doc['bufferViews'][a['bufferView']].get('byteOffset',0)+a.get('byteOffset',0)
a=doc['accessors'][0]; count=a['count']; off=offset(a)
p=[list(struct.unpack_from('<3f',binary,off+i*12)) for i in range(count)]
ia=doc['accessors'][2]; ids=struct.unpack_from('<'+'H'*ia['count'],binary,offset(ia))
adj=[set() for _ in p]
for i in range(0,len(ids),3):
 u,v,w=ids[i:i+3];adj[u].update((v,w));adj[v].update((u,w));adj[w].update((u,v))
c,s=math.cos(math.radians(74)),math.sin(math.radians(74))
levels=[y-.17*(c*x-s*z)/.67 for x,y,z in p]
# A gentler, still asymmetric mouth. Blend deformation into the upper neck.
for i,(x,y,z) in enumerate(p):
 t=max(0,min(1,(levels[i]-2.55)/.37));t=t*t*(3-2*t)
 p[i][1]-=.09*(c*x-s*z)/.67*t
weights=[max(0,min(1,(h-2.82)/.09)) for h in levels]
# Local relaxation rounds the existing ceramic wall/rim junction, without a separate ring.
for _ in range(36):
 q=[v[:] for v in p]
 for i,w in enumerate(weights):
  if not w or not adj[i]:continue
  for k in range(3):q[i][k]+=.42*w*(sum(p[j][k] for j in adj[i])/len(adj[i])-p[i][k])
 p=q
norm=[[0.,0.,0.] for _ in p]
for i in range(0,len(ids),3):
 u,v,w=ids[i:i+3];ab=[p[v][k]-p[u][k] for k in range(3)];ac=[p[w][k]-p[u][k] for k in range(3)]
 cross=[ab[1]*ac[2]-ab[2]*ac[1],ab[2]*ac[0]-ab[0]*ac[2],ab[0]*ac[1]-ab[1]*ac[0]]
 for j in (u,v,w):
  for k in range(3):norm[j][k]+=cross[k]
no=offset(doc['accessors'][1])
for i,v in enumerate(p):
 struct.pack_into('<3f',binary,off+i*12,*v)
 length=math.sqrt(sum(x*x for x in norm[i])) or 1
 struct.pack_into('<3f',binary,no+i*12,*(x/length for x in norm[i]))
a['min']=[min(v[k] for v in p) for k in range(3)];a['max']=[max(v[k] for v in p) for k in range(3)]
doc['nodes'][0]['extras']['web_revision']='Rounded lip, reduced mouth slope; original Blender source retained.'
j=json.dumps(doc,separators=(',',':'),ensure_ascii=True).encode();j+=b' '*((-len(j))%4)
out=struct.pack('<III',0x46546c67,2,12+8+len(j)+8+len(binary))+struct.pack('<II',len(j),0x4e4f534a)+j+struct.pack('<II',len(binary),0x004e4942)+binary
(root/'models/heukseon-rounded-vase.glb').write_bytes(out)
assert all(math.isfinite(x) for v in p for x in v)
print('Rounded mesh:',count,'vertices;',sum(w>0 for w in weights),'rim vertices adjusted; topology unchanged')
