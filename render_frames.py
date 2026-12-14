"""Render a camera-stable 150-frame laptop sequence for ScrollFrameCanvas."""
import bpy
import math
import os
import sys
from mathutils import Vector

# --- HARDCODED PATHS (Works in both PowerShell and Blender Scripting tab) ---
PROJECT_DIR = r"C:\Afraz\Projects\Afraz Portfolio"
MODELS_DIR = os.path.join(PROJECT_DIR, "blender_assets")
OUTPUT_DIR = os.path.join(PROJECT_DIR, "public", "frames")
os.makedirs(OUTPUT_DIR, exist_ok=True)

# Optional preview list: blender --background --python render_frames.py -- 1,92,150
args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
if args and "-" in args[0]:
    first, last = (int(v) for v in args[0].split("-", 1))
    frames_to_render = list(range(first, last + 1))
elif args:
    frames_to_render = [int(v) for v in args[0].split(",")]
else:
    frames_to_render = list(range(1, 151))

# --- 1. RESET SCENE ---
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.frame_start, scene.frame_end = 1, 150
scene.render.fps = 30

# --- 2. CYCLES RTX 4050 GPU + 1080P WEBP ---
scene.render.engine = "CYCLES"
scene.cycles.samples = 32
scene.cycles.use_denoising = True
scene.cycles.device = "GPU"
try:
    prefs = bpy.context.preferences.addons["cycles"].preferences
    for backend in ("OPTIX", "CUDA"):
        try:
            prefs.compute_device_type = backend
            prefs.get_devices()
            gpus = [d for d in prefs.devices if d.type != "CPU"]
            if gpus:
                for d in prefs.devices:
                    d.use = d in gpus
                print(f"[GPU] Using {backend}: {[d.name for d in gpus]}")
                break
        except Exception:
            continue
    else:
        scene.cycles.device = "CPU"
except Exception:
    scene.cycles.device = "CPU"

scene.render.resolution_x = 1920
scene.render.resolution_y = 1080
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "WEBP"
scene.render.image_settings.quality = 85
scene.render.image_settings.color_mode = "RGB"
scene.render.filepath = os.path.join(OUTPUT_DIR, "frame_")
scene.view_settings.view_transform = "AgX"

# --- 3. DEEP BLUE STUDIO BACKGROUND & 3-POINT COOL LIGHTING ---
world = bpy.data.worlds.new("BlueStudio")
scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes.get("Background")
if bg:
    bg.inputs[0].default_value = (0.014, 0.032, 0.075, 1.0)  # Deep slate-navy blue
    bg.inputs[1].default_value = 0.85

def add_light(name, loc, power, size, color):
    data = bpy.data.lights.new(name, "AREA")
    data.energy = power
    data.shape = "DISK"
    data.size = size
    data.color = color
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    obj.location = loc
    obj.rotation_euler = (Vector((0, 0, 0.4)) - obj.location).to_track_quat("-Z", "Y").to_euler()

add_light("Key_White", (3.6, -4.2, 4.5), 550, 4.0, (0.92, 0.96, 1.0))
add_light("Rim_Cyan",  (-3.8, 2.8, 3.2), 650, 3.2, (0.18, 0.72, 1.0))
add_light("Fill_Blue", (-3.2, -3.0, 2.0), 320, 3.5, (0.22, 0.45, 1.0))

# --- 4. SAFE GLB IMPORT & AUTO-NORMALIZE ---
def import_rig(filename, name, target_size=1.0, rotation=(0, 0, 0), location=(0, 0, 0)):
    path = os.path.join(MODELS_DIR, filename)
    if not os.path.isfile(path):
        print(f"[MISSING] {path}")
        return None
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=path)
    objects = [o for o in bpy.data.objects if o not in before]
    bpy.context.view_layer.update()

    meshes = [o for o in objects if o.type == "MESH"]
    if not meshes:
        return None

    points = [o.matrix_world @ Vector(c) for o in meshes for c in o.bound_box]
    low = Vector((min(p.x for p in points), min(p.y for p in points), min(p.z for p in points)))
    high = Vector((max(p.x for p in points), max(p.y for p in points), max(p.z for p in points)))
    center = (low + high) * 0.5
    dims = high - low
    max_dim = max(dims.x, dims.y, dims.z, 0.001)
    norm_scale = target_size / max_dim

    # Preserve GLB hierarchy: parent ONLY top-level objects
    inner = bpy.data.objects.new(f"{name}_Pivot", None)
    scene.collection.objects.link(inner)
    for o in objects:
        if o.parent is None:
            o.parent = inner
    inner.location = (-center.x, -center.y, -center.z)

    root = bpy.data.objects.new(name, None)
    scene.collection.objects.link(root)
    inner.parent = root
    root.scale = (norm_scale, norm_scale, norm_scale)
    root.rotation_euler = rotation
    root.location = location
    print(f"[LOADED] {filename} -> size {target_size}")
    return root

