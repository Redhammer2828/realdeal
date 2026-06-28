import React, { useState, useEffect, useRef } from "react";

const Pupil = ({ 
  size = 14, 
  maxDistance = 6,
  pupilColor = "#0f172a", // slate-900
  forceLookX,
  forceLookY
}) => {
  const [mouseX, setMouseX] = useState(0);
  const [mouseY, setMouseY] = useState(0);
  const pupilRef = useRef(null);

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMouseX(e.clientX);
      setMouseY(e.clientY);
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  const calculatePupilPosition = () => {
    if (!pupilRef.current) return { x: 0, y: 0 };
    if (forceLookX !== undefined && forceLookY !== undefined) {
      return { x: forceLookX, y: forceLookY };
    }
    const pupil = pupilRef.current.getBoundingClientRect();
    const pupilCenterX = pupil.left + pupil.width / 2;
    const pupilCenterY = pupil.top + pupil.height / 2;
    const deltaX = mouseX - pupilCenterX;
    const deltaY = mouseY - pupilCenterY;
    const distance = Math.min(Math.sqrt(deltaX ** 2 + deltaY ** 2), maxDistance);
    const angle = Math.atan2(deltaY, deltaX);
    const x = Math.cos(angle) * distance;
    const y = Math.sin(angle) * distance;
    return { x, y };
  };

  const pupilPosition = calculatePupilPosition();

  return (
    <div
      ref={pupilRef}
      className="rounded-full absolute"
      style={{
        width: `${size}px`,
        height: `${size}px`,
        backgroundColor: pupilColor,
        transform: `translate(${pupilPosition.x}px, ${pupilPosition.y}px)`,
        transition: 'transform 0.1s ease-out',
      }}
    >
      {/* Light reflection */}
      <div className="w-1.5 h-1.5 bg-white rounded-full absolute top-1 left-1 opacity-80" />
    </div>
  );
};

const EyeBall = ({ 
  size = 48, 
  pupilSize = 20, 
  maxDistance = 10,
  eyeColor = "white",
  pupilColor = "#0f172a",
  isBlinking = false,
  forceLookX,
  forceLookY
}) => {
  return (
    <div
      className="rounded-full flex items-center justify-center transition-all duration-150 shadow-inner relative"
      style={{
        width: `${size}px`,
        height: isBlinking ? '4px' : `${size}px`,
        backgroundColor: eyeColor,
        overflow: 'hidden',
        border: '2px solid rgba(255,255,255,0.5)',
      }}
    >
      {!isBlinking && (
        <Pupil 
          size={pupilSize} 
          maxDistance={maxDistance} 
          pupilColor={pupilColor}
          forceLookX={forceLookX}
          forceLookY={forceLookY}
        />
      )}
    </div>
  );
};

