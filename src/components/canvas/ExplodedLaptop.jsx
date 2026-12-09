import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useScrollContext } from '../../context/ScrollContext.jsx';

gsap.registerPlugin(ScrollTrigger);
const MODEL_URL = '/models/gaming-laptop-exploded.glb';

function ProceduralAssembly({ groupRef, lidRef, partRefs }) {
  const metal = useMemo(() => new THREE.MeshStandardMaterial({ color: '#161616', metalness: 0.42, roughness: 0.36 }), []);
  const frameEdge = useMemo(() => new THREE.MeshStandardMaterial({ color: '#303030', metalness: 0.45, roughness: 0.34 }), []);
  const edge = useMemo(() => new THREE.MeshStandardMaterial({ color: '#D4D4D8', metalness: 0.68, roughness: 0.28 }), []);
  const board = useMemo(() => new THREE.MeshStandardMaterial({ color: '#242424', metalness: 0.5, roughness: 0.44 }), []);
  const goldHardware = useMemo(() => new THREE.MeshStandardMaterial({ color: '#F4C95D', emissive: '#8A5B16', emissiveIntensity: 0.45, metalness: 0.7, roughness: 0.24 }), []);
  const gpuAccent = useMemo(() => new THREE.MeshStandardMaterial({ color: '#FB7185', emissive: '#881337', emissiveIntensity: 0.42, metalness: 0.52, roughness: 0.26 }), []);
  const boardAccent = useMemo(() => new THREE.MeshStandardMaterial({ color: '#22C55E', emissive: '#14532D', emissiveIntensity: 0.3, metalness: 0.52, roughness: 0.3 }), []);
  const storageAccent = useMemo(() => new THREE.MeshStandardMaterial({ color: '#FB923C', emissive: '#7C2D12', emissiveIntensity: 0.34, metalness: 0.62, roughness: 0.24 }), []);
  const copper = useMemo(() => new THREE.MeshStandardMaterial({ color: '#D6A84F', metalness: 0.82, roughness: 0.24 }), []);
  const keycap = useMemo(() => new THREE.MeshStandardMaterial({ color: '#111111', metalness: 0.32, roughness: 0.38 }), []);
  const rgbKeyMaterials = useMemo(() => ['#F43F5E', '#FB923C', '#FACC15', '#22C55E', '#14B8A6'].map((color) => new THREE.MeshStandardMaterial({ color: '#252525', emissive: color, emissiveIntensity: 0.5, metalness: 0.3, roughness: 0.38 })), []);
  const groupAt = (name, position, rotation = [0, 0, 0]) => ({ name, position, rotation, ref: (node) => { if (node) partRefs.current[name] = node; } });

  return (
    <group ref={groupRef} rotation={[0.25, -0.34, 0]} position={[0, -0.55, 0]}>
      <group name="Keyboard_Deck" {...groupAt('Keyboard_Deck', [0, 0, 0])}>
        <RoundedBox args={[4.6, 0.2, 3.05]} radius={0.12} smoothness={4} material={metal} castShadow receiveShadow />
        <mesh position={[0, -0.12, 0]} material={frameEdge}>
          <boxGeometry args={[4.35, 0.08, 2.78]} />
        </mesh>
        {Array.from({ length: 5 }, (_, row) => Array.from({ length: 14 }, (_, col) => (
          <mesh key={`${row}-${col}`} position={[-1.82 + col * 0.28, 0.13, -0.76 + row * 0.29]} material={keycap} castShadow>
            <boxGeometry args={[0.21, 0.055, 0.19]} />
            <mesh position={[0, 0.038, 0]} material={rgbKeyMaterials[Math.floor((col / 14) * rgbKeyMaterials.length)]}>
              <boxGeometry args={[0.17, 0.02, 0.15]} />
            </mesh>
          </mesh>
        )))}
        <RoundedBox args={[1.16, 0.025, 0.58]} radius={0.055} smoothness={3} position={[0.95, 0.125, 0.95]} material={edge} />
        <mesh position={[0, 0.115, -1.16]} material={edge}><boxGeometry args={[4.3, 0.018, 0.025]} /></mesh>
      </group>

      <group ref={lidRef} name="Lid_Hinge" position={[0, 0.05, -1.46]}>
        <group name="Lid_Screen" ref={(node) => { if (node) partRefs.current.Lid_Screen = node; }} position={[0, 0, 0]}>
          <RoundedBox args={[4.56, 2.82, 0.17]} radius={0.12} smoothness={5} position={[0, 1.35, -0.04]} material={metal} castShadow />
          <mesh name="Screen_Plane" position={[0, 1.35, 0.053]}>
            <planeGeometry args={[4.25, 2.54]} />
            <meshStandardMaterial color="#000000" emissive="#111111" emissiveIntensity={0.35} metalness={0.1} roughness={0.2} />
          </mesh>
          <mesh position={[0, 2.62, 0.058]} material={edge}><sphereGeometry args={[0.035, 12, 12]} /></mesh>
          <mesh position={[0, 2.56, 0.058]} material={edge}><boxGeometry args={[0.2, 0.025, 0.012]} /></mesh>
          <mesh position={[0, 2.76, 0.05]} material={edge}><boxGeometry args={[1.2, 0.018, 0.015]} /></mesh>
        </group>
      </group>

      <group name="Bottom_Chassis" {...groupAt('Bottom_Chassis', [0, -0.32, 0.05])}>
        <RoundedBox args={[4.48, 0.12, 2.92]} radius={0.1} smoothness={4} material={metal} />
        {Array.from({ length: 12 }, (_, i) => <mesh key={i} position={[-1.5 + i * 0.27, -0.386, 1.17]} material={metal}><boxGeometry args={[0.14, 0.012, 0.28]} /></mesh>)}
      </group>

      <group name="Motherboard_Core" {...groupAt('Motherboard_Core', [0, -0.12, 0.05])}>
        <RoundedBox args={[3.58, 0.075, 2.18]} radius={0.08} smoothness={3} material={board} />
        {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[-1.42 + i * 0.35, 0.042, 0.02]} material={copper}><boxGeometry args={[0.035, 0.012, 1.62 - (i % 3) * 0.28]} /></mesh>)}
        <RoundedBox args={[0.55, 0.07, 0.55]} radius={0.04} smoothness={2} position={[-0.05, 0.07, -0.12]} material={boardAccent} />
      </group>

      <group name="GPU_RTX_4050" {...groupAt('GPU_RTX_4050', [-1.15, 0.19, 0.35])}>
        <RoundedBox args={[1.55, 0.24, 0.78]} radius={0.09} smoothness={3} material={metal} castShadow />
        <mesh position={[0, 0.13, 0]} material={gpuAccent}><boxGeometry args={[1.25, 0.035, 0.08]} /></mesh>
        {[-0.42, 0.42].map((x) => <mesh key={x} position={[x, 0.15, 0.04]} rotation={[Math.PI / 2, 0, 0]} material={edge}><cylinderGeometry args={[0.19, 0.19, 0.08, 24]} /></mesh>)}
      </group>

      <group name="CPU_Chip" {...groupAt('CPU_Chip', [0.05, 0.25, -0.2])}>
        <mesh material={copper}><boxGeometry args={[0.72, 0.13, 0.72]} /></mesh>
        <RoundedBox args={[0.54, 0.12, 0.54]} radius={0.05} smoothness={3} position={[0, 0.1, 0]} material={edge} />
        <mesh position={[0, 0.168, 0]} material={goldHardware}><boxGeometry args={[0.33, 0.018, 0.33]} /></mesh>
      </group>

      <group name="RAM_Modules" {...groupAt('RAM_Modules', [1.18, 0.21, -0.32])}>
        {[-0.19, 0.19].map((z) => <group key={z} position={[0, 0, z]}>
          <RoundedBox args={[1.25, 0.1, 0.15]} radius={0.035} smoothness={2} material={edge} />
          <mesh position={[0, 0.055, 0]} material={boardAccent}><boxGeometry args={[0.92, 0.022, 0.08]} /></mesh>
        </group>)}
      </group>

      <group name="NVMe_Drives" {...groupAt('NVMe_Drives', [1.15, 0.18, 0.52])}>
        {[-0.3, 0.3].map((z) => <group key={z} position={[0, 0, z]}>
          <RoundedBox args={[1.1, 0.08, 0.22]} radius={0.04} smoothness={2} material={edge} />
          <mesh position={[0.15, 0.045, 0]} material={storageAccent}><boxGeometry args={[0.42, 0.018, 0.13]} /></mesh>
          <mesh position={[-0.43, 0, 0]} material={storageAccent}><cylinderGeometry args={[0.07, 0.07, 0.09, 16]} /></mesh>
        </group>)}
      </group>

      <group name="Cooling_Pipes" {...groupAt('Cooling_Pipes', [0, 0.16, -0.94])}>
        {[-0.65, 0, 0.65].map((x) => <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={copper}><cylinderGeometry args={[0.055, 0.055, 1.85, 14]} /></mesh>)}
        {[-1.25, 1.25].map((x) => <group key={x} position={[x, -0.015, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={metal}><cylinderGeometry args={[0.48, 0.48, 0.16, 32]} /></mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={goldHardware}><torusGeometry args={[0.37, 0.025, 8, 32]} /></mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={edge}><cylinderGeometry args={[0.08, 0.08, 0.18, 20]} /></mesh>
        </group>)}
      </group>
    </group>
  );
}

