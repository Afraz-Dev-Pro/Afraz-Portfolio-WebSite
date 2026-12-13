import bpy
import os
import math
from mathutils import Vector

# --- PATHS ---
PROJECT_DIR = r"C:\Afraz\Projects\Afraz Portfolio"
MODELS_DIR = os.path.join(PROJECT_DIR, "blender_assets")
OUTPUT_DIR = os.path.join(PROJECT_DIR, "public", "frames")
os.makedirs(OUTPUT_DIR, exist_ok=True)

# --- 1. RESET SCENE ---
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.frame_start = 1
scene.frame_end = 150
scene.render.fps = 30

# --- 2. CYCLES RTX 4050 GPU + WEBP SETUP ---
scene.render.engine = 'CYCLES'
scene.cycles.device = 'GPU'
scene.cycles.samples = 48
scene.cycles.use_denoising = True
scene.cycles.denoising_input_passes = 'RGB_ALBEDO_NORMAL'
scene.render.resolution_x = 1920
scene.render.resolution_y = 1080
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'WEBP'
scene.render.image_settings.quality = 82
scene.render.filepath = os.path.join(OUTPUT_DIR, "frame_")

# Enable OPTIX / CUDA GPU
prefs = bpy.context.preferences.addons['cycles'].preferences
for backend in ('OPTIX', 'CUDA'):
    try:
        prefs.compute_device_type = backend
        prefs.get_devices()
        for d in prefs.devices:
            d.use = True
        break
    except Exception:
        continue

# --- 3. DARK STUDIO WORLD & 3-POINT LIGHTING ---
world = bpy.data.worlds.new("StudioWorld")
scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes.get("Background")
if bg:
    bg.inputs[0].default_value = (0.015, 0.022, 0.045, 1.0)
    bg.inputs[1].default_value = 0.35

def add_area_light(name, loc, rot_deg, energy, size, color):
    data = bpy.data.lights.new(name=name, type='AREA')
    data.energy = energy
    data.size = size
    data.color = color
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    obj.location = loc
    obj.rotation_euler = tuple(math.radians(a) for a in rot_deg)

add_area_light("Key_White", (3.5, -3.5, 4.5), (45, 0, 40), 420, 3.0, (0.95, 0.98, 1.0))
add_area_light("Rim_Cyan", (-3.8, 2.5, 2.5), (65, 0, -135), 360, 2.5, (0.22, 0.74, 0.97))
add_area_light("Fill_Indigo", (0.0, -4.5, 1.2), (80, 0, 0), 180, 4.0, (0.39, 0.40, 0.95))

# --- 4. IMPORT & NORMALIZE YOUR 6 MODELS ---
MODEL_FILES = {
    "laptop": "Laptop.glb",
    "gpu": "GPU.glb",
    "motherboard": "motherboard.glb",
    "cpu": "CPU.glb",
    "ram": "Ram.glb",
    "ssd": "SSD.glb",
}

TARGET_SIZES = {
    "laptop": 2.4,
    "motherboard": 1.45,
    "gpu": 1.15,
    "cpu": 0.45,
    "ram": 0.65,
    "ssd": 0.55,
}

# Rest position (inside chassis) -> Exploded position (frame 105)
EXPLODE_OFFSETS = {
    "laptop": ((0, 0, 0), (0, 0, 0)),
    "motherboard": ((0, 0, 0.02), (0, 0, -0.55)),
    "gpu": ((0, 0, 0.04), (0.95, -0.35, 0.55)),
    "cpu": ((0, 0, 0.04), (0.0, -0.55, 0.65)),
    "ram": ((0, 0, 0.04), (-0.95, -0.25, 0.45)),
    "ssd": ((0, 0, 0.03), (-0.75, 0.45, -0.35)),
}

def import_part(part_key):
    filepath = os.path.join(MODELS_DIR, MODEL_FILES[part_key])
    if not os.path.exists(filepath):
        print(f"[SKIP] Missing {filepath}")
        return None

    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=filepath)
    imported = [o for o in bpy.data.objects if o not in before]

    parent = bpy.data.objects.new(f"RIG_{part_key}", None)
    scene.collection.objects.link(parent)
    for o in imported:
        if o.parent is None:
            o.parent = parent

    bpy.context.view_layer.update()

    meshes = [o for o in imported if o.type == 'MESH']
    if meshes:
        coords = [o.matrix_world @ Vector(b) for o in meshes for b in o.bound_box]
        min_v = Vector((min(c.x for c in coords), min(c.y for c in coords), min(c.z for c in coords)))
        max_v = Vector((max(c.x for c in coords), max(c.y for c in coords), max(c.z for c in coords)))
        dims = max_v - min_v
        max_dim = max(dims.x, dims.y, dims.z, 0.001)
        scale = TARGET_SIZES[part_key] / max_dim
        parent.scale = (scale, scale, scale)
        center = (min_v + max_v) * 0.5
        parent.location = -center * scale

    return parent

rigs = {k: import_part(k) for k in MODEL_FILES}

# --- 5. ANIMATE EXPLOSION (FRAMES 1–150) ---
for key, rig in rigs.items():
    if not rig or key == "laptop":
        continue
    rest_loc, exp_loc = EXPLODE_OFFSETS[key]
    base_loc = rig.location.copy()

    rig.location = base_loc + Vector(rest_loc)
    rig.keyframe_insert(data_path="location", frame=1)
    rig.keyframe_insert(data_path="location", frame=35)

    rig.location = base_loc + Vector(exp_loc)
    rig.keyframe_insert(data_path="location", frame=105)

    rig.location = base_loc + Vector(rest_loc)
    rig.keyframe_insert(data_path="location", frame=138)
    rig.keyframe_insert(data_path="location", frame=150)

# --- 6. CAMERA TRACKING & DEAD-FRONT SCREEN ZOOM ---
cam_data = bpy.data.cameras.new("MainCamera")
cam_data.lens = 45
cam = bpy.data.objects.new("MainCamera", cam_data)
scene.collection.objects.link(cam)
scene.camera = cam

target = bpy.data.objects.new("CamTarget", None)
scene.collection.objects.link(target)
target.location = (0, 0, 0.25)

track = cam.constraints.new(type='TRACK_TO')
track.target = target
track.track_axis = 'TRACK_NEGATIVE_Z'
track.up_axis = 'UP_Y'

cam_keyframes = [
    (1,   (2.2, -3.4, 1.5), (0.0, 0.0, 0.25)),
    (35,  (1.8, -3.6, 1.3), (0.0, 0.0, 0.25)),
    (105, (-1.6, -4.4, 1.6), (0.0, 0.0, 0.15)),
    (135, (0.0, -2.1, 0.55), (0.0, 0.1, 0.50)),
    (150, (0.0, -0.75, 0.55), (0.0, 0.2, 0.55)),
]

for frame, c_loc, t_loc in cam_keyframes:
    cam.location = c_loc
    cam.keyframe_insert(data_path="location", frame=frame)
    target.location = t_loc
    target.keyframe_insert(data_path="location", frame=frame)

# --- 7. RENDER ALL 150 WEBP FRAMES ---
bpy.ops.render.render(animation=True)
print("DONE: 150 hyper-realistic WebP frames rendered to", OUTPUT_DIR)