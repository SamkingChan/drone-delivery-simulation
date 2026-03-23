import React, { useRef, useLayoutEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Group, Vector3, BufferGeometry } from 'three';
import { Box, Cylinder } from '@react-three/drei';
import { MedBox } from './Pharmacy';

export function Drone({ position, hasCargo = false }: { position: Vector3, hasCargo?: boolean }) {
  const groupRef = useRef<Group>(null);
  const ropeGeomRef = useRef<BufferGeometry>(null);
  const hookGroupRef = useRef<Group>(null);
  const propRefs = [useRef<Group>(null), useRef<Group>(null), useRef<Group>(null), useRef<Group>(null)];

  const maxRopeLength = 9.0;

  useLayoutEffect(() => {
    if (groupRef.current) {
      groupRef.current.userData.updateRope = (progress: number) => {
        const len = progress * maxRopeLength;
        if (ropeGeomRef.current) {
          const positions = new Float32Array([0, -0.2, 0, 0, -0.2 - len, 0]);
          ropeGeomRef.current.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        }
        if (hookGroupRef.current) {
          hookGroupRef.current.position.y = -0.2 - len;
        }
      };
    }
  }, []);

  useFrame((state, delta) => {
    propRefs.forEach((ref) => {
      if (ref.current) ref.current.rotation.y += delta * 50;
    });
  });

  return (
    <group ref={groupRef} castShadow position={position} name="REAL_DRONE">
      {/* 工业机身 */}
      <Box args={[1.4, 0.4, 0.8]} castShadow>
        <meshStandardMaterial color="#222" roughness={0.3} metalness={0.8} />
      </Box>
      <Box args={[0.4, 0.2, 1.2]} position={[0, 0.1, 0]}>
        <meshStandardMaterial color="#333" />
      </Box>

      {/* 旋翼 */}
      {[[-0.8, -0.6], [0.8, 0.6], [-0.8, 0.6], [0.8, -0.6]].map(([x, z], i) => (
        <group key={i} position={[x, 0.15, z]}>
          <group ref={propRefs[i]}>
             <Box args={[1.4, 0.01, 0.08]}><meshStandardMaterial color="#111" /></Box>
          </group>
        </group>
      ))}

      {/* 缆绳 */}
      <line>
        <bufferGeometry ref={ropeGeomRef} />
        <lineBasicMaterial color="#888" linewidth={2} />
      </line>

      {/* 抓钩组件 */}
      <group ref={hookGroupRef} position={[0, -0.2, 0]}>
        {/* 抓钩主体 */}
        <Cylinder args={[0.1, 0.1, 0.3]} rotation={[0, 0, Math.PI/2]}>
           <meshStandardMaterial color="#444" />
        </Cylinder>
        <Box args={[0.05, 0.3, 0.05]} position={[0.1, -0.15, 0]} rotation={[0, 0, 0.2]}><meshStandardMaterial color="#444" /></Box>
        <Box args={[0.05, 0.3, 0.05]} position={[-0.1, -0.15, 0]} rotation={[0, 0, -0.2]}><meshStandardMaterial color="#444" /></Box>

        {/* 只有在 hasCargo 为真时才渲染挂在钩子上的药箱 */}
        {hasCargo && (
          <group position={[0, -0.4, 0]}>
             <MedBox position={[0, 0, 0]} />
          </group>
        )}
      </group>
    </group>
  );
}
