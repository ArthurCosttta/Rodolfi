import bpy,math,os,sys
from pathlib import Path
out = Path(__file__).resolve().parent / 'build' / 'frames'
out.mkdir(exist_ok=True,parents=True)
from math import sin,cos,pi
from mathutils import Vector
b=bpy
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES'
s.cycles.samples=5
s.cycles.max_bounces=3
s.cycles.diffuse_bounces=1
s.cycles.glossy_bounces=2
s.cycles.use_denoising=False
s.render.resolution_x=540;s.render.resolution_y=960
s.render.resolution_percentage=100
s.render.use_persistent_data=True
s.render.image_settings.file_format='PNG'
s.render.image_settings.compression=8
s.world=b.data.worlds.new('studio');s.world.color=(.25,.34,.48)
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
def mat(name,col,metal=0,rough=.3,light=0):
 m=b.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes['Principled BSDF'];n.inputs['Base Color'].default_value=(*col,1);n.inputs['Metallic'].default_value=metal;n.inputs['Roughness'].default_value=rough
 if light:n.inputs['Emission Color'].default_value=(*col,1);n.inputs['Emission Strength'].default_value=light
 return m
red=mat('Cherry',(.66,.014,.018),.62,.214);white=mat('Ice',(.86,.9,.95),.18,.22);glass=mat('Glass',(.005,.013,.025),.52,.155);dark=mat('Rubber',(.014,.019,.027),.22,.34)
silver=mat('Silver',(.51,.55,.63),.94,.19);aqua=mat('Glow',(.025,.77,1),.12,.3,3.4);sky=mat('Mist',(.21,.41,.62),.1,.49)
def axis(p,loc):
 o=b.data.objects.new('axis',None);s.collection.objects.link(o);o.parent=p;o.location=loc;return o
def shape(p,loc,scale,m,r=0,cyl=False,rot=(0,0,0)):
 if cyl:b.ops.mesh.primitive_cylinder_add(vertices=64,radius=1,depth=2)
 elif r:b.ops.mesh.primitive_cube_add()
 else:b.ops.mesh.primitive_uv_sphere_add(segments=40,ring_count=24)
 o=b.context.object;o.scale=scale;b.ops.object.transform_apply(location=False,rotation=False,scale=True);o.parent=p;o.location=loc;o.rotation_euler=rot;o.data.materials.append(m)
 for f in o.data.polygons:f.use_smooth=True
 if r:
  mod=o.modifiers.new('fillet','BEVEL');mod.width=r;mod.segments=7;mod.harden_normals=True
  normal=o.modifiers.new('normals','WEIGHTED_NORMAL')
 return o
