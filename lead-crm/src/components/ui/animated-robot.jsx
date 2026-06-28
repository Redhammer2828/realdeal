import React, { useState, useEffect, useRef } from "react";

const Pupil = ({ size = 10, maxDistance = 5, forceLookX, forceLookY }) => {
  const [mouseX, setMouseX] = useState(0);
  const [mouseY, setMouseY] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    const h = (e) => { setMouseX(e.clientX); setMouseY(e.clientY); };
    window.addEventListener("mousemove", h);
    return () => window.removeEventListener("mousemove", h);
  }, []);

  const pos = () => {
    if (!ref.current) return { x: 0, y: 0 };
    if (forceLookX !== undefined && forceLookY !== undefined) return { x: forceLookX, y: forceLookY };
    const r = ref.current.getBoundingClientRect();
    const dx = mouseX - (r.left + r.width / 2);
    const dy = mouseY - (r.top + r.height / 2);
    const dist = Math.min(Math.sqrt(dx ** 2 + dy ** 2), maxDistance);
    const angle = Math.atan2(dy, dx);
    return { x: Math.cos(angle) * dist, y: Math.sin(angle) * dist };
  };

  const { x, y } = pos();

  return (
    <div
      ref={ref}
      className="rounded-full absolute bg-slate-900"
      style={{
        width: size, height: size,
        transform: `translate(${x}px, ${y}px)`,
        transition: "transform 0.08s ease-out",
      }}
    >
      <div className="w-1.5 h-1.5 bg-white rounded-full absolute top-0.5 left-0.5 opacity-90" />
    </div>
  );
};

const RobotEye = ({ size = 38, pupilSize = 16, isBlinking, forceLookX, forceLookY, glowColor = "#818cf8" }) => (
  <div
    className="rounded-xl flex items-center justify-center relative overflow-hidden"
    style={{
      width: size,
      height: isBlinking ? 4 : size,
      background: "white",
      border: "2.5px solid rgba(255,255,255,0.6)",
      boxShadow: `0 0 12px ${glowColor}80`,
      transition: "height 0.1s",
    }}
  >
    {!isBlinking && (
      <Pupil size={pupilSize} maxDistance={7} forceLookX={forceLookX} forceLookY={forceLookY} />
    )}
  </div>
);

