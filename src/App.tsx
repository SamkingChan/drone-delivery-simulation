import React, { Suspense, useState, useMemo, useEffect, useRef } from 'react';
import { useQuery, useAction } from 'wasp/client/operations';
import { getPendingOrders, createOrder } from 'wasp/client/operations';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sky, Environment } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import { ShieldAlert, Terminal, Cpu, Truck, Camera } from 'lucide-react';
import './Main.css';

import { City } from './components/City';
import { Drone } from './components/Drone';
import { Pharmacy, Balcony } from './components/Pharmacy';
import { Rain } from './components/Rain';

type MissionPhase = 
  | 'IDLE' | 'UP_FROM_ROOF' | 'MOVE_TO_WINDOW' | 'DESCEND_TO_WINDOW' 
  | 'DROP_ROPE_LOAD' | 'LOAD_WAIT' | 'RAISING_ROPE_LOAD' | 'CLIMB_TO_CRUISE' 
  | 'TRANSIT_TO_ZONE' | 'GOTO_BACK_SIDE' | 'DESCEND_TO_LEVEL' | 'ENTER_BALCONY'
  | 'DROP_ROPE_DEL' | 'DELIVER_WAIT' | 'RAISING_ROPE_DEL' | 'EXIT_BALCONY'
  | 'CLIMB_TO_RETURN' | 'RETURN_FLIGHT' | 'LAND_ON_ROOF';

function FlightEngine({ phase, setPhase, isFollowMode }: any) {
  const dronePos = useRef(new THREE.Vector3(0, 10.7, 0));
  const ropeLevel = useRef(0);
  const waitTimer = useRef(0);

  const POS_ROOF = new THREE.Vector3(0, 10.7, 0);
  const POS_WINDOW = new THREE.Vector3(0, 10.2, 8.5); 
  const POS_BALCONY_ENTRY = new THREE.Vector3(135, 50.7, 160); 
  const POS_BALCONY_FINAL = new THREE.Vector3(135, 50.7, 145.1); 
  const ALT_SAFE = 25;
  const ALT_CRUISE = 75;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1); 

    switch (phase) {
      case 'UP_FROM_ROOF':
        dronePos.current.y += dt * 12;
        if (dronePos.current.y >= ALT_SAFE) setPhase('MOVE_TO_WINDOW');
        break;
      case 'MOVE_TO_WINDOW':
        const tw = new THREE.Vector3(POS_WINDOW.x, ALT_SAFE, POS_WINDOW.z);
        dronePos.current.lerp(tw, dt * 3);
        if (dronePos.current.distanceTo(tw) < 0.1) setPhase('DESCEND_TO_WINDOW');
        break;
      case 'DESCEND_TO_WINDOW':
        dronePos.current.y -= dt * 8;
        if (dronePos.current.y <= POS_WINDOW.y) { dronePos.current.y = POS_WINDOW.y; setPhase('DROP_ROPE_LOAD'); }
        break;
      case 'DROP_ROPE_LOAD':
        ropeLevel.current = Math.min(1, ropeLevel.current + dt * 0.6);
        if (ropeLevel.current >= 1) setPhase('LOAD_WAIT');
        break;
      case 'LOAD_WAIT':
        waitTimer.current += dt;
        if (waitTimer.current >= 2) { waitTimer.current = 0; setPhase('RAISING_ROPE_LOAD'); }
        break;
      case 'RAISING_ROPE_LOAD':
        ropeLevel.current = Math.max(0, ropeLevel.current - dt * 0.6);
        if (ropeLevel.current <= 0) setPhase('CLIMB_TO_CRUISE');
        break;
      case 'CLIMB_TO_CRUISE':
        dronePos.current.y += dt * 15;
        if (dronePos.current.y >= ALT_CRUISE) setPhase('TRANSIT_TO_ZONE');
        break;
      case 'TRANSIT_TO_ZONE':
        const tz = new THREE.Vector3(135, ALT_CRUISE, 100); 
        dronePos.current.lerp(tz, dt * 0.8);
        if (dronePos.current.distanceTo(tz) < 1) setPhase('GOTO_BACK_SIDE');
        break;
      case 'GOTO_BACK_SIDE':
        const tb = new THREE.Vector3(135, ALT_CRUISE, 160); 
        dronePos.current.lerp(tb, dt * 1);
        if (dronePos.current.distanceTo(tb) < 1) setPhase('DESCEND_TO_LEVEL');
        break;
      case 'DESCEND_TO_LEVEL':
        dronePos.current.lerp(POS_BALCONY_ENTRY, dt * 2); 
        if (dronePos.current.distanceTo(POS_BALCONY_ENTRY) < 0.2) setPhase('ENTER_BALCONY');
        break;
      case 'ENTER_BALCONY':
        dronePos.current.lerp(POS_BALCONY_FINAL, dt * 1.5); 
        if (dronePos.current.distanceTo(POS_BALCONY_FINAL) < 0.1) setPhase('DROP_ROPE_DEL');
        break;
      case 'DROP_ROPE_DEL':
        ropeLevel.current = Math.min(1, ropeLevel.current + dt * 0.6);
        if (ropeLevel.current >= 1) setPhase('DELIVER_WAIT');
        break;
      case 'DELIVER_WAIT':
        waitTimer.current += dt;
        if (waitTimer.current >= 2) { waitTimer.current = 0; setPhase('RAISING_ROPE_DEL'); }
        break;
      case 'RAISING_ROPE_DEL':
        ropeLevel.current = Math.max(0, ropeLevel.current - dt * 0.6);
        if (ropeLevel.current <= 0) setPhase('EXIT_BALCONY');
        break;
      case 'EXIT_BALCONY':
        dronePos.current.lerp(POS_BALCONY_ENTRY, dt * 1.5); 
        if (dronePos.current.distanceTo(POS_BALCONY_ENTRY) < 0.1) setPhase('CLIMB_TO_RETURN');
        break;
      case 'CLIMB_TO_RETURN':
        dronePos.current.y += dt * 15;
        if (dronePos.current.y >= ALT_CRUISE) setPhase('RETURN_FLIGHT');
        break;
      case 'RETURN_FLIGHT':
        const tr = new THREE.Vector3(POS_ROOF.x, ALT_CRUISE, POS_ROOF.z);
        dronePos.current.lerp(tr, dt * 1);
        if (dronePos.current.distanceTo(tr) < 1) setPhase('LAND_ON_ROOF');
        break;
      case 'LAND_ON_ROOF':
        dronePos.current.lerp(POS_ROOF, dt * 2);
        if (dronePos.current.distanceTo(POS_ROOF) < 0.1) setPhase('IDLE');
        break;
    }

    const droneObject = state.scene.getObjectByName("REAL_DRONE");
    if (droneObject) {
      droneObject.position.copy(dronePos.current);
      droneObject.userData.updateRope?.(ropeLevel.current);
      
      if (!phase.includes('WAIT') && !phase.includes('ROPE')) {
         if (phase === 'TRANSIT_TO_ZONE') droneObject.lookAt(new THREE.Vector3(135, dronePos.current.y, 100));
         if (phase === 'RETURN_FLIGHT') droneObject.lookAt(new THREE.Vector3(0, dronePos.current.y, 0));
      }
    }

    if (isFollowMode && phase !== 'IDLE') {
      const camOffset = new THREE.Vector3(40, 40, 40);
      const targetCamPos = dronePos.current.clone().add(camOffset);
      state.camera.position.lerp(targetCamPos, dt * 3);
      state.camera.lookAt(dronePos.current);
    }
  });

  return null;
}

