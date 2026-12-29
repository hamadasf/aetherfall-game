# runs in Blender: lighter tree and rock for the full map, where hundreds stand
import bpy,sys
d=sys.argv[-1]
for n,t in(('tree',2600),('cliff',850)):
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=f'{d}/{n}.glb')
    for o in[o for o in bpy.data.objects if o.type=='MESH']:
        bpy.context.view_layer.objects.active=o;o.select_set(True);k=sum(len(p.vertices)-2 for p in o.data.polygons)
        if k<=t*1.1:continue
        bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.remove_doubles(threshold=.0004);bpy.ops.object.mode_set(mode='OBJECT');m=o.modifiers.new('d','DECIMATE');m.ratio=min(1,t/k);bpy.ops.object.modifier_apply(modifier='d');bpy.ops.object.shade_smooth();print('VX',n,k,'->',len(o.data.polygons))
    bpy.ops.export_scene.gltf(filepath=f'{d}/{n}.glb',export_format='GLB',export_materials='PLACEHOLDER')
