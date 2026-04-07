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
      time += 0.005; // Slow animation for flag effect

      // Dark background - almost black
      ctx.fillStyle = "#0a0e14";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Add subtle dark gradient
      const bgGradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
      bgGradient.addColorStop(0, "#0a0e14");
      bgGradient.addColorStop(0.5, "#0d1117");
      bgGradient.addColorStop(1, "#0a0e14");
      ctx.fillStyle = bgGradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw waving flag effect - waves travel left to right
      const waveAmplitude = canvas.height * 0.08;
      const waveFrequency = 0.008;
      const waveSpeed = time; // Waves move left to right

      // Main wave layer - very subtle on home screen
      ctx.strokeStyle = "rgba(0, 217, 255, 0.08)";
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      ctx.beginPath();
      for (let x = 0; x <= canvas.width; x += 5) {
        const y =
          canvas.height * 0.35 +
          Math.sin((x * waveFrequency) - waveSpeed) * waveAmplitude +
          Math.sin((x * waveFrequency * 0.5) - waveSpeed * 0.7) *
            (waveAmplitude * 0.6);

        if (x === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();

      // Secondary wave layer - offset for depth
      ctx.strokeStyle = "rgba(0, 217, 255, 0.05)";
      ctx.lineWidth = 2;

      ctx.beginPath();
      for (let x = 0; x <= canvas.width; x += 5) {
        const y =
          canvas.height * 0.5 +
          Math.sin((x * waveFrequency) - waveSpeed * 0.8) *
            (waveAmplitude * 0.7) +
          Math.sin((x * waveFrequency * 0.5) - waveSpeed * 0.5) *
            (waveAmplitude * 0.4);

        if (x === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();

      // Tertiary wave layer - bottom
      ctx.strokeStyle = "rgba(0, 217, 255, 0.03)";
      ctx.lineWidth = 1.5;

      ctx.beginPath();
      for (let x = 0; x <= canvas.width; x += 5) {
        const y =
          canvas.height * 0.65 +
          Math.sin((x * waveFrequency) - waveSpeed * 0.6) *
            (waveAmplitude * 0.5) +
          Math.sin((x * waveFrequency * 0.5) - waveSpeed * 0.3) *
            (waveAmplitude * 0.3);

        if (x === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();

      // Fill area under waves with subtle gradient
      const fillGradient = ctx.createLinearGradient(
        0,
        canvas.height * 0.35,
        0,
        canvas.height
      );
      fillGradient.addColorStop(0, "rgba(0, 217, 255, 0.02)");
      fillGradient.addColorStop(0.5, "rgba(0, 168, 204, 0.01)");
      fillGradient.addColorStop(1, "rgba(0, 136, 170, 0)");

      ctx.fillStyle = fillGradient;
      ctx.beginPath();
      ctx.moveTo(0, canvas.height * 0.35);

      for (let x = 0; x <= canvas.width; x += 5) {
        const y =
          canvas.height * 0.35 +
          Math.sin((x * waveFrequency) - waveSpeed) * waveAmplitude +
          Math.sin((x * waveFrequency * 0.5) - waveSpeed * 0.7) *
            (waveAmplitude * 0.6);

        ctx.lineTo(x, y);
      }

      ctx.lineTo(canvas.width, canvas.height);
      ctx.lineTo(0, canvas.height);
      ctx.closePath();
      ctx.fill();

      // Add subtle horizontal shimmer lines
      ctx.strokeStyle = "rgba(0, 217, 255, 0.02)";
      ctx.lineWidth = 1;
      ctx.setLineDash([20, 10]);

      for (let i = 0; i < 5; i++) {
        const y = (canvas.height / 5) * i + Math.sin(time + i) * 10;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      ctx.setLineDash([]);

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
