import React, { useState } from 'react';
import { X, Star, Trash2, Save, Edit3, Share } from 'lucide-react';
import { Constellation } from '../types';

interface ConstellationModeProps {
  constellations: Constellation[];
  onConstellationSave: (constellation: Constellation) => void;
  onConstellationDelete: (constellationId: string) => void;
  onExit: () => void;
}

export const ConstellationMode: React.FC<ConstellationModeProps> = ({
  constellations,
  onConstellationSave,
  onConstellationDelete,
  onExit
}) => {
  const [editingConstellation, setEditingConstellation] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [newDescription, setNewDescription] = useState('');

  const handleEditConstellation = (constellation: Constellation) => {
    setEditingConstellation(constellation.id);
    setNewName(constellation.name);
    setNewDescription(constellation.description || '');
  };

  const handleSaveEdit = () => {
    const constellation = constellations.find(c => c.id === editingConstellation);
    if (!constellation) return;

    const updatedConstellation: Constellation = {
      ...constellation,
      name: newName,
      description: newDescription
    };

    onConstellationSave(updatedConstellation);
    setEditingConstellation(null);
    setNewName('');
    setNewDescription('');
  };

  const handleCancelEdit = () => {
    setEditingConstellation(null);
    setNewName('');
    setNewDescription('');
  };

  const shareConstellation = (constellation: Constellation) => {
    const data = {
      name: constellation.name,
      description: constellation.description,
      starIds: constellation.starIds,
      connections: constellation.connections
    };

    const shareText = `Check out my constellation "${constellation.name}" created in ExoSky!\n\nData: ${JSON.stringify(data)}`;
    
    if (navigator.share) {
      navigator.share({
        title: `ExoSky Constellation: ${constellation.name}`,
        text: shareText
      });
    } else {
      navigator.clipboard.writeText(shareText);
      alert('Constellation data copied to clipboard!');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Sidebar */}
      <div className="w-80 bg-space-dark bg-opacity-95 backdrop-blur-lg border-r border-white border-opacity-10 overflow-y-auto">
        {/* Header */}
        <div className="p-6 border-b border-white border-opacity-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Star className="w-6 h-6 text-space-accent" />
              Constellation Mode
            </h2>
            <button
              onClick={onExit}
              className="p-2 hover:bg-white hover:bg-opacity-10 rounded-lg transition-all"
            >
              <X size={20} />
            </button>
          </div>
          
          <p className="text-space-silver text-sm">
            Click stars in the sky to create your own constellations. Connect the dots to tell your story among the stars.
          </p>
        </div>

        {/* Instructions */}
        <div className="p-6 border-b border-white border-opacity-10">
          <h3 className="text-lg font-semibold text-white mb-3">How to Create</h3>
          <ol className="text-sm text-space-silver space-y-2">
            <li className="flex items-start gap-2">
              <span className="text-space-accent font-bold">1.</span>
              Click on stars in the sky to select them
            </li>
            <li className="flex items-start gap-2">
              <span className="text-space-accent font-bold">2.</span>
              Selected stars will be highlighted
            </li>
            <li className="flex items-start gap-2">
              <span className="text-space-accent font-bold">3.</span>
              Click "Create Constellation" when you have 2+ stars
            </li>
            <li className="flex items-start gap-2">
              <span className="text-space-accent font-bold">4.</span>
              Give your constellation a name and description
            </li>
          </ol>
        </div>

        {/* Saved Constellations */}
        <div className="p-6">
          <h3 className="text-lg font-semibold text-white mb-4">
            Your Constellations ({constellations.length})
          </h3>
          
          {constellations.length === 0 ? (
            <div className="text-center py-8">
              <Star className="w-12 h-12 text-space-silver mx-auto mb-4 opacity-50" />
              <p className="text-space-silver">No constellations created yet</p>
              <p className="text-sm text-space-silver opacity-75 mt-2">
                Start by clicking stars in the sky!
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {constellations.map((constellation) => (
                <div
                  key={constellation.id}
                  className="glass rounded-lg p-4 hover:bg-white hover:bg-opacity-5 transition-all"
                >
                  {editingConstellation === constellation.id ? (
                    // Edit Mode
                    <div className="space-y-3">
                      <input
                        type="text"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        className="w-full p-2 bg-space-purple bg-opacity-50 border border-white border-opacity-20 rounded text-white placeholder-space-silver focus:outline-none focus:border-space-accent"
                        placeholder="Constellation name"
                      />
                      <textarea
                        value={newDescription}
                        onChange={(e) => setNewDescription(e.target.value)}
                        className="w-full p-2 bg-space-purple bg-opacity-50 border border-white border-opacity-20 rounded text-white placeholder-space-silver focus:outline-none focus:border-space-accent resize-none"
                        placeholder="Description (optional)"
                        rows={2}
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={handleSaveEdit}
                          className="btn-primary text-xs px-3 py-1 flex items-center gap-1"
                        >
                          <Save size={12} />
                          Save
                        </button>
                        <button
                          onClick={handleCancelEdit}
                          className="btn-ghost text-xs px-3 py-1"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    // View Mode
                    <div>
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-semibold text-white">{constellation.name}</h4>
                        <div className="flex gap-1">
                          <button
                            onClick={() => handleEditConstellation(constellation)}
                            className="p-1 hover:bg-white hover:bg-opacity-10 rounded transition-all"
                            title="Edit"
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            onClick={() => shareConstellation(constellation)}
                            className="p-1 hover:bg-white hover:bg-opacity-10 rounded transition-all"
                            title="Share"
                          >
                            <Share size={14} />
                          </button>
                          <button
                            onClick={() => onConstellationDelete(constellation.id)}
                            className="p-1 hover:bg-red-500 hover:bg-opacity-20 rounded transition-all text-red-400"
                            title="Delete"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                      
                      {constellation.description && (
                        <p className="text-space-silver text-sm mb-2">
                          {constellation.description}
                        </p>
                      )}
                      
                      <div className="flex items-center justify-between text-xs text-space-silver">
                        <span>{constellation.starIds.length} stars</span>
                        <span>{constellation.connections.length} lines</span>
                        <span>
                          {constellation.createdAt.toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Tips */}
        <div className="p-6 border-t border-white border-opacity-10">
          <h4 className="text-sm font-semibold text-space-silver mb-3">💡 Tips</h4>
          <div className="text-xs text-space-silver space-y-2">
            <p>• Look for patterns that remind you of objects, animals, or people</p>
            <p>• Brighter stars make better constellation markers</p>
            <p>• Create stories to remember your constellations</p>
            <p>• Share your creations with friends!</p>
          </div>
        </div>
      </div>

      {/* Overlay Instructions */}
      <div className="flex-1 relative">
        <div className="absolute top-4 left-4 right-4 z-10">
          <div className="glass rounded-lg p-4 max-w-md mx-auto text-center">
            <h3 className="text-white font-semibold mb-2">Constellation Creation Active</h3>
            <p className="text-space-silver text-sm">
              Click stars in the sky to select them for your constellation
            </p>
          </div>
        </div>

        {/* Quick Exit Button */}
        <div className="absolute bottom-4 right-4 z-10">
          <button
            onClick={onExit}
            className="glass rounded-full p-4 hover:bg-white hover:bg-opacity-10 transition-all"
            title="Exit Constellation Mode"
          >
            <X size={24} />
          </button>
        </div>
      </div>
    </div>
  );
};
