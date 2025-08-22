import React from 'react';
import { X, Eye, Grid, Sliders } from 'lucide-react';
import { ViewSettings } from '../types';

interface ControlPanelProps {
  viewSettings: ViewSettings;
  onViewSettingsChange: (settings: Partial<ViewSettings>) => void;
  onClose: () => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  viewSettings,
  onViewSettingsChange,
  onClose
}) => {
  return (
    <div className="glass rounded-lg p-6 w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <Sliders className="w-5 h-5 text-space-accent" />
          View Settings
        </h3>
        <button
          onClick={onClose}
          className="p-1 hover:bg-white hover:bg-opacity-10 rounded transition-all"
        >
          <X size={18} />
        </button>
      </div>

      <div className="space-y-6">
        {/* Display Options */}
        <div>
          <h4 className="text-sm font-medium text-space-silver mb-3 flex items-center gap-2">
            <Eye className="w-4 h-4" />
            Display Options
          </h4>
          
          <div className="space-y-3">
            <label className="flex items-center justify-between">
              <span className="text-white text-sm">Star Names</span>
              <input
                type="checkbox"
                checked={viewSettings.showStarNames}
                onChange={(e) => onViewSettingsChange({ showStarNames: e.target.checked })}
                className="w-4 h-4 rounded border-white border-opacity-20 bg-space-purple text-space-accent focus:ring-space-accent focus:ring-offset-0"
              />
            </label>

            <label className="flex items-center justify-between">
              <span className="text-white text-sm">Magnitude Labels</span>
              <input
                type="checkbox"
                checked={viewSettings.showMagnitudeLabels}
                onChange={(e) => onViewSettingsChange({ showMagnitudeLabels: e.target.checked })}
                className="w-4 h-4 rounded border-white border-opacity-20 bg-space-purple text-space-accent focus:ring-space-accent focus:ring-offset-0"
              />
            </label>

            <label className="flex items-center justify-between">
              <span className="text-white text-sm">Constellation Lines</span>
              <input
                type="checkbox"
                checked={viewSettings.showConstellationLines}
                onChange={(e) => onViewSettingsChange({ showConstellationLines: e.target.checked })}
                className="w-4 h-4 rounded border-white border-opacity-20 bg-space-purple text-space-accent focus:ring-space-accent focus:ring-offset-0"
              />
            </label>

            <label className="flex items-center justify-between">
              <span className="text-white text-sm flex items-center gap-1">
                <Grid className="w-3 h-3" />
                Coordinate Grid
              </span>
              <input
                type="checkbox"
                checked={viewSettings.showGrid}
                onChange={(e) => onViewSettingsChange({ showGrid: e.target.checked })}
                className="w-4 h-4 rounded border-white border-opacity-20 bg-space-purple text-space-accent focus:ring-space-accent focus:ring-offset-0"
              />
            </label>
          </div>
        </div>

        {/* Field of View */}
        <div>
          <label className="block text-sm font-medium text-space-silver mb-3">
            Field of View: {viewSettings.fieldOfView}°
          </label>
          <input
            type="range"
            min="30"
            max="120"
            value={viewSettings.fieldOfView}
            onChange={(e) => onViewSettingsChange({ fieldOfView: Number(e.target.value) })}
            className="w-full h-2 bg-space-purple rounded-lg appearance-none cursor-pointer slider"
          />
          <div className="flex justify-between text-xs text-space-silver mt-1">
            <span>30°</span>
            <span>120°</span>
          </div>
        </div>

        {/* Magnitude Range */}
        <div>
          <h4 className="text-sm font-medium text-space-silver mb-3">
            Star Brightness Range
          </h4>
          
          <div className="space-y-3">
            <div>
              <label className="block text-sm text-white mb-2">
                Minimum Magnitude: {viewSettings.minMagnitude}
              </label>
              <input
                type="range"
                min="-2"
                max="6"
                step="0.1"
                value={viewSettings.minMagnitude}
                onChange={(e) => onViewSettingsChange({ minMagnitude: Number(e.target.value) })}
                className="w-full h-2 bg-space-purple rounded-lg appearance-none cursor-pointer slider"
              />
            </div>

            <div>
              <label className="block text-sm text-white mb-2">
                Maximum Magnitude: {viewSettings.maxMagnitude}
              </label>
              <input
                type="range"
                min="-2"
                max="8"
                step="0.1"
                value={viewSettings.maxMagnitude}
                onChange={(e) => onViewSettingsChange({ maxMagnitude: Number(e.target.value) })}
                className="w-full h-2 bg-space-purple rounded-lg appearance-none cursor-pointer slider"
              />
            </div>
          </div>
          
          <div className="text-xs text-space-silver mt-2">
            <p>Lower magnitude = brighter stars</p>
            <p>Higher magnitude = dimmer stars</p>
          </div>
        </div>

        {/* Quick Presets */}
        <div>
          <h4 className="text-sm font-medium text-space-silver mb-3">Quick Presets</h4>
          
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => onViewSettingsChange({
                showStarNames: true,
                showMagnitudeLabels: false,
                showConstellationLines: true,
                showGrid: false,
                fieldOfView: 75,
                maxMagnitude: 4
              })}
              className="btn-ghost text-xs py-2"
            >
              Naked Eye
            </button>

            <button
              onClick={() => onViewSettingsChange({
                showStarNames: true,
                showMagnitudeLabels: true,
                showConstellationLines: true,
                showGrid: true,
                fieldOfView: 60,
                maxMagnitude: 6
              })}
              className="btn-ghost text-xs py-2"
            >
              Detailed
            </button>

            <button
              onClick={() => onViewSettingsChange({
                showStarNames: false,
                showMagnitudeLabels: false,
                showConstellationLines: false,
                showGrid: false,
                fieldOfView: 90,
                maxMagnitude: 3
              })}
              className="btn-ghost text-xs py-2"
            >
              Clean
            </button>

            <button
              onClick={() => onViewSettingsChange({
                showStarNames: true,
                showMagnitudeLabels: true,
                showConstellationLines: true,
                showGrid: true,
                fieldOfView: 75,
                maxMagnitude: 8
              })}
              className="btn-ghost text-xs py-2"
            >
              Professional
            </button>
          </div>
        </div>

        {/* Info */}
        <div className="text-xs text-space-silver bg-space-purple bg-opacity-20 p-3 rounded-lg">
          <p className="mb-1">
            <strong>Navigation:</strong> Click and drag to rotate, scroll to zoom
          </p>
          <p>
            <strong>Stars:</strong> Showing approximately {Math.pow(10, viewSettings.maxMagnitude)} stars
          </p>
        </div>
      </div>


    </div>
  );
};