# Load all 6 uncompressed models
laptop = import_rig("Laptop.glb", "Assembled_Laptop", target_size=2.4, location=(0, 0, 0))
board  = import_rig("motherboard.glb", "Motherboard", target_size=1.15,
                    rotation=(math.radians(90), 0, 0), location=(0, 0, 0.15))
gpu    = import_rig("GPU.glb", "GPU", target_size=0.95,
                    rotation=(0, 0, 0), location=(0.27, -0.18, 0.22))
ram    = import_rig("Ram.glb", "RAM", target_size=0.55,
                    rotation=(0, 0, math.radians(90)), location=(-0.48, 0.03, 0.23))
ssd    = import_rig("SSD.glb", "SSD", target_size=0.45,
                    rotation=(0, 0, math.radians(90)), location=(0.52, 0.02, 0.20))
cpu    = import_rig("CPU.glb", "CPU", target_size=0.38,
                    rotation=(0, 0, 0), location=(-0.25, 0.22, 0.20))

# --- 5. EXPLOSION KEYFRAMES ---
parts = [
    (board, Vector((0, 0, 0.15)),       Vector((-0.65, -0.55, 0.28))),
    (gpu,   Vector((0.27, -0.18, 0.22)), Vector((1.30, -0.10, 0.40))),
    (ram,   Vector((-0.48, 0.03, 0.23)), Vector((-0.90, 0.25, 0.82))),
    (ssd,   Vector((0.52, 0.02, 0.20)),  Vector((0.85, -0.65, 0.55))),
    (cpu,   Vector((-0.25, 0.22, 0.20)), Vector((-0.45, -0.70, 0.88))),
]

for root, rest, exploded in parts:
    if not root:
        continue
    full_scale = root.scale.copy()
    tiny_scale = full_scale * 0.0001

    root.location = rest
    root.scale = tiny_scale
    root.keyframe_insert("location", frame=1)
    root.keyframe_insert("scale", frame=1)
    root.keyframe_insert("location", frame=35)
    root.keyframe_insert("scale", frame=35)

    root.location = exploded
    root.scale = full_scale
    root.keyframe_insert("location", frame=92)
    root.keyframe_insert("scale", frame=92)

    root.location = rest
    root.scale = tiny_scale
    root.keyframe_insert("location", frame=126)
    root.keyframe_insert("scale", frame=126)
    root.keyframe_insert("location", frame=150)
    root.keyframe_insert("scale", frame=150)

# --- 6. CAMERA ---
camera_data = bpy.data.cameras.new("MainCamera")
camera_data.lens = 48
camera = bpy.data.objects.new("MainCamera", camera_data)
scene.collection.objects.link(camera)
scene.camera = camera

target = bpy.data.objects.new("CameraTarget", None)
scene.collection.objects.link(target)

camera_keys = [
    (1,   (2.65, -4.45, 2.05), (0, 0.02, 0.35)),
    (35,  (2.55, -4.55, 2.00), (0, 0.02, 0.35)),
    (92,  (2.10, -4.70, 2.25), (0, 0.04, 0.40)),
    (126, (0.45, -5.25, 1.12), (0, 0.02, 0.42)),
    (150, (0.20, -5.30, 1.00), (0, 0.02, 0.42)),
]
for frame, position, aim in camera_keys:
    camera.location = position
    camera.keyframe_insert(data_path="location", frame=frame)
    direction = Vector(aim) - Vector(position)
    camera.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    camera.keyframe_insert(data_path="rotation_euler", frame=frame)
    target.location = aim
    target.keyframe_insert(data_path="location", frame=frame)

# --- 7. SMART RENDER (Pauses in Blender UI for preview; auto-renders in PowerShell) ---
if bpy.app.background:
    print(f"Rendering {len(frames_to_render)} frames with Cycles GPU...")
    for frame in frames_to_render:
        scene.frame_set(frame)
        scene.render.filepath = os.path.join(OUTPUT_DIR, f"frame_{frame:04d}.webp")
        bpy.ops.render.render(write_still=True)
    print(f"DONE: {len(frames_to_render)} frames in {OUTPUT_DIR}")
else:
    scene.frame_set(92)
    print("PREVIEW READY: Switch to Layout tab, press Numpad 0, then Z -> Rendered!")