def tube(p,pts,m,r):
 c=b.data.curves.new('wire','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=4;sp=c.splines.new('POLY');sp.points.add(len(pts)-1)
 for a,v in zip(sp.points,pts):a.co=(*v,1)
 o=b.data.objects.new('line',c);s.collection.objects.link(o);o.parent=p;c.materials.append(m);return o
root=axis(None,(0,0,0));head=axis(root,(0,0,.33));arms=[];eyes=[]
shape(head,(0,0,0),(1.03,.72,.79),white,.58)
rim=shape(head,(0,-.43,0),(.955,.375,.665),silver,.37)
shape(head,(0,-.462,0),(.936,.373,.646),glass,.37)
for d in [-1,1]:
 eyes.append(shape(head,(d*.36,-.844,.055),(.084,.035,.178),aqua))
 for j in range(3):shape(head,(d*(.462+.048*j),-.836,-.198),(.011,.012,.038),red,rot=(0,.25,0))
 for x,sz,ma,r in [(1.001,.47,dark,.09),(1.126,.463,silver,.03),(1.2,.438,red,.078),(1.299,.285,dark,.018),(1.318,.245,red,.03)]:
  shape(head,(d*x,0,.02),(sz,sz,.112 if x<1.23 else .025),ma,r,True,(0,pi/2,0))
 for j in range(3):shape(head,(d*1.344,(j-1)*.077,.02),(.008,.016,.112 if j==1 else .061),white,.007)
 arm=axis(root,(d*.515,0,-.735));arms.append(arm)
 shape(arm,(0,0,0),(.18,.18,.18),silver)
 shape(arm,(0,0,-.29),(.174,.21,.33),white,.168)
 shape(arm,(0,0,-.524),(.135,.16,.112),red,.087)
 for j in [-1,1]:shape(arm,(0,j*.08,-.65),(.092,.071,.116),dark,.062)
tube(head,[(x*.011,-.843,-.201+(.0011*x*x)) for x in range(-9,10)],aqua,.022)
for y,rad,ma in [(0,.094,red),(-.062,.055,silver)]:
 tube(head,[(1.143*cos(j*pi/80),y,.099+1.02*sin(j*pi/80)) for j in range(81)],ma,rad)
shape(head,(0,0,.977),(.54,.167,.104),dark,.099)
shape(root,(0,0,-.723),(.48,.39,.46),white,.31)
shape(root,(0,0,-.38),(.37,.32,.108),dark,.024,True)
shape(root,(0,0,-1.132),(.316,.316,.125),red,.058,True)
shape(root,(0,0,-1.255),(.237,.237,.038),aqua,.025,True)
shape(root,(0,-.385,-.747),(.21,.042,.101),glass,.041)
bars=[]
for i in range(7):bars.append(shape(root,((i-3)*.045,-.43,-.747),(.013,.008,.05),aqua,.006))
shape(None,(0,0,-2.04),(60,60,.01),sky)
shape(None,(0,0,-1.895),(2.16,2.16,.146),red,.053,True)
shape(None,(0,0,-1.746),(2.145,2.145,.045),white,.04,True)
for rad in [1.71,1.87]:
 tube(None,[(rad*cos(j*pi/100),rad*sin(j*pi/100),-1.698) for j in range(201)],silver,.01)
shape(None,(0,6,2),(30,.1,30),sky)
def point(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
for pos,size,power,col in [((-4,-3,6),4,920,(1,.86,.78)),((4.4,2,3),3,1120,(.62,.86,1)),((-3,2,.8),2.6,550,(.66,.8,1)),((2,-4,1.5),4,230,(1,1,1))]:
 b.ops.object.light_add(type='AREA',location=pos);o=b.context.object;point(o,(0,0,0));o.data.shape='DISK';o.data.size=size;o.data.energy=power;o.data.color=col
b.ops.object.camera_add();cam=b.context.object;s.camera=cam;cam.data.lens=52
def frame(i):
 rim.location.y=-.397 if 44<=i<84 else -.43
 t=i/24;a=t*2*pi;bg=sin(2*a)
 root.location.z=.118*sin(a*1.5-.6)+.04*bg
 root.rotation_euler=(.07*cos(a*1.5),.105*sin(a*1.5),.27*sin(.8*a))
 head.rotation_euler=(.095*sin(a*1.5),.087*sin(1.5*a+.4),.13*cos(.8*a))
 for n,arm in enumerate(arms):arm.rotation_euler=(.29+.22*sin(a*1.5+n),(-1 if n else 1)*(.56+.34*cos(a*1.5+n*pi)+(1.67 if n and 3.75<t<5.44 else 0)*min(1,abs(3.75-t)*6,abs(5.44-t)*5)),0)
 for n,e in enumerate(eyes):
  e.scale.z=max(.075,min(1,min(abs(t-x) for x in ([.75,2.625,4.53,5.72] if n else [.75,2.625,5.72]))*10))
 for j,q in enumerate(bars):q.scale.z=.35+.94*abs(sin(a*2+j*.73))
 if i<44:ang=1.16*(1-i/44)**2-.15;dist=4.6+4.5*(1-(1-i/44)**3);z=1.05+.85*cos(pi*i/44);target=.305
 elif i<84:ang=-1.61+1.29*(i-44)/40;dist=4.89+1.45*((i-44)/40)**2;z=1.29-.65*(i-44)/40;target=.44
 else:ang=-.54+.96*(i-84)/60;dist=10.95-1.86*sin((i-84)*pi/120);z=2.37-2.31*(i-84)/60;target=-.075
 cam.location=(dist*sin(ang),-dist*cos(ang),z);point(cam,(-1.0+.88*(i-44)/40,-.29,target) if 44<=i<84 else (0,0,target))
 s.render.filepath=str(out / ('%03d.png'%i))
 b.ops.render.render(write_still=True)
frames=map(int,sys.argv[sys.argv.index('--')+1:]) if '--' in sys.argv else range(144)
for i in frames:
 if not 0<=i<144:raise ValueError(i)
 frame(i)
