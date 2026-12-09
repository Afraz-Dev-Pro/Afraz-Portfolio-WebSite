import { Html } from '@react-three/drei';
import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { hardwareNodes } from '../../data/portfolioData.js';
import { useScrollContext } from '../../context/ScrollContext.jsx';

export default function HardwareHotspots({ partRefs }) {
  const { progress } = useScrollContext();
  const [hovered, setHovered] = useState(null);
  const anchors = useRef({});
  const temp = useRef(new THREE.Vector3());

  useFrame(() => {
    hardwareNodes.forEach((node) => {
      const object = partRefs.current[node.id];
      const anchor = anchors.current[node.id];
      if (!object || !anchor) return;
      object.updateWorldMatrix(true, false);
      object.getWorldPosition(temp.current);
      anchor.position.copy(temp.current);
      if (hovered === node.id) anchor.position.z += 0.32;
    });
  });

  if (progress < 0.18 || progress > 0.44) return null;

  return hardwareNodes.map((node) => (
    <group key={node.id} ref={(instance) => { if (instance) anchors.current[node.id] = instance; }} position={node.position}>
      <mesh onPointerOver={(event) => { event.stopPropagation(); setHovered(node.id); }} onPointerOut={() => setHovered(null)}>
        <sphereGeometry args={[hovered === node.id ? 0.105 : 0.075, 20, 20]} />
        <meshBasicMaterial color={node.color} />
      </mesh>
      <mesh scale={hovered === node.id ? 1.9 : 1.35}>
        <sphereGeometry args={[0.09, 16, 16]} />
        <meshBasicMaterial color={node.color} transparent opacity={0.18} />
      </mesh>
      <Html distanceFactor={9} position={[0.12, 0.08, 0]} style={{ pointerEvents: 'none' }}>
        <div style={{ minWidth: 128, padding: '7px 9px', border: `1px solid ${node.color}55`, borderRadius: 6, background: 'rgba(6,9,17,.78)', color: '#e2e8f0', font: '10px JetBrains Mono, monospace', whiteSpace: 'nowrap', boxShadow: hovered === node.id ? `0 0 18px ${node.color}44` : 'none' }}>
          <div style={{ color: node.color }}>{node.label}</div>
          {hovered === node.id && <div style={{ marginTop: 4, color: '#94a3b8' }}>{node.spec}</div>}
        </div>
      </Html>
    </group>
  ));
}
