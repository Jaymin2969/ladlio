import bpy as b,os,sys
b.ops.wm.read_factory_settings(use_empty=True)
b.ops.import_scene.fbx(filepath=os.path.abspath('Chef_Female_01_facial.fbx'),use_anim=False,use_custom_props=False)
o=next(o for o in b.context.scene.objects if o.type=='MESH')
arm=next(o for o in b.context.scene.objects if o.type=='ARMATURE')
for k in list(o.data.shape_keys.key_blocks)[::-1]:
 if k.name=='Basis':continue
 if k.name.startswith('AA_VI_') and 'Sil' not in k.name:
  k.name='mouth_'+k.name.split('_')[-1]
 elif k.name.startswith('AK_') and int(k.name.split('_')[1]) in [1,2,3,4,5,7,8,9,10,19,20,21,22,25,30,31,32,36,37,38,44,45]:
  k.name=k.name[6:]
 else:o.shape_key_remove(k)
for p in o.data.polygons:p.use_smooth=True
for kind,mat in zip(['body','face'],o.data.materials):
 mat.name=kind
 mat.use_nodes=True
 nodes=mat.node_tree.nodes;links=mat.node_tree.links
 nodes.clear()
 out=nodes.new('ShaderNodeOutputMaterial')
 sh=nodes.new('ShaderNodeBsdfPrincipled')
 links.new(sh.outputs[0],out.inputs[0])
 sh.inputs['Roughness'].default_value=.72 if kind=='body' else .65
 sh.inputs['Metallic'].default_value=0
 for typ in ['color','normal']:
  f=('f110_body_'+typ if kind=='body' else 'f110_head_'+typ+'_a')+'.tga'
  img=b.data.images.load(os.path.abspath(f),check_existing=False)
  img.name=kind+typ
  if typ=='normal':img.colorspace_settings.name='Non-Color'
  if typ=='normal' or kind=='body':img.scale(1024,1024)
  im=nodes.new('ShaderNodeTexImage');im.image=img
  if typ=='color':links.new(im.outputs[0],sh.inputs['Base Color'])
  else:
   n=nodes.new('ShaderNodeNormalMap')
   n.inputs[0].default_value=.55 if kind=='body' else .4
   links.new(im.outputs[0],n.inputs[1])
   links.new(n.outputs[0],sh.inputs['Normal'])
for p in arm.data.bones:p.name=p.name.replace('Bip01 ','').replace(' ','')
o.name='Culinary';o.data.name='Chef';arm.name='Rig'
# Clear only imported user properties.
for item in [arm,o]:
 for k in list(item.keys()):del item[k]
args=dict(filepath=os.path.abspath('chef.glb'),export_format='GLB',export_animations=False,export_morph_normal=False,export_morph_tangent=False,export_image_format='JPEG',export_jpeg_quality=89,export_try_sparse_sk=True,export_optimize_animation_size=False,export_morph=True,export_normals=True,export_materials='EXPORT',export_extras=False)
keys=b.ops.export_scene.gltf.get_rna_type().properties.keys()
print('Check',set(args)-set(keys))
b.ops.export_scene.gltf(**{k:v for k,v in args.items() if k in keys})
