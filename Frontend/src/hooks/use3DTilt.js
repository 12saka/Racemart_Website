import { useState, useEffect } from "react";

export default function use3DTilt(active = true) {
  const [tiltStyle, setTiltStyle] = useState({});
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mediaQuery.matches);
    
    const handler = (e) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  const handleMouseMove = (event) => {
    if (!active || prefersReducedMotion) return;

    const element = event.currentTarget;
    const rect = element.getBoundingClientRect();
    
    // Mouse position relative to the element
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    
    // Center point coordinates
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    // Max rotation angles (degrees)
    const maxRotateX = 8;
    const maxRotateY = 8;
    
    // Calculate percentage coordinates from center (-1 to 1)
    const percentX = (x - centerX) / centerX;
    const percentY = (y - centerY) / centerY;
    
    // Calculate rotation angles (invert Y to match visual direction)
    const rotateX = -percentY * maxRotateX;
    const rotateY = percentX * maxRotateY;

    setTiltStyle({
      transform: `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`,
      transition: "transform 0.1s cubic-bezier(0.25, 1, 0.5, 1)",
    });
  };

  const handleMouseLeave = () => {
    setTiltStyle({
      transform: "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)",
      transition: "transform 0.5s cubic-bezier(0.25, 1, 0.5, 1)",
    });
  };

  return {
    tiltStyle,
    handleMouseMove,
    handleMouseLeave,
  };
}
