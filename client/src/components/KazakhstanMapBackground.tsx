import { useEffect, useRef } from "react";

export default function KazakhstanMapBackground() {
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

    // Simplified Kazakhstan map outline (normalized coordinates 0-1)
    const kazakhstanOutline = [
      // Western border
      [0.1, 0.3], [0.12, 0.25], [0.15, 0.2], [0.18, 0.18],
      // Northern border
      [0.25, 0.15], [0.35, 0.12], [0.45, 0.1], [0.55, 0.12], [0.65, 0.15], [0.75, 0.18],
      // Eastern border
      [0.85, 0.22], [0.88, 0.3], [0.87, 0.4], [0.85, 0.5],
      // Southern border
      [0.8, 0.6], [0.7, 0.65], [0.6, 0.68], [0.5, 0.7], [0.4, 0.68], [0.3, 0.65], [0.2, 0.6],
      // Back to start
      [0.15, 0.5], [0.12, 0.4], [0.1, 0.3],
    ];

    // Major cities (normalized coordinates)
    const cities = [
      { name: "Almaty", x: 0.75, y: 0.65, size: 4 },
      { name: "Astana", x: 0.5, y: 0.25, size: 4 },
      { name: "Karaganda", x: 0.55, y: 0.4, size: 3 },
      { name: "Shymkent", x: 0.6, y: 0.7, size: 3 },
      { name: "Aktobe", x: 0.3, y: 0.5, size: 3 },
      { name: "Atyrau", x: 0.15, y: 0.45, size: 3 },
      { name: "Pavlodar", x: 0.65, y: 0.3, size: 3 },
    ];

    const animate = () => {
      time += 0.01;

      // Clear canvas with pure black background
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw map outline with strong pulsing effect — BRIGHT CYAN
      const mapOpacity = 0.6 + Math.sin(time * 0.8) * 0.4;
      ctx.strokeStyle = `rgba(0, 255, 255, ${mapOpacity})`;
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();

      kazakhstanOutline.forEach((point, i) => {
        const x = point[0] * canvas.width;
        const y = point[1] * canvas.height;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.stroke();

      // Draw filled map area with glow effect
      const fillOpacity = 0.1 + Math.sin(time * 0.5) * 0.08;
      ctx.fillStyle = `rgba(0, 255, 255, ${fillOpacity})`;
      ctx.fill();

      // Draw outer glow around map
      ctx.strokeStyle = `rgba(0, 255, 255, ${0.2 + Math.sin(time * 0.6) * 0.15})`;
      ctx.lineWidth = 1;
      ctx.stroke();

      // Draw cities with strong twinkling effect
      cities.forEach((city, i) => {
        const x = city.x * canvas.width;
        const y = city.y * canvas.height;

        // Twinkle effect per city — strong
        const cityTime = time + i * 0.5;
        const cityOpacity = 0.7 + Math.sin(cityTime * 2) * 0.3;
        const citySize = city.size + Math.sin(cityTime * 2.5) * 1;

        // City glow — large and bright
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, citySize * 5);
        gradient.addColorStop(0, `rgba(0, 255, 255, ${cityOpacity * 0.9})`);
        gradient.addColorStop(0.4, `rgba(0, 255, 255, ${cityOpacity * 0.4})`);
        gradient.addColorStop(1, `rgba(0, 255, 255, 0)`);

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, citySize * 5, 0, Math.PI * 2);
        ctx.fill();

        // City dot — bright
        ctx.fillStyle = `rgba(0, 255, 255, ${0.95 + Math.sin(cityTime * 3) * 0.05})`;
        ctx.beginPath();
        ctx.arc(x, y, citySize, 0, Math.PI * 2);
        ctx.fill();
      });

      // Draw connecting lines between major cities (visible)
      ctx.strokeStyle = `rgba(0, 255, 255, ${0.2 + Math.sin(time * 0.5) * 0.15})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 4]);

      // Almaty - Shymkent
      ctx.beginPath();
      ctx.moveTo(cities[0].x * canvas.width, cities[0].y * canvas.height);
      ctx.lineTo(cities[3].x * canvas.width, cities[3].y * canvas.height);
      ctx.stroke();

      // Astana - Karaganda
      ctx.beginPath();
      ctx.moveTo(cities[1].x * canvas.width, cities[1].y * canvas.height);
      ctx.lineTo(cities[2].x * canvas.width, cities[2].y * canvas.height);
      ctx.stroke();

      // Astana - Almaty (diagonal)
      ctx.beginPath();
      ctx.moveTo(cities[1].x * canvas.width, cities[1].y * canvas.height);
      ctx.lineTo(cities[0].x * canvas.width, cities[0].y * canvas.height);
      ctx.stroke();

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
