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

export function Pharmacy() {
  const crossRef = useRef<THREE.Group>(null);
  const floors = 3;
  const height = floors * FLOOR_HEIGHT;

  useFrame(() => {
    if (crossRef.current) crossRef.current.rotation.y += 0.02;
  });

  return (
    <group position={[0, height/2, 0]}>
      <LayeredBuilding floors={floors} color="#555" args={[15, height, 15]} />
      
      {/* 楼顶停机坪 (Base Pad) */}
      <group position={[0, height/2 + 0.05, 0]}>
        <Ring args={[2.5, 3, 32]} rotation={[-Math.PI/2, 0, 0]}>
          <meshStandardMaterial color="#00ff00" emissive="#00ff00" />
        </Ring>
        <Box args={[0.2, 2, 0.01]} position={[-0.8, 0, 0]} rotation={[-Math.PI/2, 0, 0]}><meshStandardMaterial color="#00ff00" /></Box>
        <Box args={[0.2, 2, 0.01]} position={[0.8, 0, 0]} rotation={[-Math.PI/2, 0, 0]}><meshStandardMaterial color="#00ff00" /></Box>
        <Box args={[1.6, 0.2, 0.01]} position={[0, 0, 0]} rotation={[-Math.PI/2, 0, 0]}><meshStandardMaterial color="#00ff00" /></Box>
      </group>

      {/* 1F 药店特征 */}
      <group position={[0, -height/2 + 2.5, 7.6]} ref={crossRef}>
        <Box args={[1.5, 0.4, 0.2]}><meshStandardMaterial color="#00ff00" emissive="#00ff00" emissiveIntensity={2} /></Box>
        <Box args={[0.4, 1.5, 0.2]}><meshStandardMaterial color="#00ff00" emissive="#00ff00" emissiveIntensity={2} /></Box>
      </group>

      {/* 侧面接药窗口平台 (取药口) */}
      <group position={[0, -height/2 + 1.2, 10.5]}>
        <Box args={[6, 0.2, 6]}><meshStandardMaterial color="#333" /></Box>
        <Box args={[4, 0.05, 4]} position={[0, 0.11, 0]}>
           <meshStandardMaterial color="#00ff00" transparent opacity={0.2} />
        </Box>
        <pointLight color="#00ff00" intensity={1} />
      </group>
    </group>
  );
}

export function Balcony() {
  const floors = 20;
  const balconyFloor = 11; 
  const height = floors * FLOOR_HEIGHT;
  const balconyY = (balconyFloor * FLOOR_HEIGHT) - height/2;

  return (
    <group position={[135, height/2, 135]}>
      <LayeredBuilding floors={floors} color="#444" args={[20, height, 20]} />
      <group position={[0, balconyY, 12.1]}>
        <Box args={[10, 0.2, 6]}>
          <meshStandardMaterial color="#222" />
        </Box>
        <group position={[0, 0.11, 0]}>
          <Ring args={[1.8, 2.2, 32]} rotation={[-Math.PI/2, 0, 0]}>
            <meshStandardMaterial color="#ff0055" emissive="#ff0055" emissiveIntensity={2} />
          </Ring>
          <Box args={[0.2, 1.5, 0.01]} position={[-0.6, 0, 0]} rotation={[-Math.PI/2, 0, 0]}><meshStandardMaterial color="#ff0055" /></Box>
          <Box args={[0.2, 1.5, 0.01]} position={[0.6, 0, 0]} rotation={[-Math.PI/2, 0, 0]}><meshStandardMaterial color="#ff0055" /></Box>
          <Box args={[1.2, 0.2, 0.01]} position={[0, 0, 0]} rotation={[-Math.PI/2, 0, 0]}><meshStandardMaterial color="#ff0055" /></Box>
        </group>
        <pointLight position={[0, 1, 0]} color="#ff0055" intensity={2} />
      </group>
    </group>
  );
}
