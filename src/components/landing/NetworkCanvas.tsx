import React, { useEffect, useRef } from 'react';

export const NetworkCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || 800);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 450);

    const handleResize = () => {
      if (!canvas || !canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = canvas.parentElement.clientHeight;
    };
    window.addEventListener('resize', handleResize);

    // Node representation
    interface SimNode {
      x: number;
      y: number;
      vx: number;
      vy: number;
      radius: number;
      color: string;
      isSOS?: boolean;
      label?: string;
    }

    const colors = ['#62BFCB', '#239B62', '#6686A8', '#34465D', '#62BFCB'];
    const nodes: SimNode[] = [];
    const nodeCount = 28;

    for (let i = 0; i < nodeCount; i++) {
      nodes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.8,
        vy: (Math.random() - 0.5) * 0.8,
        radius: i === 0 ? 8 : Math.random() * 3 + 3,
        color: i === 0 ? '#DC4545' : colors[i % colors.length],
        isSOS: i === 0,
        label: i === 0 ? 'SOS BEACON' : undefined
      });
    }

    let pulse = 0;

    const render = () => {
      pulse += 0.04;
      ctx.clearRect(0, 0, width, height);

      // Draw faint geographic coordinate grid
      ctx.strokeStyle = 'rgba(211, 218, 226, 0.4)';
      ctx.lineWidth = 1;
      const gridSize = 60;
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Draw mesh links between close nodes
      const maxDist = 130;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < maxDist) {
            const alpha = 1 - dist / maxDist;
            ctx.beginPath();
            ctx.strokeStyle = `rgba(98, 191, 203, ${alpha * 0.45})`;
            ctx.lineWidth = 1.2;
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.stroke();

            // Animated traveling packet pulse on active link
            if (i % 3 === 0 && j % 2 === 0) {
              const t = (Math.sin(pulse + i + j) + 1) / 2;
              const px = nodes[i].x + (nodes[j].x - nodes[i].x) * t;
              const py = nodes[i].y + (nodes[j].y - nodes[i].y) * t;
              ctx.beginPath();
              ctx.arc(px, py, 2.5, 0, Math.PI * 2);
              ctx.fillStyle = '#62BFCB';
              ctx.shadowColor = '#62BFCB';
              ctx.shadowBlur = 8;
              ctx.fill();
              ctx.shadowBlur = 0;
            }
          }
        }
      }

      // Draw and update nodes
      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        node.x += node.vx;
        node.y += node.vy;

        if (node.x < 10 || node.x > width - 10) node.vx *= -1;
        if (node.y < 10 || node.y > height - 10) node.vy *= -1;

        // Glowing outer halo for SOS node
        if (node.isSOS) {
          const sosRadius = node.radius + Math.sin(pulse * 3) * 6 + 6;
          ctx.beginPath();
          ctx.arc(node.x, node.y, sosRadius, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(220, 69, 69, 0.2)';
          ctx.fill();

          ctx.fillStyle = '#DC4545';
          ctx.font = 'bold 10px Plus Jakarta Sans, sans-serif';
          ctx.fillText('SOS DISTRESS [P1]', node.x + 12, node.y + 4);
        }

        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        ctx.fillStyle = node.color;
        ctx.shadowColor = node.color;
        ctx.shadowBlur = 6;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="w-full h-full block" />;
};
