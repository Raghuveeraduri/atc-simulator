'use client';

import React, { useEffect, useRef } from 'react';

export default function SpaceBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // Star parameters (depth/parallax layer simulation)
    const numStars = 100;
    const stars: Array<{ x: number; y: number; size: number; speed: number; opacity: number }> = [];
    for (let i = 0; i < numStars; i++) {
      const speed = Math.random() * 0.4 + 0.05;
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() * 1.2 + 0.4,
        speed,
        opacity: speed * 2.0, // faster stars appear brighter
      });
    }

    let gridOffset = 0;

    const draw = () => {
      // Clear with slight trailing alpha to create sub-pixel motion trails
      ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
      ctx.fillRect(0, 0, width, height);

      // 1. Draw subtle tactical hairline grid
      ctx.strokeStyle = 'rgba(58, 58, 63, 0.15)';
      ctx.lineWidth = 1;
      const gridSize = 120;
      
      ctx.beginPath();
      // Drift grid lines along with stars for deep parallax
      const offset = gridOffset % gridSize;
      for (let x = offset; x < width; x += gridSize) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      // Slow telemetry grid drift
      gridOffset -= 0.1;

      // 2. Draw stars
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < numStars; i++) {
        const star = stars[i];
        
        star.x -= star.speed;
        if (star.x < 0) {
          star.x = width;
          star.y = Math.random() * height;
        }

        ctx.globalAlpha = star.opacity;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1.0;

      // 3. Draw telemetry scanner scope rings in center
      const centerX = width / 2;
      const centerY = height / 2;
      ctx.strokeStyle = 'rgba(58, 58, 63, 0.08)';
      ctx.beginPath();
      ctx.arc(centerX, centerY, 200, 0, Math.PI * 2);
      ctx.arc(centerX, centerY, 400, 0, Math.PI * 2);
      ctx.stroke();

      // 4. Subtle radar scanline sweep
      const scanTime = Date.now() / 4000;
      const scanY = (Math.sin(scanTime) * 0.5 + 0.5) * height;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
      ctx.beginPath();
      ctx.moveTo(0, scanY);
      ctx.lineTo(width, scanY);
      ctx.stroke();

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-screen h-screen block z-0 bg-black pointer-events-none select-none"
    />
  );
}
