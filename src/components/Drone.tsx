import React, { useRef, useLayoutEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Group, Vector3, BufferGeometry } from 'three';
import { Box } from '@react-three/drei';

export function Drone({ position }: { position: Vector3 }) {
  const groupRef = useRef<Group>(null);
  const ropeGeomRef = useRef<BufferGeometry>(null);
  const boxGroupRef = useRef<Group>(null);
  const propRefs = [useRef<Group>(null), useRef<Group>(null), useRef<Group>(null), useRef<Group>(null)];

  const maxRopeLength = 9.0;

  // 暴露更新接口
  useLayoutEffect(() => {
    if (groupRef.current) {
      groupRef.current.userData.updateRope = (progress: number) => {
        const len = progress * maxRopeLength;
        // 更新几何体顶点实现升降
        if (ropeGeomRef.current) {
          const positions = new Float32Array([0, -0.2, 0, 0, -0.2 - len, 0]);
          ropeGeomRef.current.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        }
        // 更新药箱位置
        if (boxGroupRef.current) {
          boxGroupRef.current.position.y = -0.2 - len;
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
      {/* 工业机身细节 */}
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

      {/* 缆绳：使用原生 Line */}
      <line>
        <bufferGeometry ref={ropeGeomRef} />
        <lineBasicMaterial color="#888" linewidth={2} />
      </line>

      {/* 药箱 */}
      <group ref={boxGroupRef} position={[0, -0.2, 0]}>
        <Box args={[0.7, 0.5, 0.7]} castShadow>
          <meshStandardMaterial color="#ffffff" roughness={0.5} />
        </Box>
        <Box args={[0.5, 0.1, 0.1]} position={[0, 0, 0.36]}><meshStandardMaterial color="red" /> </Box>
        <Box args={[0.1, 0.5, 0.1]} position={[0, 0, 0.36]}><meshStandardMaterial color="red" /> </Box>
      </group>
    </group>
  );
}
