'use client';

import { useState, useEffect, useRef } from 'react';
import CanvasComponent from '@/components/Canvas';

const HomePage = () => {
  const [isMobile, setIsMobile] = useState(false);
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const [canvasSize, setCanvasSize] = useState({ width: 800, height: 600 });
  const [time, setTime] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Initialize client-side only after mount
  useEffect(() => {
    setTime(new Date().toLocaleString());
    
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);

    return () => {
      window.removeEventListener('resize', checkIsMobile);
    };
  }, []);

  // Handle canvas resize
  useEffect(() => {
    if (!time) return; // Only run after client-side initialization
    
    const updateCanvasSize = () => {
      if (isMobile) {
        // On mobile, canvas takes full available space (excluding top menu)
        setCanvasSize({
          width: window.innerWidth,
          height: window.innerHeight - 60 // Account for top menu
        });
      } else {
        // On desktop, account for sidebar
        setCanvasSize({
          width: window.innerWidth - 250, // Account for sidebar
          height: window.innerHeight
        });
      }
    };

    updateCanvasSize();
    window.addEventListener('resize', updateCanvasSize);

    return () => {
      window.removeEventListener('resize', updateCanvasSize);
    };
  }, [isMobile, time]);

  const toggleSidebar = () => {
    setSidebarVisible(!sidebarVisible);
  };

  // Function to export canvas in different formats
  const exportCanvas = (format: 'png' | 'jpeg' | 'webp') => {
    if (canvasRef.current) {
      const canvas = canvasRef.current;
      const link = document.createElement('a');
      
      // Set the download attribute to filename with extension
      link.download = `canvas.${format}`;
      
      // Get the data URL in the requested format
      if (format === 'webp') {
        // Note: PNG fallback for browsers that don't support WebP
        link.href = canvas.toDataURL('image/webp') || canvas.toDataURL('image/png');
      } else {
        link.href = canvas.toDataURL(`image/${format}`);
      }
      
      // Trigger the download
      link.click();
    }
  };

  return (
    <div className="app-container">
      {/* Mobile menu button */}
      {isMobile && time && (
        <button className="menu-toggle" onClick={toggleSidebar}>
          {sidebarVisible ? 'Close' : 'Menu'}
        </button>
      )}

      {/* Top Menu (visible only on mobile) */}
      {isMobile && time && (
        <div className="top-menu">
          <h1>AI Canvas</h1>
        </div>
      )}

      {/* Sidebar (visible on desktop, conditionally on mobile) */}
      <div className={`sidebar ${isMobile && (!sidebarVisible || !time) ? 'hidden' : ''}`}>
        <h2>Canvas Tools</h2>
        
        <div className="tool-section">
          <h3>Brush Options</h3>
          <div className="form-group">
            <label htmlFor="brush-size">Brush Size:</label>
            <input 
              id="brush-size" 
              type="range" 
              min="1" 
              max="50" 
              defaultValue="5" 
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="brush-color">Color:</label>
            <input 
              id="brush-color" 
              type="color" 
              defaultValue="#000000" 
            />
          </div>
        </div>
        
        <div className="tool-section">
          <h3>Canvas Size</h3>
          <div className="form-group">
            <label htmlFor="canvas-width">Width:</label>
            <input 
              id="canvas-width" 
              type="number" 
              defaultValue={canvasSize.width} 
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="canvas-height">Height:</label>
            <input 
              id="canvas-height" 
              type="number" 
              defaultValue={canvasSize.height} 
            />
          </div>
          
          <button className="btn">Resize Canvas</button>
        </div>
        
        <div className="export-options">
          <h3>Export</h3>
          <button className="btn" onClick={() => exportCanvas('png')}>
            Export as PNG
          </button>
          <button className="btn" onClick={() => exportCanvas('jpeg')}>
            Export as JPEG
          </button>
          <button className="btn" onClick={() => exportCanvas('webp')}>
            Export as WebP
          </button>
        </div>
      </div>

      {/* Canvas Container */}
      <div className={`canvas-container ${!isMobile && time ? 'has-sidebar' : ''}`}>
        <div className="canvas-wrapper">
          <CanvasComponent 
            ref={canvasRef}
            width={canvasSize.width} 
            height={canvasSize.height} 
          />
        </div>
      </div>
    </div>
  );
};

export default HomePage;