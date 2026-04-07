import { useEffect, useRef } from "react";

export default function WavingFlagBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set canvas size
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    let animationId: number;
    let time = 0;

    const animate = () => {
      time += 0.003; // Very slow animation

      // Create gradient background with turquoise tones
      const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      
      // Turquoise color palette
      const color1 = "#00d9ff"; // Bright cyan
      const color2 = "#00a8cc"; // Medium turquoise
      const color3 = "#0088aa"; // Dark turquoise
      
      gradient.addColorStop(0, color1);
      gradient.addColorStop(0.5, color2);
      gradient.addColorStop(1, color3);

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw wavy flag effect
      const waveHeight = canvas.height * 0.15;
      const waveFrequency = 0.008;
      const waveCount = 3;

      ctx.strokeStyle = "rgba(0, 217, 255, 0.15)";
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      // Draw multiple wave layers for depth
      for (let layer = 0; layer < waveCount; layer++) {
        ctx.beginPath();
        
        const layerOffset = layer * (canvas.height / waveCount);
        const layerAmplitude = waveHeight * (1 - layer * 0.3);
        const layerPhase = time * (1 - layer * 0.2);

        for (let x = 0; x <= canvas.width; x += 10) {
          const y = layerOffset + 
                    Math.sin((x * waveFrequency) + layerPhase) * layerAmplitude +
                    Math.sin((x * waveFrequency * 0.5) + layerPhase * 0.7) * (layerAmplitude * 0.5);
          
          if (x === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }

        ctx.stroke();
      }

      // Add subtle horizontal wave ripples
      ctx.strokeStyle = "rgba(0, 217, 255, 0.08)";
      ctx.lineWidth = 1;

      for (let y = 0; y < canvas.height; y += 40) {
        ctx.beginPath();
        
        for (let x = 0; x <= canvas.width; x += 15) {
          const offsetY = y + 
                          Math.sin((x * 0.01) + time * 0.5) * 8 +
                          Math.cos((y * 0.005) + time * 0.3) * 6;
          
          if (x === 0) {
            ctx.moveTo(x, offsetY);
          } else {
            ctx.lineTo(x, offsetY);
          }
        }

        ctx.stroke();
      }

      // Add flowing gradient overlay for wave effect
      const flowGradient = ctx.createLinearGradient(
        0, 
        Math.sin(time) * canvas.height * 0.2, 
        canvas.width, 
        canvas.height + Math.cos(time) * canvas.height * 0.2
      );

      flowGradient.addColorStop(0, "rgba(0, 217, 255, 0.05)");
      flowGradient.addColorStop(0.5, "rgba(0, 168, 204, 0.02)");
      flowGradient.addColorStop(1, "rgba(0, 136, 170, 0.05)");

      ctx.fillStyle = flowGradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      animationId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resizeCanvas);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 0 }}
    />
  );
}
