"""Offline paper asset authoring; requires Blender 4.5, not an app dependency.

blender -b --python scripts/render-unsave-paper.py -- --output <temp-dir> --simulate
blender -b --python scripts/render-unsave-paper.py -- --output <temp-dir> --render

The same UV-mapped sheet is compressed inside an invisible collision cage.
Cloth self-collision, stiff bending, actual thickness and path-traced lighting
replace the former independent strips / photograph crossfade. Simulation stays
offline; the mobile app only moves one predecoded atlas on the UI thread.
"""
import argparse
import math
import sys
import time
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector

parser = argparse.ArgumentParser()
parser.add_argument('--output', required=True)
parser.add_argument('--simulate', action='store_true')
parser.add_argument('--render', action='store_true')
parser.add_argument('--preview', action='store_true')
parser.add_argument('--theme', choices=['light', 'dark'], default='light')
args = parser.parse_args(sys.argv[sys.argv.index('--') + 1:])
output = Path(args.output)
output.mkdir(parents=True, exist_ok=True)

NX, NY = 120, 32
SIM_FRAMES = 121
FOLD_FRAMES = 60
TUMBLE_FRAMES = 48
WIDTH, HEIGHT = 512, 192

bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 24
scene.cycles.use_denoising = True
scene.cycles.adaptive_threshold = 0.06
scene.render.resolution_x = WIDTH
scene.render.resolution_y = HEIGHT
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGBA'
scene.render.film_transparent = True
scene.render.fps = 60
scene.frame_end = SIM_FRAMES
scene.gravity = (0, 0, 0)
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
scene.view_settings.exposure = 0.6
scene.world.use_nodes = True
scene.world.node_tree.nodes['Background'].inputs[0].default_value = (0.8, 0.85, 1, 1)
scene.world.node_tree.nodes['Background'].inputs[1].default_value = 0.22

# Coordinate scale: one Blender unit displays as 100 UI points (230 x 54 pt).
# A tiny irregular initial deflection seeds buckling without an accordion grid.
rng = np.random.default_rng(9417)
verts = []
uvs = []
for j in range(NY + 1):
    for i in range(NX + 1):
        u, v = i / NX, j / NY
        x, y = (u - 0.5) * 2.30, (v - 0.5) * 0.54
        if 0 < i < NX and 0 < j < NY:
            x += rng.uniform(-0.0028, 0.0028)
            y += rng.uniform(-0.0028, 0.0028)
        z = 0.0008 * math.sin(x * 22 + y * 11) + rng.uniform(-0.0002, 0.0002)
        verts.append((x, y, z))
        uvs.append((x / 2.3 + 0.5, y / 0.54 + 0.5))
faces = []
for j in range(NY):
    for i in range(NX):
        a = j * (NX + 1) + i
        faces.append((a, a + 1, a + NX + 2, a + NX + 1))
mesh = bpy.data.meshes.new('Continuous paper sheet')
mesh.from_pydata(verts, [], faces)
mesh.update()
uv_layer = mesh.uv_layers.new(name='Printed sheet')
for polygon in mesh.polygons:
    for loop_index in polygon.loop_indices:
        uv_layer.data[loop_index].uv = uvs[mesh.loops[loop_index].vertex_index]
paper = bpy.data.objects.new('Paper', mesh)
bpy.context.collection.objects.link(paper)
bpy.context.view_layer.objects.active = paper
paper.select_set(True)

material = bpy.data.materials.new('Uncoated white paper with printed ink')
material.use_nodes = True
nodes = material.node_tree.nodes
links = material.node_tree.links
shader = nodes.get('Principled BSDF')
shader.inputs['Roughness'].default_value = 0.86
shader.inputs['Specular IOR Level'].default_value = 0.18
image = nodes.new('ShaderNodeTexImage')
image.image = bpy.data.images.load(str(output / 'paper-label.png'))
geometry = nodes.new('ShaderNodeNewGeometry')
color = nodes.new('ShaderNodeMixRGB')
def linear_channel(value):
    value /= 255
    return value / 12.92 if value <= 0.04045 else ((value + 0.055) / 1.055) ** 2.4

surface = (39, 41, 53) if args.theme == 'dark' else (255, 255, 255)
color.inputs[2].default_value = (*[linear_channel(c) for c in surface], 1)
links.new(geometry.outputs['Backfacing'], color.inputs[0])
links.new(image.outputs['Color'], color.inputs[1])
links.new(color.outputs[0], shader.inputs['Base Color'])
links.new(image.outputs['Alpha'], shader.inputs['Alpha'])
noise = nodes.new('ShaderNodeTexNoise')
noise.inputs['Scale'].default_value = 950
noise.inputs['Detail'].default_value = 2
bump = nodes.new('ShaderNodeBump')
bump.inputs['Strength'].default_value = 0.17
bump.inputs['Distance'].default_value = 0.0007
links.new(noise.outputs['Fac'], bump.inputs['Height'])
links.new(bump.outputs['Normal'], shader.inputs['Normal'])
paper.data.materials.append(material)

