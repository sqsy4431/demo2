'use client';

import { useEffect, useRef, forwardRef } from 'react';

interface CanvasProps {
  width: number;
  height: number;
}

const Canvas = forwardRef<HTMLCanvasElement, CanvasProps>(({ width, height }, ref) => {
  // Drawing state
  let isDrawing = false;
  let lastX = 0;
  let lastY = 0;
  let currentColor = '#000000';
  let currentSize = 5;

  // Function to handle device pixel ratio
  const fixDPR = (canvas: HTMLCanvasElement) => {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    // 把画布逻辑宽高放大 dpr 倍，再用 CSS 缩回视觉大小
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    canvas.style.width = rect.width + 'px';
    canvas.style.height = rect.height + 'px';
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.scale(dpr, dpr); // 之后所有绘图指令都按 CSS 像素走
      // After scaling, we need to adjust line width and other drawing properties
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.lineWidth = currentSize;
      ctx.strokeStyle = currentColor;
    }
  };

  useEffect(() => {
    const canvas = typeof ref === 'object' && ref ? ref.current : null;
    if (!canvas) return;

    // Set canvas dimensions
    canvas.width = width;
    canvas.height = height;

    // Apply device pixel ratio fix
    fixDPR(canvas);

    // Clear canvas with white background
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, canvas.width / (window.devicePixelRatio || 1), canvas.height / (window.devicePixelRatio || 1));
    }

    // Drawing functions
    const startDrawing = (e: MouseEvent | TouchEvent) => {
      isDrawing = true;
      const point = getCoordinates(e);
      [lastX, lastY] = [point.x, point.y];
    };

    const draw = (e: MouseEvent | TouchEvent) => {
      if (!isDrawing) return;
      
      const point = getCoordinates(e);
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.beginPath();
        ctx.moveTo(lastX, lastY);
        ctx.lineTo(point.x, point.y);
        ctx.stroke();
        [lastX, lastY] = [point.x, point.y];
      }
    };

    const stopDrawing = () => {
      isDrawing = false;
    };

    // Get coordinates from mouse or touch event
    const getCoordinates = (e: MouseEvent | TouchEvent) => {
      let clientX, clientY;
      
      if (e instanceof TouchEvent) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
      } else {
        clientX = e.clientX;
        clientY = e.clientY;
      }

      const canvasRect = canvas.getBoundingClientRect();
      return {
        x: clientX - canvasRect.left,
        y: clientY - canvasRect.top
      };
    };

    // Mouse event listeners
    canvas.addEventListener('mousedown', startDrawing);
    canvas.addEventListener('mousemove', draw);
    canvas.addEventListener('mouseup', stopDrawing);
    canvas.addEventListener('mouseout', stopDrawing);

    // Touch event listeners for mobile
    canvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      startDrawing(e);
    });
    canvas.addEventListener('touchmove', (e) => {
      e.preventDefault();
      draw(e);
    });
    canvas.addEventListener('touchend', (e) => {
      e.preventDefault();
      stopDrawing();
    });

    // Handle resize to fix device pixel ratio
    const handleResize = () => {
      fixDPR(canvas);
    };
    window.addEventListener('resize', handleResize);

    // Cleanup event listeners
    return () => {
      canvas.removeEventListener('mousedown', startDrawing);
      canvas.removeEventListener('mousemove', draw);
      canvas.removeEventListener('mouseup', stopDrawing);
      canvas.removeEventListener('mouseout', stopDrawing);
      
      canvas.removeEventListener('touchstart', (e) => {
        e.preventDefault();
        startDrawing(e);
      });
      canvas.removeEventListener('touchmove', (e) => {
        e.preventDefault();
        draw(e);
      });
      canvas.removeEventListener('touchend', (e) => {
        e.preventDefault();
        stopDrawing();
      });
      
      window.removeEventListener('resize', handleResize);
    };
  }, [width, height, ref]);

  // Update brush settings when they change
  useEffect(() => {
    const canvas = typeof ref === 'object' && ref ? ref.current : null;
    if (!canvas) return;

    const updateBrushSettings = () => {
      // Get brush size from the input with id 'brush-size'
      const brushSizeInput = document.getElementById('brush-size') as HTMLInputElement;
      if (brushSizeInput) {
        currentSize = parseInt(brushSizeInput.value, 10);
      }
      
      // Get brush color from the input with id 'brush-color'
      const brushColorInput = document.getElementById('brush-color') as HTMLInputElement;
      if (brushColorInput) {
        currentColor = brushColorInput.value;
      }

      // Update canvas context with new settings
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.lineWidth = currentSize;
        ctx.strokeStyle = currentColor;
      }
    };

    // Listen for changes to brush settings
    const brushSizeInput = document.getElementById('brush-size') as HTMLInputElement;
    const brushColorInput = document.getElementById('brush-color') as HTMLInputElement;

    if (brushSizeInput) {
      brushSizeInput.addEventListener('input', updateBrushSettings);
    }
    if (brushColorInput) {
      brushColorInput.addEventListener('input', updateBrushSettings);
    }

    // Initial update
    updateBrushSettings();

    return () => {
      if (brushSizeInput) {
        brushSizeInput.removeEventListener('input', updateBrushSettings);
      }
      if (brushColorInput) {
        brushColorInput.removeEventListener('input', updateBrushSettings);
      }
    };
  }, [ref]);

  return (
    <canvas 
      ref={ref} 
      width={width} 
      height={height}
      id="main-canvas"
      style={{ width: '100%', height: '100%' }}
    />
  );
});

Canvas.displayName = 'Canvas';

export default Canvas;