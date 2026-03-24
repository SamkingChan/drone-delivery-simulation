import React, { Suspense, useState, useMemo, useEffect, useRef } from 'react';
import { useQuery, useAction } from 'wasp/client/operations';
import { getAllOrders, getSystemConfig, createOrder, updateOrderStatus, updateSystemConfig } from 'wasp/client/operations';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sky, Environment, ContactShadows } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import { ShieldAlert, Terminal, Cpu, Truck, Camera, CloudRain, Wind, Plus, Activity } from 'lucide-react';
import './Main.css';

import { City } from './components/City';
import { Drone } from './components/Drone';
import { Pharmacy, Balcony } from './components/Pharmacy';
import { Rain } from './components/Rain';

type MissionPhase = 
  | 'IDLE' | 'PHARMACY_SLIDE_OUT' | 'UP_FROM_ROOF' | 'MOVE_TO_WINDOW' | 'DESCEND_TO_WINDOW' 
  | 'DROP_ROPE_LOAD' | 'LOAD_WAIT' | 'RAISING_ROPE_LOAD' | 'CLIMB_TO_CRUISE' 
  | 'TRANSIT_TO_ZONE' | 'GOTO_BACK_SIDE' | 'DESCEND_TO_LEVEL' | 'ENTER_BALCONY'
  | 'DROP_ROPE_DEL' | 'DELIVER_WAIT' | 'RAISING_ROPE_DEL' | 'BALCONY_SLIDE_IN'
  | 'EXIT_BALCONY' | 'CLIMB_TO_RETURN' | 'RETURN_FLIGHT' | 'LAND_ON_ROOF';

