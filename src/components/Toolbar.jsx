import React, { useState } from 'react';
import {
  Undo2, Redo2, Download, Upload, FileDown, RotateCcw,
  Settings, X, Key, Save
} from 'lucide-react';
import { exportToPDF, downloadJSON, loadJSONFile } from '../utils/export';
import { getApiKey, setApiKey } from '../utils/ai';

export default function Toolbar({
  undo, redo, canUndo, canRedo,
  sections, styles, loadCV, resetCV,
}) {
  const [showSettings, setShowSettings] = useState(false);
  const [apiKey, setApiKeyState] = useState(getApiKey());
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    try {
      await exportToPDF();
    } catch (err) {
      console.error('Export failed:', err);
      alert('Export failed: ' + err.message);
    } finally {
      setExporting(false);
    }
  };

  const handleSave = () => {
    downloadJSON({ sections, styles });
  };

  const handleLoad = async () => {
    try {
      const data = await loadJSONFile();
      loadCV(data);
    } catch (err) {
      if (err.message !== 'No file selected') {
        alert('Failed to load: ' + err.message);
      }
    }
  };

  const handleSaveKey = () => {
    setApiKey(apiKey);
    setShowSettings(false);
  };

  return (
    <>
      <div className="h-11 flex items-center justify-between px-4 border-b border-white/5 bg-navy-950/80 backdrop-blur no-print relative z-40">
        {/* Left: Brand */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-accent flex items-center justify-center">
              <span className="text-white text-[11px] font-bold">CV</span>
            </div>
            <span className="text-[14px] font-semibold text-navy-100 tracking-tight">CraftCV</span>
          </div>
          <div className="w-px h-5 bg-white/5 mx-1" />
          <div className="flex items-center gap-0.5">
            <ToolbarButton
              icon={Undo2}
              label="Undo"
              onClick={undo}
              disabled={!canUndo}
              shortcut="Ctrl+Z"
            />
            <ToolbarButton
              icon={Redo2}
              label="Redo"
              onClick={redo}
              disabled={!canRedo}
              shortcut="Ctrl+Y"
            />
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1">
          <ToolbarButton icon={Upload} label="Load CV" onClick={handleLoad} />
          <ToolbarButton icon={Save} label="Save JSON" onClick={handleSave} />
          <ToolbarButton
            icon={FileDown}
            label={exporting ? 'Exporting...' : 'Export PDF'}
            onClick={handleExport}
            primary
            disabled={exporting}
          />
          <div className="w-px h-5 bg-white/5 mx-1" />
          <ToolbarButton
            icon={RotateCcw}
            label="Reset"
            onClick={() => {
              if (window.confirm('Reset your CV? This cannot be undone.')) resetCV();
            }}
          />
          <ToolbarButton
            icon={Settings}
            label="Settings"
            onClick={() => setShowSettings(true)}
          />
        </div>
      </div>

      {/* Settings modal */}
      {showSettings && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center no-print">
          <div className="glass rounded-2xl w-[420px] p-6 animate-slide-up">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-navy-100">Settings</h2>
              <button onClick={() => setShowSettings(false)} className="p-1 rounded hover:bg-white/5">
                <X size={16} className="text-navy-400" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-[12px] font-medium text-navy-300 mb-1.5 flex items-center gap-1.5">
                  <Key size={12} />
                  Groq API Key
                </label>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKeyState(e.target.value)}
                  placeholder="gsk_..."
                  className="w-full bg-navy-800/60 border border-white/5 rounded-lg px-3 py-2.5 text-[13px] text-navy-100
                    outline-none focus:border-accent/30 placeholder:text-navy-600 font-mono"
                />
                <p className="text-[11px] text-navy-500 mt-1.5">
                  Get your free API key from{' '}
                  <a
                    href="https://console.groq.com/keys"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent hover:underline"
                  >
                    console.groq.com
                  </a>
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button onClick={() => setShowSettings(false)} className="btn-ghost">
                  Cancel
                </button>
                <button onClick={handleSaveKey} className="btn-primary">
                  <Save size={13} />
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function ToolbarButton({ icon: Icon, label, onClick, disabled, primary, shortcut }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`tooltip flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[12px] font-medium transition-smooth
        ${disabled ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'}
        ${primary
          ? 'bg-accent/15 text-accent hover:bg-accent/25'
          : 'text-navy-300 hover:text-navy-100 hover:bg-white/5'
        }`}
      data-tooltip={shortcut ? `${label} (${shortcut})` : label}
    >
      <Icon size={14} />
      <span className="hidden lg:inline">{label}</span>
    </button>
  );
}
