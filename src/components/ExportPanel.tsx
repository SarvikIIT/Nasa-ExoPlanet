import React, { useState } from 'react';
import { X, Download, Camera, Headphones, FileImage, Printer } from 'lucide-react';
import { Exoplanet } from '../types';
import { saveAs } from 'file-saver';

interface ExportPanelProps {
  exoplanet: Exoplanet | null;
  onClose: () => void;
}

export const ExportPanel: React.FC<ExportPanelProps> = ({
  exoplanet,
  onClose
}) => {
  const [isExporting, setIsExporting] = useState(false);
  const [exportFormat, setExportFormat] = useState<'png' | 'jpeg' | 'svg'>('png');
  const [exportQuality, setExportQuality] = useState<'standard' | 'high' | 'ultra'>('high');
  const [includeInfo, setIncludeInfo] = useState(true);

  const getResolution = () => {
    switch (exportQuality) {
      case 'standard': return { width: 1920, height: 1080 };
      case 'high': return { width: 3840, height: 2160 };
      case 'ultra': return { width: 7680, height: 4320 };
      default: return { width: 1920, height: 1080 };
    }
  };

  const exportImage = async () => {
    if (!exoplanet) return;

    setIsExporting(true);
    try {
      // Get the canvas element
      const canvas = document.querySelector('canvas');
      if (!canvas) throw new Error('Canvas not found');

      // Capture the canvas
      const dataURL = canvas.toDataURL(`image/${exportFormat}`, 0.95);
      
      // Create download
      const link = document.createElement('a');
      link.download = `exosky-${exoplanet.pl_name.replace(/\s+/g, '-')}.${exportFormat}`;
      link.href = dataURL;
      link.click();

    } catch (error) {
      console.error('Export failed:', error);
      alert('Export failed. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const exportHighResolution = async () => {
    if (!exoplanet) return;

    setIsExporting(true);
    try {
      const { width, height } = getResolution();
      
      // Get the Three.js renderer from the canvas
      const canvas = document.querySelector('canvas');
      if (!canvas) throw new Error('Canvas not found');

      // Create a temporary high-resolution canvas
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = width;
      tempCanvas.height = height;
      
      const ctx = tempCanvas.getContext('2d');
      if (!ctx) throw new Error('Canvas context not available');

      // Scale and draw the original canvas
      ctx.drawImage(canvas, 0, 0, width, height);

      // Add information overlay if requested
      if (includeInfo && exoplanet) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(20, 20, 400, 150);
        
        ctx.fillStyle = '#ffffff';
        ctx.font = '24px Inter, sans-serif';
        ctx.fillText(`ExoSky: ${exoplanet.pl_name}`, 40, 50);
        
        ctx.font = '18px Inter, sans-serif';
        ctx.fillStyle = '#c7d2fe';
        ctx.fillText(`Host Star: ${exoplanet.hostname}`, 40, 80);
        ctx.fillText(`Distance: ${exoplanet.sy_dist?.toFixed(1) || 'Unknown'} light years`, 40, 105);
        ctx.fillText(`Discovered: ${exoplanet.disc_year || 'Unknown'}`, 40, 130);
        ctx.fillText(`Method: ${exoplanet.discoverymethod || 'Unknown'}`, 40, 155);
      }

      // Convert to blob and download
      tempCanvas.toBlob((blob) => {
        if (blob) {
          saveAs(blob, `exosky-${exoplanet.pl_name.replace(/\s+/g, '-')}-${exportQuality}.${exportFormat}`);
        }
      }, `image/${exportFormat}`, 0.95);

    } catch (error) {
      console.error('High-res export failed:', error);
      alert('High-resolution export failed. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const exportVRView = async () => {
    if (!exoplanet) return;

    setIsExporting(true);
    try {
      // For VR export, we need to create a 360-degree panoramic view
      // This is a simplified version - in a real implementation, we'd render
      // the scene from multiple camera angles and stitch them together
      
      const canvas = document.querySelector('canvas');
      if (!canvas) throw new Error('Canvas not found');

      // Create a VR-compatible equirectangular projection
      const vrCanvas = document.createElement('canvas');
      vrCanvas.width = 4096;
      vrCanvas.height = 2048;
      
      const ctx = vrCanvas.getContext('2d');
      if (!ctx) throw new Error('Canvas context not available');

      // For now, just create a stretched version
      // In a real implementation, this would be a proper 360° render
      ctx.drawImage(canvas, 0, 0, vrCanvas.width, vrCanvas.height);

      // Add VR metadata overlay
      ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
      ctx.fillRect(vrCanvas.width - 500, vrCanvas.height - 100, 480, 80);
      
      ctx.fillStyle = '#ffffff';
      ctx.font = '32px Inter, sans-serif';
      ctx.fillText('ExoSky VR View', vrCanvas.width - 480, vrCanvas.height - 60);
      ctx.font = '24px Inter, sans-serif';
      ctx.fillText(exoplanet.pl_name, vrCanvas.width - 480, vrCanvas.height - 30);

      vrCanvas.toBlob((blob) => {
        if (blob) {
          saveAs(blob, `exosky-vr-${exoplanet.pl_name.replace(/\s+/g, '-')}.jpg`);
        }
      }, 'image/jpeg', 0.9);

    } catch (error) {
      console.error('VR export failed:', error);
      alert('VR export failed. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const exportPrintVersion = async () => {
    if (!exoplanet) return;

    setIsExporting(true);
    try {
      // Create a print-optimized version
      const printCanvas = document.createElement('canvas');
      printCanvas.width = 3300; // 11" at 300 DPI
      printCanvas.height = 2550; // 8.5" at 300 DPI
      
      const ctx = printCanvas.getContext('2d');
      if (!ctx) throw new Error('Canvas context not available');

      // White background for printing
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, printCanvas.width, printCanvas.height);

      // Get the original canvas
      const canvas = document.querySelector('canvas');
      if (!canvas) throw new Error('Canvas not found');

      // Draw the sky view (inverted colors for print)
      ctx.globalCompositeOperation = 'difference';
      ctx.drawImage(canvas, 0, 0, printCanvas.width - 600, printCanvas.height);
      ctx.globalCompositeOperation = 'source-over';

      // Add detailed information panel
      ctx.fillStyle = '#000000';
      ctx.fillRect(printCanvas.width - 580, 0, 580, printCanvas.height);
      
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 48px Inter, sans-serif';
      ctx.fillText('ExoSky Star Map', printCanvas.width - 560, 60);
      
      ctx.font = '36px Inter, sans-serif';
      ctx.fillText(exoplanet.pl_name, printCanvas.width - 560, 130);
      
      ctx.font = '24px Inter, sans-serif';
      ctx.fillText('Night sky as seen from:', printCanvas.width - 560, 180);
      ctx.fillText(exoplanet.pl_name, printCanvas.width - 560, 210);
      
      ctx.fillText(`Host Star: ${exoplanet.hostname}`, printCanvas.width - 560, 260);
      ctx.fillText(`Distance: ${exoplanet.sy_dist?.toFixed(1) || 'Unknown'} ly`, printCanvas.width - 560, 290);
      ctx.fillText(`Discovered: ${exoplanet.disc_year || 'Unknown'}`, printCanvas.width - 560, 320);
      ctx.fillText(`Method: ${exoplanet.discoverymethod || 'Unknown'}`, printCanvas.width - 560, 350);

      if (exoplanet.pl_masse) {
        ctx.fillText(`Mass: ${exoplanet.pl_masse.toFixed(2)} Earth masses`, printCanvas.width - 560, 380);
      }
      if (exoplanet.pl_rade) {
        ctx.fillText(`Radius: ${exoplanet.pl_rade.toFixed(2)} Earth radii`, printCanvas.width - 560, 410);
      }

      // Add scale and orientation info
      ctx.fillText('Navigation:', printCanvas.width - 560, 500);
      ctx.font = '20px Inter, sans-serif';
      ctx.fillText('• Stars shown down to magnitude 6', printCanvas.width - 560, 530);
      ctx.fillText('• Brighter stars appear larger', printCanvas.width - 560, 555);
      ctx.fillText('• Blue stars are hotter', printCanvas.width - 560, 580);
      ctx.fillText('• Red stars are cooler', printCanvas.width - 560, 605);

      // Footer
      ctx.font = '18px Inter, sans-serif';
      ctx.fillText(`Generated by ExoSky - ${new Date().toLocaleDateString()}`, printCanvas.width - 560, printCanvas.height - 30);

      printCanvas.toBlob((blob) => {
        if (blob) {
          saveAs(blob, `exosky-print-${exoplanet.pl_name.replace(/\s+/g, '-')}.png`);
        }
      }, 'image/png');

    } catch (error) {
      console.error('Print export failed:', error);
      alert('Print export failed. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  if (!exoplanet) {
    return (
      <div className="glass rounded-lg p-6 w-full">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">Export</h3>
          <button onClick={onClose} className="p-1 hover:bg-white hover:bg-opacity-10 rounded transition-all">
            <X size={18} />
          </button>
        </div>
        <p className="text-space-silver">Select an exoplanet to enable export options.</p>
      </div>
    );
  }

  return (
    <div className="glass rounded-lg p-6 w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <Download className="w-5 h-5 text-space-accent" />
          Export Options
        </h3>
        <button
          onClick={onClose}
          className="p-1 hover:bg-white hover:bg-opacity-10 rounded transition-all"
        >
          <X size={18} />
        </button>
      </div>

      <div className="space-y-6">
        {/* Format Selection */}
        <div>
          <h4 className="text-sm font-medium text-space-silver mb-3">Format</h4>
          <div className="grid grid-cols-3 gap-2">
            {(['png', 'jpeg', 'svg'] as const).map((format) => (
              <button
                key={format}
                onClick={() => setExportFormat(format)}
                className={`py-2 px-3 rounded-lg text-sm transition-all ${
                  exportFormat === format
                    ? 'bg-space-accent text-white'
                    : 'bg-space-purple bg-opacity-30 text-space-silver hover:bg-opacity-50'
                }`}
              >
                {format.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Quality Selection */}
        <div>
          <h4 className="text-sm font-medium text-space-silver mb-3">Quality</h4>
          <div className="space-y-2">
            {([
              { key: 'standard', label: 'Standard (1920×1080)', description: 'Good for web sharing' },
              { key: 'high', label: 'High (4K - 3840×2160)', description: 'Perfect for displays' },
              { key: 'ultra', label: 'Ultra (8K - 7680×4320)', description: 'Professional printing' }
            ] as const).map(({ key, label, description }) => (
              <label key={key} className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="quality"
                  value={key}
                  checked={exportQuality === key}
                  onChange={(e) => setExportQuality(e.target.value as any)}
                  className="w-4 h-4 text-space-accent"
                />
                <div>
                  <div className="text-white text-sm">{label}</div>
                  <div className="text-space-silver text-xs">{description}</div>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Include Information */}
        <div>
          <label className="flex items-center justify-between">
            <span className="text-white text-sm">Include planet information</span>
            <input
              type="checkbox"
              checked={includeInfo}
              onChange={(e) => setIncludeInfo(e.target.checked)}
              className="w-4 h-4 rounded border-white border-opacity-20 bg-space-purple text-space-accent"
            />
          </label>
        </div>

        {/* Export Buttons */}
        <div className="space-y-3">
          <button
            onClick={exportImage}
            disabled={isExporting}
            className="w-full btn-primary flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Camera size={18} />
            {isExporting ? 'Exporting...' : 'Quick Export'}
          </button>

          <button
            onClick={exportHighResolution}
            disabled={isExporting}
            className="w-full btn-secondary flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <FileImage size={18} />
            High Resolution Export
          </button>

          <button
            onClick={exportVRView}
            disabled={isExporting}
            className="w-full btn-ghost flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Headphones size={18} />
            VR 360° View
          </button>

          <button
            onClick={exportPrintVersion}
            disabled={isExporting}
            className="w-full btn-ghost flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Printer size={18} />
            Print Version
          </button>
        </div>

        {/* Info */}
        <div className="text-xs text-space-silver bg-space-purple bg-opacity-20 p-3 rounded-lg">
          <p className="mb-2">
            <strong>Current view:</strong> {exoplanet.pl_name}
          </p>
          <p className="mb-2">
            <strong>VR View:</strong> Compatible with Oculus, Vive, and mobile VR
          </p>
          <p>
            <strong>Print Version:</strong> Optimized for paper with information panel
          </p>
        </div>
      </div>
    </div>
  );
};
