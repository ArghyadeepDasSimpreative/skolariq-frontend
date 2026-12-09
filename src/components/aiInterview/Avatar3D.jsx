import React, { Suspense, useRef, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Center, useGLTF } from "@react-three/drei";

const MODEL_URL = "/interview_model/source/interview.glb";

const AvatarScene = ({ isSpeaking, isWaiting }) => {
  const groupRef = useRef(null);
  const { scene } = useGLTF(MODEL_URL);
  const mouthMeshRef = useRef(null);
  const jawBoneRef = useRef(null);

  const baseRotationY = -Math.PI / 2;

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const speakPulse = Math.abs(Math.sin(t * 10));
    const waitPulse = Math.abs(Math.sin(t * 3));
    if (groupRef.current) {
      groupRef.current.rotation.y = baseRotationY + Math.sin(t * 0.25) * 0.05;
      groupRef.current.position.y = Math.sin(t * 0.9) * 0.02;
    }

    if (mouthMeshRef.current) {
      const scaleY = isSpeaking ? 1 + speakPulse * 0.35 : isWaiting ? 1 + waitPulse * 0.15 : 1;
      mouthMeshRef.current.scale.y = scaleY;
    }
    if (jawBoneRef.current) {
      const rotX = isSpeaking ? -0.12 - speakPulse * 0.2 : isWaiting ? -0.05 : 0;
      jawBoneRef.current.rotation.x = rotX;
    }
  });

  useEffect(() => {
    if (!scene) return;
    const meshNames = [];
    const boneNames = [];
    scene.traverse((child) => {
      if (child.isMesh) {
        meshNames.push(child.name);
        if (child.name.toLowerCase().includes("mouth")) {
          mouthMeshRef.current = child;
        }
      }
      if (child.isBone) {
        boneNames.push(child.name);
        if (child.name.toLowerCase().includes("jaw")) {
          jawBoneRef.current = child;
        }
      }
    });

    if (!mouthMeshRef.current && !jawBoneRef.current) {
      console.warn("No mouth/jaw found in model. Meshes:", meshNames, "Bones:", boneNames);
    }
  }, [scene]);

  return (
    <group ref={groupRef} position={[0, -0.8, 0]} scale={[1.1, 1.1, 1.1]}>
      <Center>
        <primitive object={scene} />
      </Center>
    </group>
  );
};

const Avatar3D = ({ isSpeaking, isWaiting }) => {
  return (
    <div className="ai-avatar-canvas">
      <Canvas camera={{ position: [0, 0.6, 2.2], fov: 40 }}>
        <ambientLight intensity={0.8} />
        <directionalLight position={[2, 3, 2]} intensity={0.9} />
        <pointLight position={[-2, 1, 2]} intensity={0.5} />
        <Suspense fallback={null}>
          <AvatarScene isSpeaking={isSpeaking} isWaiting={isWaiting} />
        </Suspense>
      </Canvas>
    </div>
  );
};

export default Avatar3D;