function FlightEngine({ phase, setPhase, isFollowMode, setCargoState, activeOrder, updateTelemetry }: any) {
  const dronePos = useRef(new THREE.Vector3(0, 10.7, 0));
  const ropeLevel = useRef(0);
  const waitTimer = useRef(0);
  const totalDist = useRef(0);
  const lastPos = useRef(new THREE.Vector3(0, 10.7, 0));

  const POS_ROOF = new THREE.Vector3(0, 10.7, 0);
  const POS_WINDOW = new THREE.Vector3(0, 10.2, 11.5); 
  
  const targetPos = useMemo(() => {
    if (!activeOrder) return new THREE.Vector3(135, 47.5, 150.1);
    return new THREE.Vector3(activeOrder.targetX, activeOrder.targetY + 9.0, activeOrder.targetZ + 10.1);
  }, [activeOrder]);

  const approachPos = useMemo(() => {
    return targetPos.clone().add(new THREE.Vector3(0, 0, 15));
  }, [targetPos]);

  const ALT_SAFE = 30;
  const ALT_CRUISE = 80;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1); 

    switch (phase) {
      case 'PHARMACY_SLIDE_OUT':
        waitTimer.current += dt;
        if (waitTimer.current >= 2) { waitTimer.current = 0; setPhase('UP_FROM_ROOF'); }
        break;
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
        ropeLevel.current = Math.min(0.972, ropeLevel.current + dt * 0.6);
        if (ropeLevel.current >= 0.972) setPhase('LOAD_WAIT');
        break;
      case 'LOAD_WAIT':
        waitTimer.current += dt;
        if (waitTimer.current >= 2) { waitTimer.current = 0; setCargoState('PICKED_UP'); setPhase('RAISING_ROPE_LOAD'); }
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
        const transitPos = new THREE.Vector3(targetPos.x, ALT_CRUISE, targetPos.z - 50);
        dronePos.current.lerp(transitPos, dt * 0.8);
        if (dronePos.current.distanceTo(transitPos) < 2) setPhase('GOTO_BACK_SIDE');
        break;
      case 'GOTO_BACK_SIDE':
        const backPos = new THREE.Vector3(approachPos.x, ALT_CRUISE, approachPos.z);
        dronePos.current.lerp(backPos, dt * 1.5);
        if (dronePos.current.distanceTo(backPos) < 1) setPhase('DESCEND_TO_LEVEL');
        break;
      case 'DESCEND_TO_LEVEL':
        dronePos.current.lerp(approachPos, dt * 3);
        if (dronePos.current.distanceTo(approachPos) < 0.2) setPhase('ENTER_BALCONY');
        break;
      case 'ENTER_BALCONY':
        dronePos.current.lerp(targetPos, dt * 2);
        if (dronePos.current.distanceTo(targetPos) < 0.1) setPhase('DROP_ROPE_DEL');
        break;
      case 'DROP_ROPE_DEL':
        ropeLevel.current = Math.min(0.93, ropeLevel.current + dt * 0.6);
        if (ropeLevel.current >= 0.93) setPhase('DELIVER_WAIT');
        break;
      case 'DELIVER_WAIT':
        waitTimer.current += dt;
        if (waitTimer.current >= 2) { waitTimer.current = 0; setCargoState('DROPPED'); setPhase('RAISING_ROPE_DEL'); }
        break;
      case 'RAISING_ROPE_DEL':
        ropeLevel.current = Math.max(0, ropeLevel.current - dt * 0.6);
        if (ropeLevel.current <= 0) setPhase('BALCONY_SLIDE_IN');
        break;
      case 'BALCONY_SLIDE_IN':
        setCargoState('SLIDING_IN');
        waitTimer.current += dt;
        if (waitTimer.current >= 3) { waitTimer.current = 0; setPhase('EXIT_BALCONY'); }
        break;
      case 'EXIT_BALCONY':
        dronePos.current.lerp(approachPos, dt * 2);
        if (dronePos.current.distanceTo(approachPos) < 0.1) setPhase('CLIMB_TO_RETURN');
        break;
      case 'CLIMB_TO_RETURN':
        dronePos.current.y += dt * 15;
        if (dronePos.current.y >= ALT_CRUISE) setPhase('RETURN_FLIGHT');
        break;
      case 'RETURN_FLIGHT':
        const tr = new THREE.Vector3(POS_ROOF.x, ALT_CRUISE, POS_ROOF.z);
        dronePos.current.lerp(tr, dt * 1.2);
        if (dronePos.current.distanceTo(tr) < 1) setPhase('LAND_ON_ROOF');
        break;
      case 'LAND_ON_ROOF':
        dronePos.current.lerp(POS_ROOF, dt * 3);
        if (dronePos.current.distanceTo(POS_ROOF) < 0.1) {
          setPhase('IDLE');
          setCargoState('HIDDEN');
        }
        break;
    }

    totalDist.current += dronePos.current.distanceTo(lastPos.current);
    lastPos.current.copy(dronePos.current);
    
    // 调用更新回调
    updateTelemetry(dronePos.current.y, totalDist.current);

    const droneObject = state.scene.getObjectByName("REAL_DRONE");
    if (droneObject) {
      droneObject.position.copy(dronePos.current);
      droneObject.userData.updateRope?.(ropeLevel.current);
      if (!phase.includes('WAIT') && !phase.includes('ROPE')) {
         const lookAtDir = (phase === 'RETURN_FLIGHT') ? POS_ROOF : (phase.includes('TRANSIT') ? targetPos : approachPos);
         droneObject.lookAt(new THREE.Vector3(lookAtDir.x, dronePos.current.y, lookAtDir.z));
      } else {
         droneObject.rotation.set(0, droneObject.rotation.y, 0);
      }
    }

    if (isFollowMode && phase !== 'IDLE') {
      const camOffset = new THREE.Vector3(45, 45, 45);
      state.camera.position.lerp(dronePos.current.clone().add(camOffset), dt * 3);
      state.camera.lookAt(dronePos.current);
    }
  });

  return null;
}

