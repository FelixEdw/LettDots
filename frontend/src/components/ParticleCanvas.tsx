'use client';

import React, { useRef, useEffect, useState } from 'react';

interface ParticleCanvasProps {
  text: string;
  theme: string;
  particleSize: number;
  connectParticles: boolean;
  onExplodeComplete?: () => void;
}

export default function ParticleCanvas({
  text,
  theme,
  particleSize,
  connectParticles,
  onExplodeComplete
}: ParticleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);
  
  // Track text change to trigger transition animation
  const lastTextRef = useRef<string>(text);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    // Resize handler
    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      if (parent) {
        canvas.width = parent.clientWidth;
        canvas.height = parent.clientHeight || 450;
      }
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Color palettes
    const getColors = (themeName: string): string[] => {
      switch (themeName) {
        case 'cyberpunk':
          return ['#ff0055', '#00ffcc', '#ffcc00', '#ff00ff'];
        case 'sunset':
          return ['#ff5e62', '#ff9966', '#ff5e62', '#8a2387', '#e94057'];
        case 'emerald':
          return ['#11998e', '#38ef7d', '#a8ff78', '#00b09b'];
        case 'ocean':
        default:
          return ['#00c6ff', '#0072ff', '#00f2fe', '#4facfe'];
      }
    };

    let colors = getColors(theme);

    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;

    class Particle {
      x: number;
      y: number;
      baseX: number;
      baseY: number;
      vx: number;
      vy: number;
      color: string;
      size: number;
      density: number;

      constructor(x: number, y: number, color: string) {
        // Start randomly scattered
        this.x = Math.random() * canvasWidth;
        this.y = Math.random() * canvasHeight;
        this.baseX = x;
        this.baseY = y;
        this.vx = 0;
        this.vy = 0;
        this.color = color;
        this.size = Math.random() * particleSize + 1.5;
        this.density = (Math.random() * 30) + 12;
      }

      draw(context: CanvasRenderingContext2D) {
        context.fillStyle = this.color;
        context.beginPath();
        context.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        context.closePath();
        context.fill();
      }

      update(mouseX: number | null, mouseY: number | null) {
        // Friction and restore speeds
        const friction = 0.88;
        const returnForce = 0.08;

        // Return force to base coordinates
        const dxBase = this.baseX - this.x;
        const dyBase = this.baseY - this.y;
        this.vx += dxBase * returnForce;
        this.vy += dyBase * returnForce;

        // Mouse interaction force
        if (mouseX !== null && mouseY !== null) {
          const dxMouse = mouseX - this.x;
          const dyMouse = mouseY - this.y;
          const distance = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse);
          const maxDistance = 100; // Mouse push radius

          if (distance < maxDistance) {
            const force = (maxDistance - distance) / maxDistance;
            const forceDirX = dxMouse / distance;
            const forceDirY = dyMouse / distance;

            // Push particles away from mouse
            this.vx -= forceDirX * force * this.density * 0.6;
            this.vy -= forceDirY * force * this.density * 0.6;
          }
        }

        // Apply friction and move
        this.vx *= friction;
        this.vy *= friction;
        this.x += this.vx;
        this.y += this.vy;
      }
    }

    let particles: Particle[] = [];

    // Rasterize text to find coordinates
    const initParticles = (textToRender: string) => {
      particles = [];
      if (!textToRender) return;

      const tempCanvas = document.createElement('canvas');
      const tempCtx = tempCanvas.getContext('2d', { willReadFrequently: true });
      if (!tempCtx) return;

      // Make temporary size large enough
      tempCanvas.width = canvasWidth;
      tempCanvas.height = canvasHeight;

      // Draw text in temporary canvas centered
      const fontSize = Math.min(canvasWidth / (textToRender.length * 0.65), 110);
      tempCtx.fillStyle = '#ffffff';
      tempCtx.font = `bold ${fontSize}px sans-serif`;
      tempCtx.textAlign = 'center';
      tempCtx.textBaseline = 'middle';
      tempCtx.fillText(textToRender, tempCanvas.width / 2, tempCanvas.height / 2);

      // Get image data
      const imgData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
      const data = imgData.data;

      // Adjust particle step according to screen size
      const step = canvasWidth < 600 ? 5 : 6;

      for (let y = 0; y < tempCanvas.height; y += step) {
        for (let x = 0; x < tempCanvas.width; x += step) {
          // Check pixel alpha (stored at index = (y * width + x) * 4 + 3)
          const index = (y * tempCanvas.width + x) * 4;
          const alpha = data[index + 3];

          if (alpha > 128) {
            const randomColor = colors[Math.floor(Math.random() * colors.length)];
            particles.push(new Particle(x, y, randomColor));
          }
        }
      }
    };

    // Initialize particles
    initParticles(text);
    lastTextRef.current = text;

    // Mouse coordinates tracker
    let mouseX: number | null = null;
    let mouseY: number | null = null;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseX = e.clientX - rect.left;
      mouseY = e.clientY - rect.top;
    };

    const handleMouseLeave = () => {
      mouseX = null;
      mouseY = null;
    };

    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseleave', handleMouseLeave);

    // Animation Loop
    const animate = () => {
      ctx.clearRect(0, 0, canvasWidth, canvasHeight);

      // Update and draw particles
      for (let i = 0; i < particles.length; i++) {
        particles[i].update(mouseX, mouseY);
        particles[i].draw(ctx);
      }

      // Draw connection lines if enabled
      if (connectParticles && particles.length > 0) {
        ctx.lineWidth = 0.5;
        const maxDist = 20;

        for (let i = 0; i < particles.length; i++) {
          for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < maxDist) {
              const alpha = (maxDist - dist) / maxDist * 0.15;
              ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
              ctx.beginPath();
              ctx.moveTo(particles[i].x, particles[i].y);
              ctx.lineTo(particles[j].x, particles[j].y);
              ctx.stroke();
            }
          }
        }
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mouseleave', handleMouseLeave);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [text, theme, particleSize, connectParticles]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
        borderRadius: '16px',
        background: 'linear-gradient(135deg, #09090b 0%, #111115 100%)',
        boxShadow: 'inset 0 0 40px rgba(0, 0, 0, 0.6)'
      }}
    />
  );
}
