import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useScrollContext } from '../../context/ScrollContext.jsx';
import { createPbrTextureSet, disposePbrTextureSet } from '../../utils/pbrTextures.js';

gsap.registerPlugin(ScrollTrigger);
const ASSET_ROOT = '/models/';
const MODEL_PATHS = ['laptop-opt.glb', 'gpu-opt.glb', 'motherboard-opt.glb', 'ram-opt.glb', 'ssd-opt.glb', 'hdd-opt.glb'].map((name) => `${ASSET_ROOT}${name}`);
const DRACO_DECODER_PATH = 'https://www.gstatic.com/draco/versioned/decoders/1.5.6/';
const LAPTOP_MODEL_SCALE = 1.9;
const INTERNAL_PARTS = ['Motherboard_Core', 'GPU_RTX_4050', 'CPU_Chip', 'RAM_Modules', 'NVMe_Drives', 'HDD_Storage', 'Cooling_Pipes'];

useGLTF.setDecoderPath(DRACO_DECODER_PATH);

function cloneMaterial(material, rgbMaterials) {
  const decorate = (source) => {
    const copy = source.clone();
    copy.emissive = new THREE.Color('#FFFFFF');
    copy.emissiveIntensity = 1.8;
    copy.toneMapped = false;
    copy.onBeforeCompile = (shader) => {
      shader.uniforms.uRgbTime = { value: 0 };
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vRgbPosition;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRgbPosition = position;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uRgbTime;\nvarying vec3 vRgbPosition;')
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          float rgbWave = fract(uRgbTime * 0.08 + vRgbPosition.x * 0.42);
          vec3 rgbColor = 0.5 + 0.5 * cos(6.28318 * (rgbWave + vec3(0.0, 0.6667, 0.3333)));
          totalEmissiveRadiance += rgbColor * 1.8;`);
      copy.userData.rgbShader = shader;
    };
    copy.customProgramCacheKey = () => 'portfolio-rgb-keyboard-wave-v1';
    rgbMaterials.push(copy);
    return copy;
  };
  return Array.isArray(material) ? material.map(decorate) : decorate(material);
}

function fitAsset(source, targetSize, rotation = [0, 0, 0], includeMesh = () => true) {
  const model = source.clone(true);
  const meshes = [];
  model.traverse((node) => { if (node.isMesh) meshes.push(node); });
  meshes.forEach((mesh) => {
    if (!includeMesh(mesh)) mesh.parent?.remove(mesh);
    else {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    }
  });
  model.rotation.set(...rotation);
  model.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(model);
  const size = bounds.getSize(new THREE.Vector3());
  if (size.x < 1e-5 || size.y < 1e-5 || size.z < 1e-5) return model;
  model.position.sub(bounds.getCenter(new THREE.Vector3()));
  const wrapper = new THREE.Group();
  wrapper.add(model);
  wrapper.scale.set(targetSize[0] / size.x, targetSize[1] / size.y, targetSize[2] / size.z);
  return wrapper;
}

function splitGeometryAtHinge(node, height) {
  const sourceGeometry = node.geometry;
  const position = sourceGeometry.attributes.position;
  const index = sourceGeometry.index;
  const vertexCount = index ? index.count : position.count;
  const materialForOffset = (offset) => sourceGeometry.groups.find((group) => offset >= group.start && offset < group.start + group.count)?.materialIndex ?? 0;
  const matrix = node.matrixWorld;
  const point = new THREE.Vector3();
  const triangles = { body: new Map(), display: new Map() };
  for (let offset = 0; offset + 2 < vertexCount; offset += 3) {
    const indices = index
      ? [index.getX(offset), index.getX(offset + 1), index.getX(offset + 2)]
      : [offset, offset + 1, offset + 2];
    let averageY = 0;
    indices.forEach((vertex) => {
      point.fromBufferAttribute(position, vertex).applyMatrix4(matrix);
      averageY += point.y / 3;
    });
    const side = averageY > height ? 'display' : 'body';
    const materialIndex = materialForOffset(offset);
    if (!triangles[side].has(materialIndex)) triangles[side].set(materialIndex, []);
    triangles[side].get(materialIndex).push(...indices);
  }

  return Object.fromEntries(Object.entries(triangles).map(([side, materialGroups]) => {
    const geometry = sourceGeometry.clone();
    geometry.clearGroups();
    const combined = [];
    [...materialGroups.entries()].sort(([a], [b]) => a - b).forEach(([materialIndex, indices]) => {
      geometry.addGroup(combined.length, indices.length, materialIndex);
      combined.push(...indices);
    });
    geometry.setIndex(combined);
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
    return [side, combined.length ? geometry : null];
  }));
}

function splitLaptop(source) {
  const body = new THREE.Group();
  const lowerShell = new THREE.Group();
  const display = new THREE.Group();
  const rgbMaterials = [];
  const blackScreenMaterial = new THREE.MeshBasicMaterial({ color: '#000000', toneMapped: false, side: THREE.DoubleSide });
  const hingePivot = new THREE.Vector3(0, 0.28, -0.75);
  const inversePivot = new THREE.Matrix4().makeTranslation(-hingePivot.x, -hingePivot.y, -hingePivot.z);
  source.updateMatrixWorld(true);
  const meshes = [];
  source.traverse((node) => { if (node.isMesh) meshes.push(node); });
  meshes.forEach((node) => {
    const materialNames = (Array.isArray(node.material) ? node.material : [node.material]).map((material) => material?.name ?? '').join(' ');
    const bounds = new THREE.Box3().setFromObject(node);
    const center = bounds.getCenter(new THREE.Vector3());
    const size = bounds.getSize(new THREE.Vector3());
    const isRgbKeyboard = size.x > 1.5 && size.y < 0.12 && size.z > 0.35 && center.y < 0.3 && center.z > 0.15;
    const isSecondaryDisplay = size.x > 1.8 && size.y < 0.2 && size.z > 0.45 && center.y > 0.12 && center.z < 0;
    const isDisplaySurface = /display_primary/i.test(materialNames) || isSecondaryDisplay;
    const isLowerShell = /body_metal/i.test(materialNames);
    const crossesHinge = center.y > 0.34 && bounds.min.y < 0.34 && size.y > 0.4;
    const targets = crossesHinge
      ? splitGeometryAtHinge(node, 0.34)
      : { body: null, display: null, whole: node.geometry };

    const addMesh = (geometry, targetGroup, useWorldMatrix, materialOverride = false) => {
      if (!geometry) return;
      const clone = node.clone();
      clone.geometry = geometry;
      clone.material = materialOverride
        ? blackScreenMaterial
        : isRgbKeyboard
          ? cloneMaterial(node.material, rgbMaterials)
          : (Array.isArray(node.material) ? node.material.map((material) => material.clone()) : node.material.clone());
      clone.matrixAutoUpdate = false;
      clone.matrix.copy(useWorldMatrix === 'display' ? inversePivot.clone().multiply(node.matrixWorld) : node.matrixWorld);
      clone.matrixWorldNeedsUpdate = true;
      clone.castShadow = true;
      clone.receiveShadow = true;
      targetGroup.add(clone);
    };

    if (crossesHinge) {
      addMesh(targets.body, isLowerShell ? lowerShell : body, 'body');
      addMesh(targets.display, display, 'display', isDisplaySurface);
    } else {
      const isMainDisplay = /display_primary/i.test(materialNames) || (center.y > 0.65 && size.y < 1.35 && size.z < 0.18);
      addMesh(targets.whole, isMainDisplay ? display : isLowerShell ? lowerShell : body, isMainDisplay ? 'display' : 'body', isDisplaySurface);
    }
  });
  return { body, lowerShell, display, rgbMaterials, blackScreenMaterial, hingePivot };
}

function InstancedBoxes({ positions, size, material, colors, rotations }) {
  const ref = useRef();
  useLayoutEffect(() => {
    if (!ref.current) return;
    const transform = new THREE.Object3D();
    positions.forEach((position, index) => {
      transform.position.set(...position);
      transform.rotation.set(...(rotations?.[index] ?? [0, 0, 0]));
      transform.updateMatrix();
      ref.current.setMatrixAt(index, transform.matrix);
      if (colors) ref.current.setColorAt(index, new THREE.Color(colors[index % colors.length]));
    });
    ref.current.instanceMatrix.needsUpdate = true;
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
  }, [positions, colors, rotations]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, positions.length]} material={material} castShadow receiveShadow>
      <boxGeometry args={size} />
    </instancedMesh>
  );
}

function ProceduralAssembly({ groupRef, lidRef, partRefs }) {
  const textures = useMemo(() => createPbrTextureSet(), []);
  useEffect(() => () => disposePbrTextureSet(textures), [textures]);
  const { scrollProgress } = useScrollContext();
  const fanRefs = useRef([]);
  useFrame((_, delta) => {
    const isExploding = scrollProgress.current >= 0.10 && scrollProgress.current <= 0.45;
    fanRefs.current.forEach((fan) => {
      if (fan) fan.rotation.y = THREE.MathUtils.damp(fan.rotation.y, isExploding ? fan.rotation.y + delta * 7 : 0, 2.5, delta);
    });
  });
  const metal = useMemo(() => new THREE.MeshStandardMaterial({ color: '#25272A', map: textures.aluminum, roughnessMap: textures.roughness, bumpMap: textures.bump, bumpScale: 0.012, metalness: 0.72, roughness: 0.3 }), [textures]);
  const frameEdge = useMemo(() => new THREE.MeshStandardMaterial({ color: '#303030', metalness: 0.45, roughness: 0.34 }), []);
  const edge = useMemo(() => new THREE.MeshStandardMaterial({ color: '#D4D4D8', metalness: 0.68, roughness: 0.28 }), []);
  const board = useMemo(() => new THREE.MeshStandardMaterial({ color: '#FFFFFF', map: textures.pcb, emissiveMap: textures.emissive, emissive: '#13572B', emissiveIntensity: 0.14, metalness: 0.42, roughness: 0.48 }), [textures]);
  const goldHardware = useMemo(() => new THREE.MeshStandardMaterial({ color: '#F4C95D', emissive: '#8A5B16', emissiveIntensity: 0.45, metalness: 0.7, roughness: 0.24 }), []);
  const gpuAccent = useMemo(() => new THREE.MeshStandardMaterial({ color: '#FB7185', emissive: '#881337', emissiveIntensity: 0.42, metalness: 0.52, roughness: 0.26 }), []);
  const boardAccent = useMemo(() => new THREE.MeshStandardMaterial({ color: '#22C55E', emissive: '#14532D', emissiveIntensity: 0.3, metalness: 0.52, roughness: 0.3 }), []);
  const storageAccent = useMemo(() => new THREE.MeshStandardMaterial({ color: '#FB923C', emissive: '#7C2D12', emissiveIntensity: 0.34, metalness: 0.62, roughness: 0.24 }), []);
  const copper = useMemo(() => new THREE.MeshStandardMaterial({ color: '#D6A84F', metalness: 0.82, roughness: 0.24 }), []);
  const keycap = useMemo(() => new THREE.MeshStandardMaterial({ color: '#161719', metalness: 0.48, roughness: 0.3 }), []);
  const rgbKeyMaterials = useMemo(() => ['#F43F5E', '#FB923C', '#FACC15', '#22C55E', '#14B8A6'].map((color) => new THREE.MeshStandardMaterial({ color: '#252525', emissive: color, emissiveIntensity: 0.5, metalness: 0.3, roughness: 0.38 })), []);
  const shroud = useMemo(() => new THREE.MeshStandardMaterial({ color: '#FFFFFF', map: textures.carbon, metalness: 0.28, roughness: 0.5 }), [textures]);
  const labelMaterials = useMemo(() => Object.fromEntries(Object.entries(textures.labels).map(([key, map]) => [key, new THREE.MeshStandardMaterial({ map, roughness: 0.7, metalness: 0.15 })])), [textures]);
  const groupAt = (name, position, rotation = [0, 0, 0]) => ({ name, position, rotation, ref: (node) => { if (node) partRefs.current[name] = node; } });
  const keyPositions = useMemo(() => Array.from({ length: 5 }, (_, row) => Array.from({ length: 14 }, (_, col) => [-1.82 + col * 0.28, 0.145, -0.76 + row * 0.29])).flat(), []);
  const keyGlowPositions = useMemo(() => keyPositions.map(([x, y, z]) => [x, y + 0.043, z]), [keyPositions]);
  const keyColors = useMemo(() => keyPositions.map((_, index) => ['#FB7185', '#FB923C', '#FACC15', '#22C55E', '#22D3EE'][Math.floor(((index % 14) / 14) * 5)]), [keyPositions]);
  const fanBlades = useMemo(() => Array.from({ length: 13 }, (_, index) => {
    const angle = (index / 13) * Math.PI * 2;
    return [Math.cos(angle) * 0.29, -0.008, Math.sin(angle) * 0.29];
  }), []);
  const fanBladeRotations = useMemo(() => Array.from({ length: 13 }, (_, index) => [0, (index / 13) * Math.PI * 2, 0]), []);
  const heatpipeCurves = useMemo(() => [-0.65, 0, 0.65].map((x) => new THREE.CatmullRomCurve3([
    new THREE.Vector3(x, 0, -0.72),
    new THREE.Vector3(x, 0.12, -0.38),
    new THREE.Vector3(x, 0.13, 0.18),
    new THREE.Vector3(x, 0, 0.72),
  ])), []);

  return (
    <group ref={groupRef} rotation={[0.25, -0.34, 0]} position={[0, -0.55, 0]}>
      <group name="Keyboard_Deck" {...groupAt('Keyboard_Deck', [0, 0, 0])}>
        <RoundedBox args={[4.6, 0.2, 3.05]} radius={0.12} smoothness={4} material={metal} castShadow receiveShadow />
        <mesh position={[0, -0.12, 0]} material={frameEdge}>
          <boxGeometry args={[4.35, 0.08, 2.78]} />
        </mesh>
        <InstancedBoxes positions={keyPositions} size={[0.21, 0.055, 0.19]} material={keycap} />
        <InstancedBoxes positions={keyGlowPositions} size={[0.17, 0.012, 0.15]} material={rgbKeyMaterials[0]} colors={keyColors} />
        <RoundedBox args={[1.16, 0.025, 0.58]} radius={0.055} smoothness={3} position={[0.95, 0.125, 0.95]} material={edge} />
        <mesh position={[0, 0.115, -1.16]} material={edge}><boxGeometry args={[4.3, 0.018, 0.025]} /></mesh>
        {[-1.78, 1.78].map((x) => <group key={x} position={[x, 0.11, 0.62]}>
          {Array.from({ length: 18 }, (_, index) => <mesh key={index} position={[0, 0, -0.32 + index * 0.038]} rotation={[0, 0, Math.PI / 2]} material={edge}><cylinderGeometry args={[0.018, 0.018, 0.09, 8]} /></mesh>)}
        </group>)}
      </group>

      <group ref={lidRef} name="Lid_Hinge" position={[0, 0.05, -1.46]}>
        <group name="Lid_Screen" ref={(node) => { if (node) partRefs.current.Lid_Screen = node; }} position={[0, 0, 0]}>
          <RoundedBox args={[4.56, 2.82, 0.17]} radius={0.12} smoothness={5} position={[0, 1.35, -0.04]} material={metal} castShadow />
          <mesh name="Screen_Plane" position={[0, 1.35, 0.053]}>
            <planeGeometry args={[4.25, 2.54]} />
            <meshStandardMaterial color="#000000" emissive="#111111" emissiveIntensity={0.35} metalness={0.1} roughness={0.2} />
          </mesh>
          <mesh position={[0, 1.35, 0.145]} material={frameEdge}><boxGeometry args={[4.34, 2.64, 0.018]} /></mesh>
          <mesh position={[-2.27, 1.35, 0.02]} material={gpuAccent}><boxGeometry args={[0.025, 2.3, 0.035]} /></mesh>
          {[-2.05, 2.05].map((x) => <mesh key={x} position={[x, 0, 0]} rotation={[Math.PI / 2, 0, 0]} material={edge}><cylinderGeometry args={[0.075, 0.075, 0.28, 24]} /></mesh>)}
          <mesh position={[0, 2.62, 0.058]} material={edge}><sphereGeometry args={[0.035, 12, 12]} /></mesh>
          <mesh position={[0, 2.56, 0.058]} material={edge}><boxGeometry args={[0.2, 0.025, 0.012]} /></mesh>
          <mesh position={[0, 2.76, 0.05]} material={edge}><boxGeometry args={[1.2, 0.018, 0.015]} /></mesh>
        </group>
      </group>

      <group name="Bottom_Chassis" {...groupAt('Bottom_Chassis', [0, -0.32, 0.05])}>
        <RoundedBox args={[4.48, 0.12, 2.92]} radius={0.1} smoothness={4} material={metal} />
        <InstancedBoxes positions={Array.from({ length: 72 }, (_, index) => [-1.72 + (index % 12) * 0.31, -0.386, -0.82 + Math.floor(index / 12) * 0.3])} size={[0.105, 0.014, 0.105]} material={frameEdge} />
        <InstancedBoxes positions={[[-1.8, -0.405, -1.18], [1.8, -0.405, -1.18], [-1.8, -0.405, 1.18], [1.8, -0.405, 1.18]]} size={[0.38, 0.06, 0.14]} material={keycap} />
        <InstancedBoxes positions={Array.from({ length: 8 }, (_, index) => [-1.35 + index * 0.38, -0.398, 0.12])} size={[0.31, 0.03, 0.47]} material={frameEdge} />
      </group>

      <group name="Motherboard_Core" {...groupAt('Motherboard_Core', [0, -0.2, 0.05])}>
        <RoundedBox args={[3.58, 0.075, 2.18]} radius={0.08} smoothness={3} material={board} />
        {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[-1.42 + i * 0.35, 0.042, 0.02]} material={copper}><boxGeometry args={[0.035, 0.012, 1.62 - (i % 3) * 0.28]} /></mesh>)}
        <RoundedBox args={[0.55, 0.07, 0.55]} radius={0.04} smoothness={2} position={[-0.05, 0.07, -0.12]} material={boardAccent} />
        <InstancedBoxes positions={Array.from({ length: 36 }, (_, index) => [-1.42 + (index % 9) * 0.35, 0.086, -0.78 + Math.floor(index / 9) * 0.5])} size={[0.1, 0.05, 0.13]} material={storageAccent} />
        <mesh position={[1.3, 0.08, 0.7]} material={goldHardware}><cylinderGeometry args={[0.14, 0.14, 0.035, 32]} /></mesh>
        <mesh position={[-1.82, 0.02, -0.65]} material={edge}><boxGeometry args={[0.16, 0.18, 0.8]} /></mesh>
      </group>

      <group name="GPU_RTX_4050" {...groupAt('GPU_RTX_4050', [-1.15, -0.32, 0.35])}>
        <RoundedBox args={[1.68, 0.26, 0.88]} radius={0.09} smoothness={4} material={metal} castShadow />
        <RoundedBox args={[1.58, 0.07, 0.8]} radius={0.07} smoothness={3} position={[0, 0.16, 0]} material={shroud} />
        <mesh position={[0, 0.13, 0]} material={gpuAccent}><boxGeometry args={[1.25, 0.035, 0.08]} /></mesh>
        <mesh position={[0, 0.204, -0.28]} rotation={[-Math.PI / 2, 0, 0]} material={labelMaterials.gpu}><planeGeometry args={[0.48, 0.12]} /></mesh>
        {[-0.48, 0.48].map((x, index) => <group key={x} ref={(node) => { fanRefs.current[index] = node; }} position={[x, 0.17, 0.04]}>
          <mesh material={frameEdge}><cylinderGeometry args={[0.25, 0.25, 0.06, 32]} /></mesh>
          <mesh material={edge}><cylinderGeometry args={[0.055, 0.055, 0.075, 20]} /></mesh>
          <InstancedBoxes positions={fanBlades} rotations={fanBladeRotations} size={[0.06, 0.025, 0.21]} material={gpuAccent} />
        </group>)}
        <InstancedBoxes positions={Array.from({ length: 20 }, (_, index) => [-0.74 + index * 0.078, 0.11, 0.48])} size={[0.045, 0.035, 0.16]} material={goldHardware} />
        <InstancedBoxes positions={[[-0.64, 0.19, -0.24], [0.64, 0.19, -0.24], [-0.64, 0.19, 0.24], [0.64, 0.19, 0.24]]} size={[0.22, 0.07, 0.14]} material={boardAccent} />
      </group>

      <group name="CPU_Chip" {...groupAt('CPU_Chip', [0.05, -0.34, -0.2])}>
        <mesh material={copper}><boxGeometry args={[0.72, 0.13, 0.72]} /></mesh>
        <RoundedBox args={[0.54, 0.12, 0.54]} radius={0.05} smoothness={3} position={[0, 0.1, 0]} material={edge} />
        <mesh position={[0, 0.168, 0]} material={goldHardware}><boxGeometry args={[0.33, 0.018, 0.33]} /></mesh>
        <mesh position={[0, 0.18, 0]} rotation={[-Math.PI / 2, 0, 0]} material={labelMaterials.cpu}><planeGeometry args={[0.29, 0.06]} /></mesh>
        <InstancedBoxes positions={Array.from({ length: 64 }, (_, index) => [-0.29 + (index % 8) * 0.083, -0.083, -0.29 + Math.floor(index / 8) * 0.083])} size={[0.035, 0.018, 0.035]} material={goldHardware} />
        <InstancedBoxes positions={[[-0.35, 0.14, -0.35], [0.35, 0.14, -0.35], [-0.35, 0.14, 0.35], [0.35, 0.14, 0.35]]} size={[0.08, 0.035, 0.08]} material={boardAccent} />
      </group>

      <group name="RAM_Modules" {...groupAt('RAM_Modules', [1.18, -0.26, -0.32])}>
        {[-0.19, 0.19].map((z) => <group key={z} position={[0, 0, z]}>
          <RoundedBox args={[1.25, 0.1, 0.15]} radius={0.035} smoothness={2} material={edge} />
          <mesh position={[0, 0.055, 0]} material={boardAccent}><boxGeometry args={[0.92, 0.022, 0.08]} /></mesh>
          <InstancedBoxes positions={Array.from({ length: 8 }, (_, index) => [-0.48 + index * 0.135, 0.062, 0])} size={[0.1, 0.045, 0.075]} material={frameEdge} />
          <InstancedBoxes positions={Array.from({ length: 24 }, (_, index) => [-0.57 + index * 0.05, -0.058, 0])} size={[0.025, 0.012, 0.14]} material={goldHardware} />
        </group>)}
      </group>

      <group name="NVMe_Drives" {...groupAt('NVMe_Drives', [1.15, -0.24, 0.52])}>
        {[-0.3, 0.3].map((z) => <group key={z} position={[0, 0, z]}>
          <RoundedBox args={[1.1, 0.08, 0.22]} radius={0.04} smoothness={2} material={edge} />
          <mesh position={[0.15, 0.045, 0]} material={storageAccent}><boxGeometry args={[0.42, 0.018, 0.13]} /></mesh>
          <mesh position={[-0.43, 0, 0]} material={storageAccent}><cylinderGeometry args={[0.07, 0.07, 0.09, 16]} /></mesh>
          <mesh position={[0.43, 0.045, 0]} material={boardAccent}><boxGeometry args={[0.22, 0.04, 0.14]} /></mesh>
          <InstancedBoxes positions={Array.from({ length: 16 }, (_, index) => [-0.45 + index * 0.06, -0.048, 0])} size={[0.028, 0.012, 0.2]} material={goldHardware} />
        </group>)}
      </group>

      <group name="Cooling_Pipes" {...groupAt('Cooling_Pipes', [0, -0.23, -0.94])}>
        {heatpipeCurves.map((curve, index) => <mesh key={index} material={copper}><tubeGeometry args={[curve, 36, 0.045, 10, false]} /></mesh>)}
        {[-1.25, 1.25].map((x) => <group key={x} position={[x, -0.015, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={metal}><cylinderGeometry args={[0.48, 0.48, 0.16, 32]} /></mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={goldHardware}><torusGeometry args={[0.37, 0.025, 8, 32]} /></mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={edge}><cylinderGeometry args={[0.08, 0.08, 0.18, 20]} /></mesh>
          <InstancedBoxes positions={Array.from({ length: 18 }, (_, index) => {
            const angle = (index / 18) * Math.PI * 2;
            return [Math.cos(angle) * 0.33, 0, Math.sin(angle) * 0.33];
          })} size={[0.045, 0.04, 0.17]} material={edge} />
        </group>)}
        <InstancedBoxes positions={Array.from({ length: 60 }, (_, index) => [-1.55 + (index % 30) * 0.107, 0.02, -0.68 + Math.floor(index / 30) * 1.36])} size={[0.035, 0.12, 0.92]} material={edge} />
      </group>
    </group>
  );
}

function ImportedHardware({ partRefs }) {
  const { scene: gpuScene } = useGLTF(MODEL_PATHS[1], DRACO_DECODER_PATH);
  const { scene: motherboardScene } = useGLTF(MODEL_PATHS[2], DRACO_DECODER_PATH);
  const { scene: ramScene } = useGLTF(MODEL_PATHS[3], DRACO_DECODER_PATH);
  const { scene: ssdScene } = useGLTF(MODEL_PATHS[4], DRACO_DECODER_PATH);
  const { scene: hddScene } = useGLTF(MODEL_PATHS[5], DRACO_DECODER_PATH);
  const models = useMemo(() => {
    const isBoardChip = (mesh) => /BoardChipsetM/i.test(mesh.name);
    const isMotherboard = (mesh) => !/BoardChipsetM|Ram[234]M|M2_/i.test(mesh.name);
    const mobo = fitAsset(motherboardScene, [1.52, 0.055, 1.12], [Math.PI / 2, 0, 0], isMotherboard);
    return {
      gpu: fitAsset(gpuScene, [0.72, 0.13, 0.36]),
      motherboard: mobo,
      cpu: fitAsset(motherboardScene, [0.36, 0.1, 0.36], [Math.PI / 2, 0, 0], isBoardChip),
      ram: fitAsset(ramScene, [0.72, 0.13, 0.12]),
      ssd: fitAsset(ssdScene, [0.64, 0.055, 0.16], [0, Math.PI / 2, 0]),
      hdd: fitAsset(hddScene, [0.42, 0.1, 0.32]),
    };
  }, [gpuScene, motherboardScene, ramScene, ssdScene, hddScene]);
  const motherboard = useRef();
  const gpu = useRef();
  const cpu = useRef();
  const ram = useRef();
  const ssd = useRef();
  const hdd = useRef();
  const cooling = useRef();
  useEffect(() => {
    partRefs.current.Motherboard_Core = motherboard.current;
    partRefs.current.GPU_RTX_4050 = gpu.current;
    partRefs.current.CPU_Chip = cpu.current;
    partRefs.current.RAM_Modules = ram.current;
    partRefs.current.NVMe_Drives = ssd.current;
    partRefs.current.HDD_Storage = hdd.current;
    partRefs.current.Cooling_Pipes = cooling.current;
  }, [partRefs]);

  return (
    <group>
      <group ref={motherboard} name="Motherboard_Core" position={[0, 0.035, 0]}><primitive object={models.motherboard} /></group>
      <group ref={gpu} name="GPU_RTX_4050" position={[-0.42, 0.09, 0.12]}><primitive object={models.gpu} /></group>
      <group ref={cpu} name="CPU_Chip" position={[-0.3, 0.13, 0.05]}>
        <RoundedBox args={[0.42, 0.12, 0.42]} radius={0.035} smoothness={3} position={[0, 0.23, 0]}>
          <meshStandardMaterial color="#C7CCD1" metalness={0.82} roughness={0.22} />
        </RoundedBox>
        <mesh position={[0, 0.295, 0]}><boxGeometry args={[0.28, 0.012, 0.28]} /><meshStandardMaterial color="#737A82" metalness={0.65} roughness={0.3} /></mesh>
        <primitive object={models.cpu} />
      </group>
      <group ref={ram} name="RAM_Modules" position={[0.32, 0.09, -0.16]}><primitive object={models.ram} /></group>
      <group ref={ssd} name="NVMe_Drives" position={[0.38, 0.09, 0.24]}><primitive object={models.ssd} /></group>
      <group ref={hdd} name="HDD_Storage" position={[-0.34, 0.09, -0.2]}><primitive object={models.hdd} /></group>
      <group ref={cooling} name="Cooling_Pipes" position={[0, 0.035, 0]} />
    </group>
  );
}

function ImportedAssembly({ groupRef, partRefs }) {
  const { scene: laptopScene } = useGLTF(MODEL_PATHS[0], DRACO_DECODER_PATH);
  const { body, lowerShell, display, originalLaptop, rgbMaterials, hingePivot } = useMemo(() => {
    const split = splitLaptop(laptopScene);
    return { ...split, originalLaptop: laptopScene.clone(true) };
  }, [laptopScene]);
  const keyboard = useRef();
  const originalRig = useRef();
  const detailedRig = useRef();
  const bottom = useRef();
  const screen = useRef();
  const { scrollProgress, progress } = useScrollContext();
  const hardwarePreloaded = useRef(false);

  useEffect(() => {
    partRefs.current.Keyboard_Deck = keyboard.current;
    partRefs.current.Bottom_Chassis = bottom.current;
    partRefs.current.Lid_Screen = screen.current;
  }, [partRefs]);
  useEffect(() => {
    if (progress >= 0.10 && !hardwarePreloaded.current) {
      hardwarePreloaded.current = true;
      MODEL_PATHS.slice(1).forEach((url) => useGLTF.preload(url, DRACO_DECODER_PATH));
    }
  }, [progress]);
  useEffect(() => () => {
    const materials = new Set();
    [body, lowerShell, display].forEach((group) => group.traverse((node) => {
      if (node.isMesh) (Array.isArray(node.material) ? node.material : [node.material]).forEach((material) => materials.add(material));
    }));
    materials.forEach((material) => material.dispose());
  }, [body, lowerShell, display]);
  useFrame((state) => {
    const showDetails = scrollProgress.current >= 0.10;
    if (originalRig.current) originalRig.current.visible = !showDetails;
    if (detailedRig.current) detailedRig.current.visible = showDetails;
    rgbMaterials.forEach((material) => {
      const shader = material.userData.rgbShader;
      if (shader) shader.uniforms.uRgbTime.value = state.clock.elapsedTime;
    });
  });

  return <group ref={groupRef}>
    <group scale={LAPTOP_MODEL_SCALE}>
      <group ref={originalRig}><primitive object={originalLaptop} /></group>
      <group ref={detailedRig} visible={false}>
        <group ref={keyboard} name="Keyboard_Deck"><primitive object={body} /></group>
        <group ref={bottom} name="Bottom_Chassis"><primitive object={lowerShell} /></group>
        <group ref={screen} name="Lid_Screen" position={hingePivot.toArray()}><primitive object={display} /></group>
        {progress >= 0.10 && <Suspense fallback={null}><ImportedHardware partRefs={partRefs} /></Suspense>}
      </group>
    </group>
  </group>;
}

export default function ExplodedLaptop({ partRefs }) {
  const root = useRef();
  const lid = useRef();
  const pointer = useRef(new THREE.Vector2());
  const { scrollProgress } = useScrollContext();
  const baseTransforms = useRef(new Map());
  const [modelsAvailable, setModelsAvailable] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch(MODEL_PATHS[0], { method: 'HEAD', signal: controller.signal })
      .then((response) => setModelsAvailable(response.ok))
      .catch(() => setModelsAvailable(false));
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (modelsAvailable) useGLTF.preload(MODEL_PATHS[0], DRACO_DECODER_PATH);
  }, [modelsAvailable]);

  const cacheBaseTransforms = () => {
    Object.entries(partRefs.current).forEach(([name, object]) => {
      if (object?.position && object?.scale && !baseTransforms.current.has(name)) baseTransforms.current.set(name, { position: object.position.clone(), rotation: object.rotation.clone(), scale: object.scale.clone() });
    });
  };

  useEffect(() => {
    const setPointer = (event) => {
      pointer.current.set((event.clientX / window.innerWidth) * 2 - 1, (event.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', setPointer, { passive: true });
    return () => window.removeEventListener('pointermove', setPointer);
  }, []);

  useEffect(() => {
    const section = document.getElementById('portfolio-scroll');
    if (!section) return undefined;
    const trigger = ScrollTrigger.create({
      trigger: section, start: 'top top', end: 'bottom bottom', scrub: 0.7,
      onUpdate: (self) => { scrollProgress.current = self.progress; },
    });
    return () => trigger.kill();
  }, [scrollProgress]);

  useEffect(() => {
    cacheBaseTransforms();
    return undefined;
  }, [modelsAvailable]);

  useFrame((_, delta) => {
    if (!root.current) return;
    cacheBaseTransforms();
    const p = scrollProgress.current;
    const showExplodedInternals = p >= 0.10 && p < 0.6;
    INTERNAL_PARTS.forEach((name) => {
      const part = partRefs.current[name];
      if (part) part.visible = showExplodedInternals;
    });
    const explode = THREE.MathUtils.clamp((p - 0.10) / 0.35, 0, 1);
    const zoom = THREE.MathUtils.clamp((p - 0.45) / 0.15, 0, 1);
    const heroFade = THREE.MathUtils.clamp((p - 0.45) / 0.15, 0, 1);
    const easeExplode = explode * explode * (3 - 2 * explode);
    root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, -0.34 + pointer.current.x * 0.065 * (1 - zoom) + (p > 0.6 ? 0.34 : 0), 3, delta);
    root.current.rotation.x = THREE.MathUtils.damp(root.current.rotation.x, 0.25 * (1 - zoom) - pointer.current.y * 0.045 * (1 - zoom), 3, delta);
    root.current.position.x = THREE.MathUtils.damp(root.current.position.x, p > 0.6 ? 0 : 0, 4, delta);
    root.current.position.y = THREE.MathUtils.damp(root.current.position.y, -0.55 - zoom * 1.33, 3, delta);
    root.current.position.z = THREE.MathUtils.damp(root.current.position.z, zoom * 2, 3, delta);
    root.current.scale.setScalar(1 + zoom * 0.34);
    root.current.traverse((node) => {
      if (!node.isMesh || node.name === 'Screen_Plane') return;
      let ancestor = node;
      while (ancestor && ancestor !== root.current && ancestor.name !== 'Lid_Screen') ancestor = ancestor.parent;
      if (ancestor?.name === 'Lid_Screen') return;
      const materials = Array.isArray(node.material) ? node.material : [node.material];
      materials.forEach((material) => {
        if (material && 'opacity' in material) { material.transparent = heroFade > 0; material.opacity = 1 - heroFade * 0.94; }
      });
    });

    const lidNode = partRefs.current.Lid_Screen;
    if (lidNode) {
      lidNode.rotation.x = THREE.MathUtils.damp(lidNode.rotation.x, zoom > 0.02 ? 0 : -1.82 * easeExplode, 5, delta);
      lidNode.rotation.y = THREE.MathUtils.damp(lidNode.rotation.y, zoom > 0.08 ? 0 : 0, 5, delta);
      lidNode.rotation.z = THREE.MathUtils.damp(lidNode.rotation.z, 0, 5, delta);
    }

    const separation = {
      Bottom_Chassis: new THREE.Vector3(0, -0.55, 0.2), Keyboard_Deck: new THREE.Vector3(0, -0.1, 0.2),
      Motherboard_Core: new THREE.Vector3(0, 1.55, 0.45), GPU_RTX_4050: new THREE.Vector3(-0.72, 1.25, 1.05),
      CPU_Chip: new THREE.Vector3(-0.28, 1.65, 1.45), RAM_Modules: new THREE.Vector3(0.62, 1.25, 1.08),
      NVMe_Drives: new THREE.Vector3(0.68, 1.2, 1.05), Cooling_Pipes: new THREE.Vector3(-0.05, 1.2, 0.35),
      HDD_Storage: new THREE.Vector3(0.48, 1.2, 1.2),
    };
    baseTransforms.current.forEach((base, name) => {
      const object = partRefs.current[name];
      if (!object) return;
      if (separation[name]) object.position.copy(base.position).addScaledVector(separation[name], easeExplode);
      const drift = name === 'Lid_Screen' ? 0 : zoom * 4.5;
      object.position.z = (separation[name] ? base.position.z + separation[name].z * easeExplode : base.position.z) - drift;
      const keepDisplay = name === 'Lid_Screen';
      const targetScale = keepDisplay ? 1 : 1 - heroFade * 0.78;
      object.scale.set(base.scale.x * targetScale, base.scale.y * targetScale, base.scale.z * targetScale);
    });
  });

  return modelsAvailable
    ? <ImportedAssembly groupRef={root} partRefs={partRefs} />
    : <ProceduralAssembly groupRef={root} lidRef={lid} partRefs={partRefs} />;
}
