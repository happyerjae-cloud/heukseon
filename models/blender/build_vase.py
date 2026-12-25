import bpy, math, os, json
from mathutils import Vector
# Blender's Text Editor can expose __file__ as /build_vase.py, even when the
# script was loaded from disk. Use the explicitly configured project location.
PROJECT_ROOT='/Users/jeongjae/Desktop/heukseon'
ROOT=os.path.join(PROJECT_ROOT,'models','blender')
os.makedirs(ROOT,exist_ok=True)
# Verify destination before changing the user's current scene.
probe=os.path.join(ROOT,'.heukseon-write-check')
with open(probe,'w') as f:f.write('ok')
os.remove(probe)
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
# Deliberately art-directed cross sections, not the previous browser geometry.
# height, breadth, depth, lateral shift, twist degrees
sections=[(0,.40,.31,0,-24),(.035,.43,.33,0,-24),(.10,.45,.35,0,-23),
(.30,.54,.43,-.02,-21),(.58,.69,.53,-.045,-17),(.90,.83,.62,-.05,-11),
(1.18,.89,.64,-.025,-2),(1.43,.86,.61,.025,10),(1.67,.77,.55,.085,23),
(1.90,.64,.46,.14,38),(2.10,.53,.40,.17,51),(2.27,.49,.38,.17,59),
(2.43,.51,.39,.14,65),(2.60,.56,.42,.10,69),(2.77,.62,.46,.05,72),
(2.90,.66,.49,.015,74),(2.94,.67,.50,0,74)]
N=96; verts=[];faces=[]
for z,rx,ry,cx,deg in sections:
 h=z/2.94; ang=math.radians(deg)
 for i in range(N):
  a=i*2*math.pi/N;c=math.cos(a);s=math.sin(a)
  # Broad soft planes turn together, so highlights describe a sweeping diagonal.
  power=.88; x=rx*math.copysign(abs(c)**power,c);y=ry*math.copysign(abs(s)**power,s)
  xx=x*math.cos(ang)-y*math.sin(ang)+cx; yy=x*math.sin(ang)+y*math.cos(ang)
  tilt=.17*(x/.67)*h**5
  verts.append((xx,yy,z+tilt))
for j in range(len(sections)-1):
 for i in range(N):
  k=j*N+i;n=j*N+(i+1)%N;faces.append((k,n,n+N,k+N))
faces.append(tuple(reversed(range(N))))
mesh=bpy.data.meshes.new('S_Curve_Editable_Cage');mesh.from_pydata(verts,[],faces);mesh.update()
vase=bpy.data.objects.new('HEUKSEON_B_Twisted_Curve',mesh);bpy.context.collection.objects.link(vase)
bpy.context.view_layer.objects.active=vase;vase.select_set(True)
for p in mesh.polygons:p.use_smooth=True
sub=vase.modifiers.new('01 — Continuous sculpted curvature','SUBSURF');sub.levels=2;sub.render_levels=2
solid=vase.modifiers.new('02 — Ceramic wall and closed base','SOLIDIFY');solid.thickness=.055;solid.offset=-1;solid.use_even_offset=True
bevel=vase.modifiers.new('03 — Soft ceramic lip','BEVEL');bevel.width=.018;bevel.segments=3
vase['design_reference']='B. 비틀린 곡선 — generated concept, reinterpreted as consistent 3D geometry'
vase['construction']='Editable cross-section mesh; subdivision, wall thickness and rim bevel remain editable.'
vase['units_note']='Conceptual proportions, not a fabrication-ready or kiln-validated object.'
mat=bpy.data.materials.new('Glaze_Ivory');mat.use_nodes=True
bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=(.73,.67,.55,1);bs.inputs['Roughness'].default_value=.32;bs.inputs['Coat Weight'].default_value=.18;bs.inputs['Coat Roughness'].default_value=.32
noise=mat.node_tree.nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=190;noise.inputs['Detail'].default_value=2
bump=mat.node_tree.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.12;bump.inputs['Distance'].default_value=.009
mat.node_tree.links.new(noise.outputs['Fac'],bump.inputs['Height']);mat.node_tree.links.new(bump.outputs['Normal'],bs.inputs['Normal']);vase.data.materials.append(mat)
# GLB receives physically based scalar material; Blender's procedural grain is preview-only.
bpy.ops.export_scene.gltf(filepath=os.path.join(ROOT,'../heukseon-twisted-vase.glb'),export_format='GLB',use_selection=True,export_apply=True,export_extras=True)
scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=32;scene.cycles.use_denoising=True
scene.world.color=(.3,.3,.3);scene.world.use_nodes=True;scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.62,.60,.56,1);scene.world.node_tree.nodes['Background'].inputs[1].default_value=.35
floor_mat=bpy.data.materials.new('Warm stone backdrop');floor_mat.diffuse_color=(.52,.49,.44,1)
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.015));floor=bpy.context.object;floor.name='Studio floor';floor.data.materials.append(floor_mat)
def light(name,loc,power,size):
 bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.name=name;o.data.energy=power;o.data.shape='DISK';o.data.size=size;o.rotation_euler=(Vector((0,0,1.4))-o.location).to_track_quat('-Z','Y').to_euler()
