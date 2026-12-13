"""Render a camera-stable 150-frame laptop sequence for ScrollFrameCanvas."""
import bpy
import math
import os
import sys
from mathutils import Vector

PROJECT_DIR = os.path.dirname(os.path.abspath(__file__))
MODELS_DIR = os.path.join(PROJECT_DIR, "public", "models")
OUTPUT_DIR = os.path.join(PROJECT_DIR, "public", "frames")
os.makedirs(OUTPUT_DIR, exist_ok=True)

# Optional preview list: blender --background --python render_frames.py -- 1,35,80,120,150
args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
if args and "-" in args[0]:
    first, last = (int(value) for value in args[0].split("-", 1))
    preview_frames = list(range(first, last + 1))
else:
    preview_frames = [int(value) for value in args[0].split(",")] if args else None
frames_to_render = preview_frames or list(range(1, 151))
preview = preview_frames is not None and len(preview_frames) < 150

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.frame_start, scene.frame_end = 1, 150
scene.render.engine = "CYCLES"
scene.cycles.samples = 4
scene.cycles.use_denoising = True
scene.cycles.device = "GPU"
try:
    cycles_preferences = bpy.context.preferences.addons["cycles"].preferences
    for backend in ("OPTIX", "CUDA"):
        try:
            cycles_preferences.compute_device_type = backend
            cycles_preferences.get_devices()
            gpu_devices = [device for device in cycles_preferences.devices if device.type != "CPU"]
            if gpu_devices:
                for device in cycles_preferences.devices:
                    device.use = device in gpu_devices
                print(f"Using {backend}: {[device.name for device in gpu_devices]}")
                break
        except Exception:
            continue
    else:
        scene.cycles.device = "CPU"
        print("No Cycles GPU found; using CPU")
except Exception as error:
    scene.cycles.device = "CPU"
    print(f"GPU setup unavailable ({error}); using CPU")
scene.render.resolution_x = 1920
scene.render.resolution_y = 1080
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "WEBP"
scene.render.image_settings.quality = 84
scene.render.filepath = os.path.join(OUTPUT_DIR, "frame_")
scene.render.image_settings.color_mode = "RGB"
scene.view_settings.view_transform = "AgX"
scene.world = bpy.data.worlds.new("PureBlackStudio")
scene.world.use_nodes = True
scene.world.node_tree.nodes["Background"].inputs[0].default_value = (0.001, 0.001, 0.001, 1)
scene.world.node_tree.nodes["Background"].inputs[1].default_value = 0.18

def import_rig(filename, name, target_size=1.0, rotation=(0, 0, 0), location=(0, 0, 0)):
    path = os.path.join(MODELS_DIR, filename)
    if not os.path.isfile(path):
        print(f"[MISSING] {path}")
        return None
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=path)
    objects = [obj for obj in bpy.data.objects if obj not in before]
    bpy.context.view_layer.update()
    meshes = [obj for obj in objects if obj.type == "MESH"]
    points = [obj.matrix_world @ Vector(corner) for obj in meshes for corner in obj.bound_box]
    low = Vector(tuple(min(point[i] for point in points) for i in range(3)))
    high = Vector(tuple(max(point[i] for point in points) for i in range(3)))
    center = (low + high) * 0.5
    dims = high - low
    max_dim = max(dims.x, dims.y, dims.z, 0.001)
    norm_scale = target_size / max_dim

    root = bpy.data.objects.new(name, None)
    scene.collection.objects.link(root)
    root.location = center
    for obj in objects:
        world = obj.matrix_world.copy()
        obj.parent = root
        obj.matrix_parent_inverse = root.matrix_world.inverted()
        obj.matrix_world = world
    root.location = location
    root.scale = (norm_scale, norm_scale, norm_scale)
    root.rotation_euler = rotation
    return root

