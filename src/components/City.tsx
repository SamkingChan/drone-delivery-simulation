import React, { useMemo } from 'react';
import { Box } from '@react-three/drei';
import { Tree } from './Tree';

function Building({ position, args, color, index }: { position: [number, number, number], args: [number, number, number], color: string, index: number }) {
  const floorHeight = 3.5;
  const numFloors = Math.floor(args[1] / floorHeight);

  const floors = useMemo(() => {
    const floorItems: React.ReactElement[] = [];
    for (let i = 0; i < numFloors; i++) {
      floorItems.push(
        <group key={i} position={[0, (i * floorHeight) - args[1]/2 + floorHeight/2, 0]}>
          <Box args={[args[0], floorHeight - 0.2, args[2]]}>
            <meshStandardMaterial color={color} roughness={0.7} />
          </Box>
          <Box args={[args[0] + 0.1, 0.1, args[2] + 0.1]} position={[0, floorHeight/2 - 0.1, 0]}>
            <meshStandardMaterial color="#222" />
          </Box>
          <group position={[0, 0, args[2]/2 + 0.02]}>
             <Box args={[args[0] * 0.8, floorHeight * 0.5, 0.01]}>
                <meshStandardMaterial color="#111" roughness={0.1} metalness={0.8} />
             </Box>
          </group>
        </group>
      );
    }
    return floorItems;
  }, [numFloors, args, color]);

  return (
    <group position={position} name={`BUILDING_${index}`}>
      {floors}
      <Box args={[args[0], 0.5, args[2]]} position={[0, (numFloors * floorHeight) - args[1]/2 + 0.25, 0]}>
        <meshStandardMaterial color="#333" />
      </Box>
    </group>
  );
}

export function City() {
  const blockSize = 30;
  const streetWidth = 15; 
  const gridCount = 8;    

  const elements = useMemo(() => {
    const items: React.ReactElement[] = [];
    const colors = ["#7f8c8d", "#95a5a6", "#bdc3c7", "#707b7c"];
    let bIndex = 0;

    for (let i = -2; i < gridCount - 2; i++) {
      for (let j = -2; j < gridCount - 2; j++) {
        const blockX = i * (blockSize + streetWidth);
        const blockZ = j * (blockSize + streetWidth);

        items.push(
          <group key={`street-${i}-${j}`}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[blockX + (blockSize+streetWidth)/2, 0.01, blockZ]} receiveShadow>
              <planeGeometry args={[streetWidth, blockSize + streetWidth]} />
              <meshStandardMaterial color="#1a1a1a" />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[blockX, 0.01, blockZ + (blockSize+streetWidth)/2]} receiveShadow>
              <planeGeometry args={[blockSize + streetWidth, streetWidth]} />
              <meshStandardMaterial color="#1a1a1a" />
            </mesh>
          </group>
        );

        items.push(
          <mesh key={`sidewalk-${i}-${j}`} rotation={[-Math.PI / 2, 0, 0]} position={[blockX, 0.02, blockZ]} receiveShadow>
            <planeGeometry args={[blockSize, blockSize]} />
            <meshStandardMaterial color="#333" />
          </mesh>
        );

        for (let t = 0; t < 2; t++) {
          const angle = (t / 2) * Math.PI * 2;
          const r = blockSize/2 - 2;
          items.push(<Tree key={`tree-${i}-${j}-${t}`} position={[blockX + Math.cos(angle)*r, 0, blockZ + Math.sin(angle)*r]} />);
        }

        const isStartBlock = (i === 0 && j === 0);
        const isEndBlock = (i === 3 && j === 3); 

        if (!isStartBlock && !isEndBlock) {
          const floors = 4 + Math.floor(Math.random() * 12);
          const height = floors * 3.5;
          items.push(
            <Building 
              key={`build-${i}-${j}`} 
              index={bIndex++}
              position={[blockX, height/2, blockZ]} 
              args={[18, height, 18]} 
              color={colors[Math.floor(Math.random() * colors.length)]} 
            />
          );
        }
      }
    }
    return items;
  }, []);

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[100, -0.1, 100]}>
        <planeGeometry args={[2000, 2000]} />
        <meshStandardMaterial color="#111" />
      </mesh>
      {elements}
    </group>
  );
}