function ImportedAssembly({ groupRef, partRefs }) {
  const { scene } = useGLTF(MODEL_URL);
  useEffect(() => {
    scene.traverse((node) => {
      if (node.name) partRefs.current[node.name] = node;
      if (node.isMesh) {
        node.castShadow = true;
        node.receiveShadow = true;
      }
    });
  }, [scene, partRefs]);
  return <primitive ref={groupRef} object={scene} dispose={null} />;
}

export default function ExplodedLaptop({ partRefs }) {
  const root = useRef();
  const lid = useRef();
  const pointer = useRef(new THREE.Vector2());
  const { scrollProgress } = useScrollContext();
  const baseTransforms = useRef(new Map());
  const [modelAvailable, setModelAvailable] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch(MODEL_URL, { method: 'HEAD', signal: controller.signal })
      .then((response) => setModelAvailable(response.ok))
      .catch(() => setModelAvailable(false));
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (modelAvailable) useGLTF.preload(MODEL_URL);
  }, [modelAvailable]);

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
    const cache = () => {
      const parts = partRefs.current;
      if (!Object.keys(parts).length) return;
      baseTransforms.current.clear();
      Object.entries(parts).forEach(([name, object]) => {
        if (object?.position && object?.scale) baseTransforms.current.set(name, { position: object.position.clone(), rotation: object.rotation.clone(), scale: object.scale.clone() });
      });
    };
    const timer = window.setTimeout(cache, 0);
    return () => window.clearTimeout(timer);
  }, [modelAvailable]);

  useFrame((_, delta) => {
    if (!root.current) return;
    const p = scrollProgress.current;
    const explode = THREE.MathUtils.clamp((p - 0.15) / 0.3, 0, 1);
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
      Bottom_Chassis: new THREE.Vector3(0, -1.15, 0.3), Keyboard_Deck: new THREE.Vector3(0, -0.15, 0.45),
      Motherboard_Core: new THREE.Vector3(0, 0.1, -0.5), GPU_RTX_4050: new THREE.Vector3(-2.2, 0.9, 1.2),
      CPU_Chip: new THREE.Vector3(-0.4, 1.45, 1.7), RAM_Modules: new THREE.Vector3(2.15, 1.35, -0.65),
      NVMe_Drives: new THREE.Vector3(2.35, 0.25, 1.25), Cooling_Pipes: new THREE.Vector3(-0.1, 1.35, -1.75),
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

  return modelAvailable
    ? <ImportedAssembly groupRef={root} partRefs={partRefs} />
    : <ProceduralAssembly groupRef={root} lidRef={lid} partRefs={partRefs} />;
}
