import React from 'react';
import { Cylinder, Sphere } from '@react-three/drei';

export function Tree({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* 树干 */}
      <Cylinder args={[0.1, 0.15, 1, 8]} position={[0, 0.5, 0]}>
        <meshStandardMaterial color="#4d2926" />
      </Cylinder>
      {/* 树冠 */}
      <group position={[0, 1.2, 0]}>
        <Sphere args={[0.5, 8, 8]} position={[0, 0, 0]}>
          <meshStandardMaterial color="#2d5a27" roughness={1} />
        </Sphere>
        <Sphere args={[0.4, 8, 8]} position={[0.2, 0.3, 0.1]}>
          <meshStandardMaterial color="#3a6b32" roughness={1} />
        </Sphere>
        <Sphere args={[0.4, 8, 8]} position={[-0.2, 0.2, -0.1]}>
          <meshStandardMaterial color="#1e4d19" roughness={1} />
        </Sphere>
      </group>
    </group>
  );
}