export default function App() {
  const { data: orders } = useQuery(getPendingOrders);
  const createOrderAction = useAction(createOrder);
  const [phase, setPhase] = useState<MissionPhase>('IDLE');
  const [isFollowMode, setIsFollowMode] = useState(true);

  const handleStart = (e: React.MouseEvent) => {
    e.preventDefault();
    if (phase !== 'IDLE') return;
    createOrderAction({ patientAddress: "SKY_BLOCK_135", medicineName: "CYBER_MED_STABLE" });
    setPhase('UP_FROM_ROOF');
  };

  return (
    <div className="w-screen h-screen bg-slate-50 relative overflow-hidden font-sans">
      <div className="absolute inset-0 z-0">
        <Canvas shadows camera={{ position: [100, 100, 100], fov: 30 }}>
          <Sky sunPosition={[100, 20, 100]} turbidity={0.1} />
          <ambientLight intensity={0.7} />
          <directionalLight position={[50, 100, 50]} intensity={1} castShadow />
          <Environment preset="city" />
          
          <Suspense fallback={null}>
            <City />
            <Pharmacy />
            <Balcony />
            <Drone position={new THREE.Vector3(0, 10.7, 0)} />
            <FlightEngine phase={phase} setPhase={setPhase} isFollowMode={isFollowMode} />
          </Suspense>

          <OrbitControls makeDefault maxPolarAngle={Math.PI / 2.1} />
        </Canvas>
      </div>

      <div className="absolute inset-0 z-10 pointer-events-none p-10 flex flex-col justify-between text-slate-900 text-sm">
        <header className="flex justify-between items-start pointer-events-auto">
          <div className="bg-white/95 border-t-4 border-blue-600 p-6 shadow-2xl w-[450px]">
            <h1 className="text-xl font-black flex items-center gap-3 text-slate-900">
              <Truck className="text-blue-600" /> RaaS_INDUSTRIAL_STABLE
            </h1>
            <p className="text-[10px] text-slate-500 font-mono mt-2 border-b pb-2 uppercase tracking-widest">
              PROTOCOL: <span className="text-blue-600 font-bold">{phase}</span>
            </p>
            <button 
              onClick={() => setIsFollowMode(!isFollowMode)}
              className={`mt-3 text-[9px] px-3 py-1 border transition-all ${isFollowMode ? 'bg-blue-600 text-white' : 'bg-white text-slate-600'}`}
            >
              AUTO_FOLLOW: {isFollowMode ? 'ENABLED' : 'DISABLED'}
            </button>
          </div>

          <button 
            onClick={handleStart}
            disabled={phase !== 'IDLE'}
            className={`px-10 py-4 font-black shadow-xl transition-all cursor-pointer ${
              phase !== 'IDLE' ? 'bg-slate-100 text-slate-400' : 'bg-blue-600 text-white hover:bg-blue-700 hover:scale-105'
            }`}
          >
            {phase === 'IDLE' ? 'INITIATE_INDUSTRIAL_FLOW' : 'MISSION_ACTIVE'}
          </button>
        </header>

        <div className="flex justify-between items-end pointer-events-auto">
           <div className="bg-white/95 p-5 border-b-4 border-slate-900 w-[350px] shadow-lg flex justify-between items-center">
              <div className="text-[10px] font-bold text-slate-400">MISSION_PROGRESS</div>
              <div className="text-[10px] font-black text-blue-600 animate-pulse uppercase">{phase}</div>
           </div>
        </div>
      </div>
    </div>
  );
}