export function AnimatedOctopus({
  // login mode props
  isTyping = false,
  passwordLength = 0,
  showPassword = false,
  // register mode props
  mode = 'login',       // 'login' | 'register'
  focusedField = 'idle', // 'idle' | 'name' | 'email' | 'password' | 'confirm'
  formProgress = 0,     // 0-4
}) {
  const [mouseX, setMouseX] = useState(0);
  const [mouseY, setMouseY] = useState(0);
  const [isBlinking, setIsBlinking] = useState(false);
  const [isPeeking, setIsPeeking] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const octopusRef = useRef(null);

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMouseX(e.clientX);
      setMouseY(e.clientY);
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // Random Blinking
  useEffect(() => {
    const getRandomBlinkInterval = () => Math.random() * 4000 + 3000;
    const scheduleBlink = () => {
      const timeout = setTimeout(() => {
        setIsBlinking(true);
        setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink();
        }, 150);
      }, getRandomBlinkInterval());
      return timeout;
    };
    const timeout = scheduleBlink();
    return () => clearTimeout(timeout);
  }, []);

  // Register: celebrate when all 4 fields done
  useEffect(() => {
    if (mode === 'register') {
      if (formProgress >= 4) {
        setCelebrating(true);
      } else {
        setCelebrating(false);
      }
    }
  }, [mode, formProgress]);

  // Sneaky Peeking when typing hidden password
  useEffect(() => {
    if (passwordLength > 0 && showPassword) {
      const schedulePeek = () => {
        const peekInterval = setTimeout(() => {
          setIsPeeking(true);
          setTimeout(() => {
            setIsPeeking(false);
          }, 1000);
        }, Math.random() * 3000 + 2000);
        return peekInterval;
      };
      const firstPeek = schedulePeek();
      return () => clearTimeout(firstPeek);
    } else {
      setIsPeeking(false);
    }
  }, [passwordLength, showPassword]);

  // Calculate body skew based on mouse
  const calculateBodySkew = () => {
    if (!octopusRef.current) return { skewX: 0, faceX: 0, faceY: 0 };
    const rect = octopusRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 3;
    const deltaX = mouseX - centerX;
    const deltaY = mouseY - centerY;

    const faceX = Math.max(-20, Math.min(20, deltaX / 25));
    const faceY = Math.max(-15, Math.min(15, deltaY / 30));
    const skewX = Math.max(-8, Math.min(8, -deltaX / 100));

    return { faceX, faceY, skewX };
  };

  const { faceX, faceY, skewX } = calculateBodySkew();

  const isCoveringEyes = mode === 'login' && passwordLength > 0 && !showPassword;

  const isDone = mode === 'register' && celebrating;

  // Always smiling in register mode; bigger smile when done
  const registerMouthStyle = isDone
    ? { width: '52px', height: '22px', borderRadius: '0 0 26px 26px', marginTop: '4px' }
    : { width: '40px', height: '16px', borderRadius: '0 0 20px 20px', marginTop: '2px' };

  // Calculate arms raising progressively in register mode
  const armRaiseProgress = mode === 'register' ? Math.min(formProgress, 4) : 0;

  // Left arm
  const leftArmTransform = isCoveringEyes
    ? 'translateY(-180px) translateX(50px) rotate(35deg)'
    : (showPassword && isPeeking)
      ? 'translateY(-140px) translateX(30px) rotate(20deg)'
    : mode === 'register'
      ? `translateY(${10 - (armRaiseProgress * 30)}px) translateX(-20px) rotate(${-15 - (armRaiseProgress * 15)}deg)`
    : mode === 'onboarding'
      ? 'translateY(15px) translateX(-5px) rotate(-40deg) scaleY(1.1)'
    : 'translateY(10px) translateX(-20px) rotate(-15deg)';

  // Right arm
  const rightArmTransform = isCoveringEyes
    ? 'translateY(-180px) translateX(-50px) rotate(-35deg)'
    : mode === 'register'
      ? `translateY(${10 - (armRaiseProgress * 30)}px) translateX(20px) rotate(${15 + (armRaiseProgress * 15)}deg)`
    : mode === 'onboarding'
      ? 'translateY(15px) translateX(5px) rotate(40deg) scaleY(1.1)'
    : 'translateY(10px) translateX(20px) rotate(15deg)';

  return (
    <div className="relative w-full h-[400px] flex items-end justify-center perspective-[1000px]">
      {mode === 'onboarding' && (
        <style>{`
          @keyframes typeLeft {
            0% { transform: translateY(15px) translateX(-5px) rotate(-40deg) scaleY(1.1); }
            100% { transform: translateY(35px) translateX(5px) rotate(-35deg) scaleY(1.0); }
          }
          @keyframes typeRight {
            0% { transform: translateY(15px) translateX(5px) rotate(40deg) scaleY(1.1); }
            100% { transform: translateY(35px) translateX(-5px) rotate(35deg) scaleY(1.0); }
          }
          @keyframes gentleWave {
            0% { transform: translateX(0) translateZ(0) scaleY(1); }
            50% { transform: translateX(-25%) translateZ(0) scaleY(0.9); }
            100% { transform: translateX(-50%) translateZ(0) scaleY(1); }
          }
        `}</style>
      )}
      <div 
        ref={octopusRef}
        className="relative flex items-end justify-center transition-all duration-700 ease-in-out z-10"
        style={{
          width: '260px',
          height: '280px',
          transform: isCoveringEyes 
            ? `skewX(${skewX * 0.5}deg) scaleY(0.95)` 
            : isTyping 
              ? `skewX(${skewX}deg) scaleY(1.02)` 
              : `skewX(${skewX}deg)`,
          transformOrigin: 'bottom center',
          transition: 'transform 0.7s ease-in-out',
        }}
      >
        {/* Shadow */}
        <div className="absolute -bottom-8 w-[240px] h-[30px] bg-black/20 rounded-[100%] blur-[10px]" />

        {/* Energy Ball for Register Progress */}
        {mode === 'register' && armRaiseProgress > 0 && !isDone && (
          <div 
            className="absolute left-1/2 -translate-x-1/2 z-40 transition-all duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)] rounded-full animate-[pulse_2s_cubic-bezier(0.4,0,0.6,1)_infinite]"
            style={{
              top: `${-10 - (armRaiseProgress * 25)}px`,
              width: `${20 + (armRaiseProgress * 20)}px`,
              height: `${20 + (armRaiseProgress * 20)}px`,
              background: 'radial-gradient(circle, #ffffff 10%, #bae6fd 40%, #0ea5e9 100%)',
              boxShadow: `0 0 ${20 + armRaiseProgress * 15}px ${10 + armRaiseProgress * 5}px rgba(14,165,233,${0.3 + armRaiseProgress * 0.15})`,
              filter: 'brightness(1.3)',
            }}
          />
        )}

        {/* Back Tentacles */}
        <div className="absolute -left-10 bottom-0 w-20 h-48 bg-primary/80 rounded-full transition-transform duration-700 origin-bottom" style={{ transform: isCoveringEyes ? 'rotate(-15deg)' : 'rotate(-25deg)' }} />
        <div className="absolute -right-10 bottom-0 w-20 h-48 bg-primary/80 rounded-full transition-transform duration-700 origin-bottom" style={{ transform: isCoveringEyes ? 'rotate(15deg)' : 'rotate(25deg)' }} />

        {/* Main Head Body */}
        <div className="absolute inset-0 bg-gradient-to-t from-primary via-[#29ABE2] to-[#4DD0E1] rounded-[130px_130px_60px_60px] shadow-[inset_0_-20px_40px_rgba(0,0,0,0.2)]" />
        
        {/* Face Container */}
        <div 
          className="absolute inset-0 flex flex-col items-center pt-24 transition-all duration-500"
          style={{
            transform: `translate(${faceX}px, ${faceY}px)`
          }}
        >
          {/* Eyes */}
          <div className="flex gap-8 relative z-10">
            <EyeBall
              size={56} pupilSize={24} isBlinking={isBlinking}
              forceLookX={isCoveringEyes ? 0 : showPassword ? (isPeeking ? 5 : -5) : undefined}
              forceLookY={isCoveringEyes ? 10 : showPassword ? (isPeeking ? 6 : -5) : undefined}
            />
            <EyeBall
              size={56} pupilSize={24} isBlinking={isBlinking}
              forceLookX={isCoveringEyes ? 0 : showPassword ? (isPeeking ? 5 : -5) : undefined}
              forceLookY={isCoveringEyes ? 10 : showPassword ? (isPeeking ? 6 : -5) : undefined}
            />
          </div>

          {/* Mouth */}
          <div className="mt-8 relative flex justify-center w-full">
            <div
              className="bg-[#0f172a] transition-all duration-300"
              style={mode === 'register' ? registerMouthStyle : {
                width: isCoveringEyes ? '16px' : isTyping ? '24px' : '40px',
                height: isCoveringEyes ? '16px' : isTyping ? '24px' : '8px',
                borderRadius: isTyping ? '50%' : '10px',
                transform: isCoveringEyes ? 'scale(0.8)' : 'scale(1)'
              }}
            />
            {/* Blushes */}
            <div className="absolute -left-6 top-1 w-6 h-3 bg-pink-400/40 blur-[2px] rounded-full" />
            <div className="absolute -right-6 top-1 w-6 h-3 bg-pink-400/40 blur-[2px] rounded-full" />
          </div>
        </div>

        {/* Front Tentacles (The Hands) */}
        <div
          className="absolute -left-4 bottom-0 w-[90px] h-[160px] bg-gradient-to-t from-primary/90 to-[#29ABE2] rounded-[45px] origin-bottom transition-all duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)] shadow-[5px_5px_15px_rgba(0,0,0,0.2)]"
          style={{ 
            transform: leftArmTransform, 
            zIndex: 50,
            animation: (mode === 'onboarding' && isTyping) ? 'typeLeft 0.25s ease-in-out infinite alternate' : 'none'
          }}
        />
        <div
          className="absolute -right-4 bottom-0 w-[90px] h-[160px] bg-gradient-to-t from-primary/90 to-[#29ABE2] rounded-[45px] origin-bottom transition-all duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)] shadow-[-5px_5px_15px_rgba(0,0,0,0.2)]"
          style={{ 
            transform: rightArmTransform, 
            zIndex: 50,
            animation: (mode === 'onboarding' && isTyping) ? 'typeRight 0.25s ease-in-out infinite alternate-reverse' : 'none'
          }}
        />
      </div>
      
      {/* Decorative Bubbles */}
      <div className="absolute top-10 left-10 w-4 h-4 rounded-full border-2 border-white/40 animate-[bounce_3s_infinite]" />
      <div className="absolute top-20 right-20 w-6 h-6 rounded-full border-2 border-white/30 animate-[bounce_4s_infinite_0.5s]" />
      <div className="absolute top-32 left-24 w-3 h-3 rounded-full border-2 border-white/50 animate-[bounce_2s_infinite_1s]" />

      {/* Register: celebrate particles */}
      {isDone && [..."✨🎉⚡"].map((e, i) => (
        <div key={i} className="absolute text-3xl animate-bounce pointer-events-none"
             style={{ top: 20, left: `${30 + i * 20}%`, animationDelay: `${i * 0.2}s` }}>{e}</div>
      ))}

      {/* Onboarding: Boat and Laptop */}
      {mode === 'onboarding' && (
        <>
          {/* Laptop */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-40 transition-transform duration-500" style={{ transform: isTyping ? 'perspective(500px) rotateX(10deg) translateY(5px)' : 'perspective(500px) rotateX(15deg)' }}>
            <div className="w-[180px] h-[110px] bg-slate-900 rounded-t-xl border-[6px] border-slate-700 border-b-0 relative overflow-hidden shadow-2xl flex flex-col justify-end">
              {/* Screen Content - Matrix code effect */}
              {isTyping && (
                <div className="absolute inset-0 bg-slate-950 p-3 overflow-hidden flex flex-col justify-end gap-2 pb-4">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="h-1.5 rounded-full mx-1 bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)] animate-pulse"
                      style={{ 
                        width: `${40 + (i * 37) % 50}%`, 
                        opacity: 0.6 + (i % 2) * 0.4, 
                        animationDelay: `${i * 0.15}s` 
                      }} />
                  ))}
                </div>
              )}
              {/* Brand Logo on screen back */}
              {!isTyping && (
                <div className="absolute inset-0 flex items-center justify-center opacity-20">
                  <div className="w-10 h-10 rounded-full border-4 border-slate-600" />
                </div>
              )}
            </div>
            {/* Keyboard base */}
            <div className="w-[220px] h-[14px] bg-slate-300 rounded-b-xl -ml-5 shadow-[0_15px_30px_rgba(0,0,0,0.6)] relative flex justify-center items-start border-t border-slate-400">
              <div className="w-[50px] h-[4px] bg-slate-400 rounded-b-md mt-[2px]" />
            </div>
          </div>
          
          {/* Removed Wooden Boat and Ocean Waves */}
        </>
      )}
    </div>
  );
}