# Auto-normalized real-world proportions (no more giant GPU)
laptop = import_rig("Laptop.glb", "Assembled_Laptop", target_size=2.4, location=(0, 0, 0))
board = import_rig("motherboard.glb", "Motherboard", target_size=1.25,
                   rotation=(math.radians(90), 0, 0), location=(0, 0, 0.15))
gpu = import_rig("GPU.glb", "GPU", target_size=0.95,
                 rotation=(0, 0, 0), location=(0.27, -0.18, 0.22))
ram = import_rig("Ram.glb", "RAM", target_size=0.55,
                 rotation=(0, 0, math.radians(90)), location=(-0.48, 0.03, 0.23))
ssd = import_rig("SSD.glb", "SSD", target_size=0.45,
                 rotation=(0, 0, math.radians(90)), location=(0.52, 0.02, 0.2))
hdd = import_rig("CPU.glb", "CPU", target_size=0.38,
                 rotation=(0, 0, 0), location=(-0.25, 0.22, 0.2))

parts = [
    (board, Vector((0, 0, 0.15)), Vector((-0.65, -0.55, 0.28))),
    (gpu,   Vector((0.27, -0.18, 0.22)), Vector((1.30, -0.10, 0.40))),
    (ram,   Vector((-0.48, 0.03, 0.23)), Vector((-0.90, 0.25, 0.82))),
    (ssd,   Vector((0.52, 0.02, 0.20)), Vector((0.85, -0.65, 0.55))),
    (hdd,   Vector((-0.25, 0.22, 0.20)), Vector((-0.45, -0.70, 0.88))),
]

for root, rest, exploded in parts:
    if not root:
        continue
    asset_scale = root.scale.copy()
    root.location = rest
    root.scale = asset_scale * 0.0001
    root.keyframe_insert("location", frame=1)
    root.keyframe_insert("scale", frame=1)
    root.keyframe_insert("location", frame=35)
    root.keyframe_insert("scale", frame=35)
    root.location = exploded
    root.scale = asset_scale
    root.keyframe_insert("location", frame=92)
    root.keyframe_insert("scale", frame=92)
    root.location = rest
    root.scale = asset_scale * 0.0001
    root.keyframe_insert("location", frame=126)
    root.keyframe_insert("scale", frame=126)
    root.keyframe_insert("location", frame=150)
    root.keyframe_insert("scale", frame=150)

# Light camera movement with a fixed, properly upright model view avoids the
# old rolled camera and extreme macro zoom that clipped the machine and parts.
camera_data = bpy.data.cameras.new("MainCamera")
camera_data.lens = 48
camera = bpy.data.objects.new("MainCamera", camera_data)
scene.collection.objects.link(camera)
scene.camera = camera
target = bpy.data.objects.new("CameraTarget", None)
scene.collection.objects.link(target)
track = camera.constraints.new("TRACK_TO")
track.mute = True

camera_keys = [
    (1,   (2.65, -4.45, 2.05), (0, 0.02, 0.66)),
    (35,  (2.55, -4.55, 2.0),  (0, 0.02, 0.66)),
    (92,  (2.1, -4.7, 2.25),   (0, 0.04, 0.70)),
    (126, (0.45, -5.25, 1.12), (0, 0.02, 0.72)),
    (150, (0.2, -5.3, 1.0),    (0, 0.02, 0.72)),
]
for frame, position, aim in camera_keys:
    camera.location = position
    camera.keyframe_insert(data_path="location", frame=frame)
    direction = Vector(aim) - Vector(position)
    camera.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    camera.keyframe_insert(data_path="rotation_euler", frame=frame)
    target.location = aim
    target.keyframe_insert(data_path="location", frame=frame)

print(f"Rendering frames {frames_to_render} with Cycles GPU; assembled laptop preserved through frame 35")
for frame in frames_to_render:
    scene.frame_set(frame)
    scene.render.filepath = os.path.join(OUTPUT_DIR, f"frame_{frame:04d}.webp")
    bpy.ops.render.render(write_still=True)
print(f"DONE: {len(frames_to_render)} frames in {OUTPUT_DIR}")