light('Large softbox left',(-4,-4,7),650,5);light('Soft fill',(4,-1,5),220,4);light('Rim light',(0,4,6),450,3)
bpy.ops.object.camera_add(location=(4,-7,3.4));camera=bpy.context.object;scene.camera=camera;camera.rotation_euler=(Vector((0,0,1.45))-camera.location).to_track_quat('-Z','Y').to_euler();camera.data.type='ORTHO';camera.data.ortho_scale=4.2
scene.render.resolution_x=1000;scene.render.resolution_y=1100;scene.render.resolution_percentage=100
scene.view_settings.view_transform='AgX';scene.render.image_settings.file_format='PNG'
# Pack original concept into the blend for convenient comparison.
ref=os.path.join(ROOT,'../../assets/concept-b.png');img=bpy.data.images.load(ref);img.pack()
for obj in bpy.context.selected_objects:obj.select_set(False)
vase.select_set(True);bpy.context.view_layer.objects.active=vase
for area in (bpy.context.screen.areas if bpy.context.screen else []):
 if area.type=='VIEW_3D':
  area.spaces.active.region_3d.view_distance=6
  area.spaces.active.region_3d.view_location=(0,0,1.4)
# Save working single-object studio before building render-only triptych.
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT,'heukseon-twisted-vase.blend'))
# Three views rendered from the SAME mesh, not three independently generated pictures.
vase.location.x=-2.6;vase.rotation_euler.z=math.radians(12)
for x,deg in [(0,57),(2.6,102)]:
 o=vase.copy();o.data=vase.data;bpy.context.collection.objects.link(o);o.location.x=x;o.rotation_euler.z=math.radians(deg)
camera.location=(0,-10,4.2);camera.rotation_euler=(Vector((0,0,1.45))-camera.location).to_track_quat('-Z','Y').to_euler();camera.data.ortho_scale=8.7
scene.render.resolution_x=1600;scene.render.resolution_y=850;scene.render.filepath=os.path.join(ROOT,'heukseon-three-views.png')
bpy.ops.render.render(write_still=True)
# Validate evaluated model, including shell/rim modifiers.
deps=bpy.context.evaluated_depsgraph_get();evaluated=vase.evaluated_get(deps);m=evaluated.to_mesh()
counts={}
for p in m.polygons:
 for edge in p.edge_keys:counts[edge]=counts.get(edge,0)+1
report={'vertices':len(m.vertices),'faces':len(m.polygons),'boundary_edges':sum(v==1 for v in counts.values()),'nonmanifold_edges':sum(v>2 for v in counts.values()),'finite':all(math.isfinite(c) for v in m.vertices for c in v.co)}
with open(os.path.join(ROOT,'mesh-check.json'),'w') as f:json.dump(report,f,indent=2)
print('HEUKSEON_VALIDATION',report)
evaluated.to_mesh_clear()