export default function App() {
  const { data: orders, refetch: refetchOrders } = useQuery(getAllOrders);
  const { data: config } = useQuery(getSystemConfig);
  const createOrderAction = useAction(createOrder);
  const updateConfigAction = useAction(updateSystemConfig);
  const updateStatusAction = useAction(updateOrderStatus);

  const [phase, setPhase] = useState<MissionPhase>('IDLE');
  const [isFollowMode, setIsFollowMode] = useState(true);
  const [cargoState, setCargoState] = useState<'HIDDEN' | 'SLIDING_OUT' | 'PICKED_UP' | 'DROPPED' | 'SLIDING_IN'>('HIDDEN');
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);

  const [teleAlt, setTeleAlt] = useState(0);
  const [teleDist, setTeleDist] = useState(0);

  const activeOrder = useMemo(() => orders?.find(o => o.id === activeOrderId), [orders, activeOrderId]);

  useEffect(() => {
    const interval = setInterval(refetchOrders, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleCreateOrder = async () => {
    console.log('Attempting to create order...');
    try {
      // 随机分配一个目标
      const buildingCount = 60; 
      const bIndex = Math.floor(Math.random() * buildingCount);
      const floor = 2 + Math.floor(Math.random() * 15);
      const streetWidth = 15;
      const blockSize = 30;
      const i = (bIndex % 8) - 2;
      const j = Math.floor(bIndex / 8) - 2;
      const targetX = i * (blockSize + streetWidth);
      const targetZ = j * (blockSize + streetWidth);

      const result = await createOrderAction({
        patientAddress: `District ${bIndex + 1}, Floor ${floor}F`,
        medicineName: "Emergency Supply",
        targetBuildingIndex: bIndex,
        targetFloor: floor,
        targetX: targetX,
        targetY: floor * 3.5,
        targetZ: targetZ,
      });
      console.log('Order created successfully:', result);
      refetchOrders();
    } catch (error) {
      console.error('FAILED TO CREATE ORDER:', error);
      alert('Order creation failed! Please check console.');
    }
  };

  const handleStartMission = (orderId: string) => {
    if (phase !== 'IDLE') return;
    setActiveOrderId(orderId);
    setCargoState('SLIDING_OUT');
    setPhase('PHARMACY_SLIDE_OUT');
    updateStatusAction({ id: orderId, status: 'PROCESSING' });
  };

  return (
    <div className="w-screen h-screen bg-slate-50 relative overflow-hidden font-sans text-slate-900">
      <div className="absolute inset-0 z-0">
        <Canvas shadows camera={{ position: [150, 150, 150], fov: 25 }}>
          <Sky sunPosition={[100, config?.dayNightCycle || 20, 100]} turbidity={config?.weatherType === 'STORM' ? 5 : 0.1} />
          <ambientLight intensity={config?.weatherType === 'STORM' ? 0.3 : 0.7} />
          <directionalLight position={[50, 100, 50]} intensity={1} castShadow />
          <Environment preset="city" />
          
          <Suspense fallback={null}>
            <City />
            <Pharmacy cargoStatus={cargoState === 'PICKED_UP' ? 'PICKED_UP' : (cargoState === 'SLIDING_OUT' ? 'SLIDING_OUT' : 'HIDDEN')} />
            {activeOrder && (
              <Balcony 
                cargoStatus={cargoState === 'DROPPED' ? 'DROPPED' : (cargoState === 'SLIDING_IN' ? 'SLIDING_IN' : 'WAITING')}
                position={{ x: activeOrder.targetX, y: activeOrder.targetY, z: activeOrder.targetZ }}
                floors={20}
                balconyFloor={activeOrder.targetFloor}
              />
            )}
            <Drone position={new THREE.Vector3(0, 10.7, 0)} hasCargo={cargoState === 'PICKED_UP'} />
            <FlightEngine 
              phase={phase} 
              setPhase={setPhase} 
              isFollowMode={isFollowMode} 
              setCargoState={setCargoState} 
              activeOrder={activeOrder}
              updateTelemetry={(alt: number, dist: number) => {
                setTeleAlt(alt);
                setTeleDist(dist);
              }}
            />
            {config?.weatherType !== 'CLEAR' && <Rain />}
          </Suspense>
          <ContactShadows position={[0, 0.01, 0]} opacity={0.4} scale={300} blur={2} far={10} />
          <OrbitControls makeDefault maxPolarAngle={Math.PI / 2.1} />
        </Canvas>
      </div>

      <div className="absolute inset-0 z-10 pointer-events-none p-8 flex flex-col justify-between">
        <div className="w-80 bg-white/95 backdrop-blur-md border-l-4 border-blue-600 p-6 shadow-2xl pointer-events-auto overflow-y-auto max-h-[70vh]">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-black flex items-center gap-2"><Activity className="text-blue-600" size={20}/> ORDERS</h2>
            <button onClick={handleCreateOrder} className="p-2 bg-blue-50 text-blue-600 rounded-full hover:bg-blue-100 transition-colors"><Plus size={16}/></button>
          </div>
          <div className="space-y-4">
            {orders?.map(order => (
              <div key={order.id} className={`p-4 border rounded-sm transition-all ${order.status === 'PENDING' ? 'border-orange-200 bg-orange-50/30' : 'border-slate-100 opacity-60'}`}>
                <div className="flex justify-between text-[10px] font-bold mb-1">
                  <span className="text-slate-400">#{order.id.slice(0,8)}</span>
                  <span className={order.status === 'PENDING' ? 'text-orange-600' : 'text-blue-600'}>{order.status}</span>
                </div>
                <div className="text-xs font-black mb-2">{order.patientAddress}</div>
                {order.status === 'PENDING' && phase === 'IDLE' && (
                  <button 
                    onClick={() => handleStartMission(order.id)}
                    className="w-full py-2 bg-blue-600 text-white text-[10px] font-black hover:bg-blue-700 transition-all uppercase tracking-widest"
                  >
                    Accept Mission
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-between items-end pointer-events-auto">
          <div className="bg-slate-900 text-white p-6 w-[400px] shadow-2xl border-b-4 border-blue-500">
            <h3 className="text-[10px] font-black mb-4 tracking-[0.3em] flex items-center gap-2 opacity-60">
              <Terminal size={12}/> REAL-TIME_TELEMETRY
            </h3>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <span className="text-[9px] text-slate-500 block mb-1 uppercase">Altitude</span>
                <span className="text-2xl font-black tabular-nums">{teleAlt.toFixed(1)}</span><span className="text-[10px] ml-1 opacity-40">m</span>
              </div>
              <div>
                <span className="text-[9px] text-slate-500 block mb-1 uppercase">Distance</span>
                <span className="text-2xl font-black tabular-nums">{teleDist.toFixed(1)}</span><span className="text-[10px] ml-1 opacity-40">m</span>
              </div>
            </div>
            <div className="mt-6 h-1 bg-slate-800 w-full rounded-full overflow-hidden">
               <div className="h-full bg-blue-500 animate-pulse" style={{ width: `${Math.min(100, (teleDist/300)*100)}%` }}></div>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <button 
              onClick={() => updateConfigAction({ weatherType: config?.weatherType === 'RAIN' ? 'CLEAR' : 'RAIN' })}
              className={`p-4 border-2 font-black text-[10px] flex items-center gap-3 transition-all ${config?.weatherType === 'RAIN' ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white/90 text-slate-600 border-white'}`}
            >
              <CloudRain size={16}/> {config?.weatherType === 'RAIN' ? 'RAIN_ACTIVE' : 'SIMULATE_RAIN'}
            </button>
            <button 
              onClick={() => updateConfigAction({ weatherType: config?.weatherType === 'STORM' ? 'CLEAR' : 'STORM' })}
              className={`p-4 border-2 font-black text-[10px] flex items-center gap-3 transition-all ${config?.weatherType === 'STORM' ? 'bg-orange-600 border-orange-600 text-white' : 'bg-white/90 text-slate-600 border-white'}`}
            >
              <Wind size={16}/> {config?.weatherType === 'STORM' ? 'STORM_ACTIVE' : 'SIMULATE_STORM'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
