import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { AdaptiveDpr } from '@react-three/drei';
import ExplodedLaptop from './ExplodedLaptop.jsx';
import HardwareHotspots from './HardwareHotspots.jsx';
import MobileExplodedFallback from './MobileExplodedFallback.jsx';
import { useScrollContext } from '../../context/ScrollContext.jsx';

function SceneFallback() { return <div className="scene-fallback">INITIALIZING 3D SYSTEMS...</div>; }

export default function LaptopScene() {
  const partRefs = useRef({});
  const { progress } = useScrollContext();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobile(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  if (isMobile) return <MobileExplodedFallback progress={progress} />;

  return (
    <Suspense fallback={<SceneFallback />}>
      <Canvas className="scene-canvas" dpr={[1, 1.75]} camera={{ position: [0, 2.1, 8.4], fov: 36 }} gl={{ antialias: true, alpha: true }}>
        <AdaptiveDpr pixelated />
        <color attach="background" args={['#000000']} />
        <fog attach="fog" args={['#000000', 8, 19]} />
        <ambientLight intensity={0.9} />
        <hemisphereLight args={['#F4F4F5', '#111111', 0.65]} />
        <directionalLight position={[4, 6, 5]} intensity={2.8} color="#FFFFFF" />
        <pointLight position={[-5, 2.5, 2]} intensity={90} distance={12} color="#F4F4F5" />
        <pointLight position={[4, 1, -4]} intensity={85} distance={10} color="#E5E7EB" />
        <ExplodedLaptop partRefs={partRefs} />
        <HardwareHotspots partRefs={partRefs} />
      </Canvas>
    </Suspense>
  );
}
