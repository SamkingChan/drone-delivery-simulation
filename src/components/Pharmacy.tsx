import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Box, Ring } from '@react-three/drei';
import * as THREE from 'three';

const FLOOR_HEIGHT = 3.5;

function LayeredBuilding({ floors, color, args }: { floors: number, color: string, args: [number, number, number] }) {
  return (
    <group>
      {Array.from({ length: floors }).map((_, i) => (
        <group key={i} position={[0, (i * FLOOR_HEIGHT) - (floors * FLOOR_HEIGHT)/2 + FLOOR_HEIGHT/2, 0]}>
          <Box args={[args[0], FLOOR_HEIGHT - 0.2, args[2]]}>
            <meshStandardMaterial color={color} />
          </Box>
          <Box args={[args[0] + 0.1, 0.1, args[2] + 0.1]} position={[0, FLOOR_HEIGHT/2 - 0.1, 0]}>
            <meshStandardMaterial color="#222" />
          </Box>
          <group position={[0, 0, args[2]/2 + 0.02]}>
             <Box args={[args[0] * 0.8, FLOOR_HEIGHT * 0.5, 0.01]}>
                <meshStandardMaterial color="#111" roughness={0.1} metalness={0.8} />
             </Box>
          </group>
        </group>
      ))}
    </group>
  );
}

export function MedBox({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <Box args={[0.7, 0.5, 0.7]} castShadow>
        <meshStandardMaterial color="#ffffff" roughness={0.5} />
      </Box>
      <Box args={[0.5, 0.1, 0.1]} position={[0, 0, 0.36]}><meshStandardMaterial color="red" /> </Box>
      <Box args={[0.1, 0.5, 0.1]} position={[0, 0, 0.36]}><meshStandardMaterial color="red" /> </Box>
    </group>
  );
}

export function Pharmacy({ cargoStatus }: { cargoStatus: 'HIDDEN' | 'SLIDING_OUT' | 'PICKED_UP' }) {
  const floors = 3;
  const height = floors * FLOOR_HEIGHT;
  const slideRef = useRef<THREE.Group>(null);
  
  // 坐标核算：
  // 平台父容器在 Z=9.5. 建筑边缘在 Z=7.5 (15/2).
  // 内部起始 Z = 7.5 - 9.5 = -2.0 (甚至更深，取 -4.0)
  // 外部目标 Z = 11.5 - 9.5 = 2.0
  const START_Z = -4.0;
  const END_Z = 2.0;

  useFrame((state, delta) => {
    if (slideRef.current) {
      if (cargoStatus === 'SLIDING_OUT') {
        slideRef.current.position.z = THREE.MathUtils.lerp(slideRef.current.position.z, END_Z, 0.03);
      } else if (cargoStatus === 'HIDDEN') {
        slideRef.current.position.z = START_Z;
      }
    }
  });

  return (
    <group position={[0, height/2, 0]}>
      <LayeredBuilding floors={floors} color="#555" args={[15, height, 15]} />
      
      {/* 楼顶停机坪 */}
      <group position={[0, height/2 + 0.05, 0]}>
        <Ring args={[2.5, 3, 32]} rotation={[-Math.PI/2, 0, 0]}>
          <meshStandardMaterial color="#00ff00" emissive="#00ff00" />
        </Ring>
      </group>

      {/* 侧面接药窗口平台 */}
      <group position={[0, -height/2 + 1.2, 9.5]}>
        <Box args={[6, 0.2, 12]} receiveShadow>
          <meshStandardMaterial color="#333" />
        </Box>
        
        {/* 滑动出来的药箱 */}
        {cargoStatus !== 'PICKED_UP' && (
          <group ref={slideRef} position={[0, 0.35, START_Z]}>
             <MedBox position={[0, 0, 0]} />
          </group>
        )}

        <pointLight color="#00ff00" intensity={0.5} position={[0, 1, 0]} />
      </group>
    </group>
  );
}

export function Balcony({ cargoStatus }: { cargoStatus: 'WAITING' | 'DROPPED' | 'SLIDING_IN' }) {
  const floors = 20;
  const balconyFloor = 11; 
  const height = floors * FLOOR_HEIGHT;
  const balconyY = (balconyFloor * FLOOR_HEIGHT) - height/2;
  const slideRef = useRef<THREE.Group>(null);

  // 坐标核算：
  // 阳台父容器在 Z=15.1. 建筑边缘在 Z=10 (20/2).
  // 阳台表面 Z = 0
  // 内部目标 Z = 10 - 15.1 = -5.1 (取 -7.0 确保进屋)
  const START_Z = 0;
  const END_Z = -7.0;

  useFrame((state, delta) => {
    if (slideRef.current) {
      if (cargoStatus === 'SLIDING_IN') {
        slideRef.current.position.z = THREE.MathUtils.lerp(slideRef.current.position.z, END_Z, 0.02);
      } else if (cargoStatus === 'DROPPED') {
        // 保持在原处，等待滑入
      } else {
        slideRef.current.position.z = START_Z;
      }
    }
  });

  return (
    <group position={[135, height/2, 135]}>
      <LayeredBuilding floors={floors} color="#444" args={[20, height, 20]} />
      
      <group position={[0, balconyY, 15.1]}>
        <Box args={[10, 0.2, 10]} receiveShadow>
          <meshStandardMaterial color="#222" />
        </Box>
        
        {/* 交付后的药箱 */}
        {(cargoStatus === 'DROPPED' || cargoStatus === 'SLIDING_IN') && (
          <group ref={slideRef} position={[0, 0.35, START_Z]}>
             <MedBox position={[0, 0, 0]} />
          </group>
        )}

        <group position={[0, 0.11, 0]}>
          <Ring args={[2.0, 2.4, 32]} rotation={[-Math.PI/2, 0, 0]}>
            <meshStandardMaterial color="#ff0055" emissive="#ff0055" emissiveIntensity={2} />
          </Ring>
        </group>
        <pointLight position={[0, 2, 0]} color="#ff0055" intensity={2} />
      </group>
    </group>
  );
}