// Field states: "idle" | "name" | "email" | "password" | "confirm" | "done"
export function AnimatedRobot({ focusedField = "idle", formProgress = 0 }) {
  const [isBlinking, setIsBlinking] = useState(false);
  const [antennaWiggle, setAntennaWiggle] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const [mouseX, setMouseX] = useState(0);
  const [mouseY, setMouseY] = useState(0);
  const bodyRef = useRef(null);

  useEffect(() => {
    const h = (e) => { setMouseX(e.clientX); setMouseY(e.clientY); };
    window.addEventListener("mousemove", h);
    return () => window.removeEventListener("mousemove", h);
  }, []);

  // Blink loop
  useEffect(() => {
    const schedule = () => {
      const t = setTimeout(() => {
        setIsBlinking(true);
        setTimeout(() => { setIsBlinking(false); schedule(); }, 140);
      }, Math.random() * 4000 + 2500);
      return t;
    };
    const t = schedule();
    return () => clearTimeout(t);
  }, []);

  // Antenna wiggle when focused on any field
  useEffect(() => {
    if (focusedField !== "idle") {
      const t = setInterval(() => {
        setAntennaWiggle(true);
        setTimeout(() => setAntennaWiggle(false), 400);
      }, 1800);
      return () => clearInterval(t);
    }
  }, [focusedField]);

  // Celebrate when done
  useEffect(() => {
    if (formProgress >= 4) {
      setCelebrating(true);
      const t = setInterval(() => {
        setIsBlinking(true);
        setTimeout(() => setIsBlinking(false), 120);
      }, 600);
      return () => { clearInterval(t); setCelebrating(false); };
    } else {
      setCelebrating(false);
    }
  }, [formProgress]);

  // Body lean from mouse
  const getLean = () => {
    if (!bodyRef.current) return { faceX: 0, faceY: 0 };
    const r = bodyRef.current.getBoundingClientRect();
    const dx = mouseX - (r.left + r.width / 2);
    const dy = mouseY - (r.top + r.height / 2);
    return {
      faceX: Math.max(-12, Math.min(12, dx / 30)),
      faceY: Math.max(-10, Math.min(10, dy / 40)),
    };
  };

  const { faceX, faceY } = getLean();

  // Eye direction per field
  const eyeDir = {
    idle:     { x: undefined, y: undefined },
    name:     { x: -3, y: -3 },
    email:    { x: 3, y: -2 },
    password: { x: 0, y: 5 },
    confirm:  { x: 0, y: 5 },
    done:     { x: 0, y: -4 },
  }[focusedField] || { x: undefined, y: undefined };

  // Mouth shape per field
  const mouthStyle = {
    idle:     { width: 28, height: 6, borderRadius: 10 },
    name:     { width: 22, height: 18, borderRadius: "50%" },   // O shape (greeting)
    email:    { width: 32, height: 6, borderRadius: 10 },        // wide smile
    password: { width: 14, height: 14, borderRadius: "50%" },   // worried O
    confirm:  { width: 14, height: 14, borderRadius: "50%" },
    done:     { width: 36, height: 18, borderRadius: "50% 50% 10px 10px" }, // big smile
  }[focusedField] || { width: 28, height: 6, borderRadius: 10 };

  // Arm positions
  const leftArm = celebrating
    ? "translateY(-60px) translateX(20px) rotate(30deg)"
    : focusedField === "name"
      ? "translateY(-40px) translateX(10px) rotate(20deg)"
      : focusedField === "done"
        ? "translateY(-70px) translateX(30px) rotate(45deg)"
        : "translateY(0px) translateX(0px) rotate(-10deg)";

  const rightArm = celebrating
    ? "translateY(-60px) translateX(-20px) rotate(-30deg)"
    : focusedField === "done"
      ? "translateY(-70px) translateX(-30px) rotate(-45deg)"
      : "translateY(0px) translateX(0px) rotate(10deg)";

  // Chest display color per field
  const displayColors = {
    idle:     ["#6366f1", "#818cf8"],
    name:     ["#10b981", "#34d399"],
    email:    ["#3b82f6", "#60a5fa"],
    password: ["#f59e0b", "#fbbf24"],
    confirm:  ["#f59e0b", "#fbbf24"],
    done:     ["#10b981", "#6ee7b7"],
  };
  const [c1, c2] = displayColors[focusedField] || displayColors.idle;

  const bodyBounce = celebrating
    ? "translateY(-8px)"
    : focusedField !== "idle"
      ? "translateY(-3px)"
      : "translateY(0px)";

  return (
    <div className="relative w-full h-[380px] flex items-end justify-center">
      <div
        ref={bodyRef}
        className="relative z-10 transition-transform duration-500"
        style={{
          width: 220, height: 260,
          transform: bodyBounce,
          transitionTimingFunction: celebrating ? "cubic-bezier(0.34,1.56,0.64,1)" : "ease-out",
        }}
      >
        {/* Shadow */}
        <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-40 h-6 bg-black/20 blur-xl rounded-full" />

        {/* Antenna */}
        <div className="absolute left-1/2 -translate-x-1/2 -top-12 flex flex-col items-center"
          style={{ transition: "transform 0.3s", transform: antennaWiggle ? "rotate(12deg)" : "rotate(0deg)", transformOrigin: "bottom center" }}>
          <div className="w-10 h-10 rounded-full flex items-center justify-center shadow-lg"
            style={{ background: `linear-gradient(135deg, ${c1}, ${c2})`, boxShadow: `0 0 16px ${c1}80` }}>
            {/* Spinning ring inside ball */}
            <div className="w-5 h-5 rounded-full border-2 border-white/70"
              style={{ animation: focusedField !== "idle" ? "spin 1s linear infinite" : "none" }} />
          </div>
          <div className="w-2 h-8 rounded-full" style={{ background: `linear-gradient(to bottom, ${c1}, rgba(255,255,255,0.3))` }} />
        </div>

        {/* Robot head */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 rounded-2xl"
          style={{ width: 160, height: 130, background: "linear-gradient(160deg, #e0e7ff 0%, #c7d2fe 60%, #a5b4fc 100%)", boxShadow: "0 8px 32px rgba(99,102,241,0.3), inset 0 -8px 20px rgba(0,0,0,0.1)" }}>

          {/* Ear bolts */}
          <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-5 h-8 rounded-l-lg" style={{ background: "#a5b4fc" }} />
          <div className="absolute -right-3 top-1/2 -translate-y-1/2 w-5 h-8 rounded-r-lg" style={{ background: "#a5b4fc" }} />

          {/* Face container */}
          <div className="absolute inset-0 flex flex-col items-center pt-6 transition-all duration-400"
            style={{ transform: `translate(${faceX}px, ${faceY}px)` }}>
            {/* Eyes */}
            <div className="flex gap-6">
              <RobotEye size={38} pupilSize={15} isBlinking={isBlinking} forceLookX={eyeDir.x} forceLookY={eyeDir.y} glowColor={c1} />
              <RobotEye size={38} pupilSize={15} isBlinking={isBlinking} forceLookX={eyeDir.x} forceLookY={eyeDir.y} glowColor={c1} />
            </div>

            {/* Mouth */}
            <div className="mt-5 relative flex justify-center w-full">
              <div className="bg-slate-800 transition-all duration-300" style={mouthStyle} />
              {/* Blush */}
              <div className="absolute -left-4 top-1 w-5 h-2.5 bg-pink-400/40 blur-sm rounded-full" />
              <div className="absolute -right-4 top-1 w-5 h-2.5 bg-pink-400/40 blur-sm rounded-full" />
            </div>
          </div>
        </div>

        {/* Robot body */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 rounded-2xl"
          style={{ width: 160, height: 130, top: 120, background: "linear-gradient(160deg, #c7d2fe 0%, #a5b4fc 60%, #818cf8 100%)", boxShadow: "0 8px 24px rgba(99,102,241,0.25), inset 0 -8px 20px rgba(0,0,0,0.15)" }}>

          {/* Chest display */}
          <div className="absolute top-5 left-1/2 -translate-x-1/2 rounded-xl overflow-hidden"
            style={{ width: 80, height: 44, background: "#1e1b4b", border: "2px solid rgba(255,255,255,0.2)" }}>
            {/* Progress bar */}
            <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-white/10" />
            <div className="absolute bottom-0 left-0 h-1.5 transition-all duration-500 rounded-r"
              style={{ width: `${(formProgress / 4) * 100}%`, background: `linear-gradient(to right, ${c1}, ${c2})` }} />
            {/* Display text */}
            <div className="flex items-center justify-center h-full pb-2">
              <span className="text-[9px] font-black tracking-widest"
                style={{ color: c2 }}>
                {formProgress === 0 ? "READY" : formProgress >= 4 ? "GO! 🚀" : `${formProgress}/4`}
              </span>
            </div>
          </div>

          {/* Belly buttons */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-3">
            {[c1, c2, "#f472b6"].map((c, i) => (
              <div key={i} className="w-4 h-4 rounded-full border-2 border-white/30"
                style={{ background: i < formProgress ? c : "rgba(255,255,255,0.15)", transition: "background 0.3s" }} />
            ))}
          </div>
        </div>

        {/* Left arm */}
        <div className="absolute -left-10 transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
          style={{ top: 130, width: 36, height: 100, background: "linear-gradient(160deg, #c7d2fe, #818cf8)", borderRadius: 18, transformOrigin: "top center", transform: leftArm, boxShadow: "4px 4px 12px rgba(0,0,0,0.15)", zIndex: 20 }}>
          {/* Hand */}
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-10 h-10 rounded-full" style={{ background: "#a5b4fc", border: "2px solid rgba(255,255,255,0.3)" }} />
        </div>

        {/* Right arm */}
        <div className="absolute -right-10 transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
          style={{ top: 130, width: 36, height: 100, background: "linear-gradient(160deg, #c7d2fe, #818cf8)", borderRadius: 18, transformOrigin: "top center", transform: rightArm, boxShadow: "-4px 4px 12px rgba(0,0,0,0.15)", zIndex: 20 }}>
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-10 h-10 rounded-full" style={{ background: "#a5b4fc", border: "2px solid rgba(255,255,255,0.3)" }} />
        </div>

        {/* Legs */}
        <div className="absolute -bottom-10 left-8 w-10 h-14 rounded-b-2xl" style={{ background: "linear-gradient(to bottom, #818cf8, #6366f1)" }} />
        <div className="absolute -bottom-10 right-8 w-10 h-14 rounded-b-2xl" style={{ background: "linear-gradient(to bottom, #818cf8, #6366f1)" }} />
        {/* Feet */}
        <div className="absolute -bottom-14 left-6 w-14 h-6 rounded-full" style={{ background: "#4f46e5" }} />
        <div className="absolute -bottom-14 right-6 w-14 h-6 rounded-full" style={{ background: "#4f46e5" }} />
      </div>

      {/* Floating particles when celebrating */}
      {celebrating && [..."✨🎉⚡"].map((e, i) => (
        <div key={i} className="absolute text-2xl animate-bounce"
          style={{ left: `${20 + i * 30}%`, top: `${10 + (i % 2) * 15}%`, animationDelay: `${i * 0.2}s` }}>
          {e}
        </div>
      ))}

      {/* Decorative dots */}
      <div className="absolute top-8 left-8 w-3 h-3 rounded-full border-2 border-indigo-300/40 animate-bounce" style={{ animationDuration: "3s" }} />
      <div className="absolute top-20 right-12 w-5 h-5 rounded-full border-2 border-indigo-300/30 animate-bounce" style={{ animationDuration: "4s", animationDelay: "0.5s" }} />
      <div className="absolute top-36 left-16 w-2 h-2 rounded-full bg-indigo-300/40 animate-bounce" style={{ animationDuration: "2.5s", animationDelay: "1s" }} />
    </div>
  );
}