def finish_surface():
    # One subdivision rounds the sharpest ridges without turning paper into cloth.
    subdiv = paper.modifiers.new('Small crease radius', 'SUBSURF')
    subdiv.levels = 1
    subdiv.render_levels = 1
    thick = paper.modifiers.new('Physical paper edge', 'SOLIDIFY')
    thick.thickness = 0.0011
    thick.offset = 0
    for polygon in mesh.polygons:
        polygon.use_smooth = True

def area_light(name, location, power, size):
    data = bpy.data.lights.new(name, 'AREA')
    data.energy = power
    data.shape = 'DISK'
    data.size = size
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    obj.location = location
    obj.rotation_euler = (Vector((0, 0, 0)) - obj.location).to_track_quat('-Z', 'Y').to_euler()

area_light('Large upper-left softbox', (-2, 3, 4), 260, 2.5)
area_light('Gentle right fill', (3, -0.5, 2), 65, 2)
camera_data = bpy.data.cameras.new('Camera')
camera = bpy.data.objects.new('Camera', camera_data)
bpy.context.collection.objects.link(camera)
camera.location = (0, 0, 6)
camera.rotation_euler = (0, 0, 0)
camera_data.type = 'ORTHO'
camera_data.ortho_scale = 2.56
scene.camera = camera

if args.simulate:
    cloth = paper.modifiers.new('Paper compression physics', 'CLOTH')
    settings = cloth.settings
    settings.quality = 20
    settings.mass = 0.065
    settings.air_damping = 3
    settings.tension_stiffness = 100
    settings.compression_stiffness = 100
    settings.shear_stiffness = 80
    settings.bending_stiffness = 0.04
    settings.bending_damping = 0.8
    settings.tension_damping = 8
    settings.compression_damping = 8
    settings.effector_weights.gravity = 0
    collision = cloth.collision_settings
    collision.use_self_collision = True
    collision.self_distance_min = 0.004
    collision.distance_min = 0.004
    collision.self_friction = 6
    collision.friction = 4
    collision.collision_quality = 4
    cloth.point_cache.frame_end = SIM_FRAMES

    # Inward normals make a closed pressure surface. Unlike six separate
    # pushers, this cannot leave corners escaping between collision surfaces.
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=1)
    cage = bpy.context.object
    cage.name = 'Invisible inward pressure cage'
    for vertex in cage.data.vertices:
        vertex.co *= 1 + rng.uniform(-0.035, 0.035)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.flip_normals()
    bpy.ops.object.mode_set(mode='OBJECT')
    cage.hide_render = True
    cage.modifiers.new('Pressure collision', 'COLLISION')
    cage.collision.thickness_outer = 0.004
    cage.collision.cloth_friction = 1
    cage.location = (0.015, -0.01, 0.01)
    for frame, radius in [(1, 1.29), (8, 1.26), (32, 0.99), (70, 0.58), (108, 0.245), (121, 0.245)]:
        cage.scale = (radius, radius * 0.95, radius * 0.88)
        cage.keyframe_insert(data_path='scale', frame=frame)
    for fc in cage.animation_data.action.fcurves:
        for key in fc.keyframe_points:
            key.interpolation = 'LINEAR'

    positions = []
    started = time.time()
    for frame in range(1, SIM_FRAMES + 1):
        scene.frame_set(frame)
        evaluated = paper.evaluated_get(bpy.context.evaluated_depsgraph_get())
        values = np.empty(len(verts) * 3, dtype=np.float32)
        evaluated.data.vertices.foreach_get('co', values)
        positions.append(values.reshape((-1, 3)))
        if frame % 10 == 0:
            print(f'SIMULATED {frame}/{SIM_FRAMES} in {time.time() - started:.1f}s', flush=True)
    np.savez_compressed(output / 'paper-physics.npz', positions=np.asarray(positions))
    print('Saved paper-physics.npz', flush=True)

if args.render or args.preview:
    # Replay evaluated physics as a static mesh: no physics cost while rendering.
    for modifier in list(paper.modifiers):
        paper.modifiers.remove(modifier)
    data = np.load(output / 'paper-physics.npz')['positions']
    finish_surface()
    indices = [0, 16, 32, 48, 59, 76, 95, 107] if args.preview else range(FOLD_FRAMES + TUMBLE_FRAMES)
    for index in indices:
        source = round(min(index / (FOLD_FRAMES - 1), 1) * (SIM_FRAMES - 1))
        mesh.vertices.foreach_set('co', data[source].ravel())
        mesh.update()
        drop = max(0, index - FOLD_FRAMES + 1) / TUMBLE_FRAMES
        paper.rotation_euler = (drop * 1.9, drop * -2.6, drop * -0.4)
        scene.render.filepath = str(output / f'paper-{index:03}.png')
        bpy.ops.render.render(write_still=True)
        print(f'RENDERED {index:03}', flush=True)
