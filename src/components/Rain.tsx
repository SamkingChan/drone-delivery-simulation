import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function Rain() {
  const count = 1000;
  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 100;    // x
      pos[i * 3 + 1] = Math.random() * 50;        // y
      pos[i * 3 + 2] = (Math.random() - 0.5) * 100; // z
    }
    return pos;
  }, []);

  const rainRef = useRef<THREE.Points>(null);

  useFrame((state, delta) => {
    if (rainRef.current) {
      const positionAttribute = rainRef.current.geometry.getAttribute('position');
      for (let i = 0; i < count; i++) {
        let y = positionAttribute.getY(i);
        y -= delta * 30; // 下落速度
        if (y < 0) y = 50;
        positionAttribute.setY(i, y);
      }
      positionAttribute.needsUpdate = true;
    }
  });

  return (
    <points ref={rainRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial size={0.1} color="#55aaff" transparent opacity={0.4} />
    </points>
  );
}
