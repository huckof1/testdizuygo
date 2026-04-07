import { useEffect, useRef } from "react";

interface BlobConfig {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  duration: number;
}

const THEME_COLORS = {
  intro: {
    blobs: [
      "rgba(0, 217, 255, 0.6)",    // Яркая бирюза
      "rgba(0, 184, 212, 0.5)",    // Средняя бирюза
      "rgba(0, 150, 184, 0.4)",    // Темная бирюза
      "rgba(0, 217, 255, 0.5)",    // Яркая бирюза
      "rgba(34, 211, 238, 0.4)",   // Светлая бирюза
      "rgba(6, 182, 212, 0.5)",    // Яркая голубая
    ],
    rays: ["rgba(0, 217, 255, 0.3)", "rgba(34, 211, 238, 0.25)", "rgba(6, 182, 212, 0.2)"],
  },
  filter: {
    blobs: [
      "rgba(0, 217, 255, 0.5)",
      "rgba(0, 184, 212, 0.45)",
      "rgba(34, 211, 238, 0.4)",
      "rgba(0, 217, 255, 0.45)",
      "rgba(6, 182, 212, 0.4)",
      "rgba(0, 150, 184, 0.35)",
    ],
    rays: ["rgba(0, 217, 255, 0.25)", "rgba(34, 211, 238, 0.2)", "rgba(6, 182, 212, 0.15)"],
  },
  results: {
    blobs: [
      "rgba(0, 184, 212, 0.55)",
      "rgba(0, 217, 255, 0.5)",
      "rgba(6, 182, 212, 0.45)",
      "rgba(34, 211, 238, 0.4)",
      "rgba(0, 217, 255, 0.45)",
      "rgba(0, 150, 184, 0.4)",
    ],
    rays: ["rgba(0, 217, 255, 0.3)", "rgba(6, 182, 212, 0.25)", "rgba(34, 211, 238, 0.2)"],
  },
};

export default function AnimatedBackground({ theme = "intro" }: { theme?: keyof typeof THEME_COLORS }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const blobsRef = useRef<BlobConfig[]>([]);
  const mouseRef = useRef({ x: 0, y: 0 });
  const raysRef = useRef<{ angle: number; speed: number }[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const colors = THEME_COLORS[theme];

    // Set canvas size
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // Initialize blobs
    if (blobsRef.current.length === 0) {
      blobsRef.current = colors.blobs.map((color, i) => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        size: 80 + Math.random() * 120,
        color,
        duration: 12 + Math.random() * 16,
      }));
    }

    // Initialize light rays
    if (raysRef.current.length === 0) {
      raysRef.current = [
        { angle: 0, speed: 0.3 },
        { angle: Math.PI * 0.66, speed: 0.25 },
        { angle: Math.PI * 1.33, speed: 0.35 },
      ];
    }

    // Mouse tracking
    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener("mousemove", handleMouseMove);

    let animationId: number;
    let time = 0;

    const animate = () => {
      // Clear canvas
      ctx.fillStyle = "#0a0e14";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw animated blobs
      blobsRef.current.forEach((blob, i) => {
        time += 0.001;
        
        // Smooth movement
        blob.x += blob.vx;
        blob.y += blob.vy;

        // Bounce off walls
        if (blob.x - blob.size < 0 || blob.x + blob.size > canvas.width) blob.vx *= -1;
        if (blob.y - blob.size < 0 || blob.y + blob.size > canvas.height) blob.vy *= -1;

        // Mouse attraction (gentle)
        const dx = mouseRef.current.x - blob.x;
        const dy = mouseRef.current.y - blob.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < 300) {
          blob.vx += (dx / distance) * 0.02;
          blob.vy += (dy / distance) * 0.02;
        }

        // Pulsing effect
        const pulse = Math.sin(time * 2 + i) * 0.2 + 0.8;
        const currentSize = blob.size * pulse;

        // Draw blob with gradient
        const gradient = ctx.createRadialGradient(blob.x, blob.y, 0, blob.x, blob.y, currentSize);
        gradient.addColorStop(0, blob.color.replace("0.6", "0.8").replace("0.5", "0.7").replace("0.4", "0.6"));
        gradient.addColorStop(0.7, blob.color);
        gradient.addColorStop(1, blob.color.replace("0.6", "0.1").replace("0.5", "0.05").replace("0.4", "0.02"));

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(blob.x, blob.y, currentSize, 0, Math.PI * 2);
        ctx.fill();
      });

      // Draw rotating light rays
      raysRef.current.forEach((ray, i) => {
        ray.angle += ray.speed * 0.01;

        const rayLength = Math.max(canvas.width, canvas.height) * 1.5;
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;

        const x1 = centerX + Math.cos(ray.angle) * rayLength;
        const y1 = centerY + Math.sin(ray.angle) * rayLength;
        const x2 = centerX - Math.cos(ray.angle) * rayLength;
        const y2 = centerY - Math.sin(ray.angle) * rayLength;

        const rayGradient = ctx.createLinearGradient(x1, y1, x2, y2);
        rayGradient.addColorStop(0, colors.rays[i].replace("0.3", "0").replace("0.25", "0").replace("0.2", "0"));
        rayGradient.addColorStop(0.5, colors.rays[i]);
        rayGradient.addColorStop(1, colors.rays[i].replace("0.3", "0").replace("0.25", "0").replace("0.2", "0"));

        ctx.strokeStyle = rayGradient;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      });

      animationId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: -1 }}
    />
  );
}
