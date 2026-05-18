import { Palette, Type, Maximize, RotateCcw, Sliders, Settings2 } from 'lucide-react';

const FONT_OPTIONS = [
  { value: 'Inter', label: 'Inter' },
  { value: 'Georgia', label: 'Georgia' },
  { value: 'Times New Roman', label: 'Times New Roman' },
  { value: 'Arial', label: 'Arial' },
  { value: 'Helvetica', label: 'Helvetica' },
  { value: 'Courier New', label: 'Courier New' },
];

const COLOR_PRESETS = [
  { accent: '#3B82F6', heading: '#0F172A', label: 'Electric Blue' },
  { accent: '#8B5CF6', heading: '#1e1b4b', label: 'Purple' },
  { accent: '#059669', heading: '#064e3b', label: 'Emerald' },
  { accent: '#DC2626', heading: '#450a0a', label: 'Red' },
  { accent: '#D97706', heading: '#451a03', label: 'Amber' },
  { accent: '#0891B2', heading: '#083344', label: 'Cyan' },
  { accent: '#1a1a1a', heading: '#000000', label: 'Monochrome' },
  { accent: '#6366F1', group: 'Indigo', label: 'Indigo' },
];

export default function RightSidebar({
  styles,
  updateStyles,
  selectedSection,
  sections = [],
  updateSectionContent,
}) {
  const activeSection = sections.find(s => s.id === selectedSection);

  return (
    <aside className="w-[260px] h-full flex-shrink-0 glass flex flex-col no-print">
      {/* Header */}
      <div className="px-4 py-4 border-b border-white/5">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-accent/20 flex items-center justify-center">
            <Palette size={14} className="text-accent" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-navy-100">Styling</h2>
            <p className="text-[11px] text-navy-400">Customize your CV</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6">
        {/* Selected Element Specific Controls */}
        {activeSection && (
          <section className="bg-white/3 border border-white/5 rounded-xl p-3.5 space-y-4 animate-fade-in">
            <div className="flex items-center gap-2 text-accent">
              <Settings2 size={14} />
              <span className="text-[11px] font-bold uppercase tracking-wider">
                Edit Selected: {activeSection.type}
              </span>
            </div>

            {activeSection.type === 'spacer' && (
              <SliderField
                label="Spacer Height"
                value={activeSection.content.height || 16}
                min={4}
                max={120}
                unit="px"
                onChange={(v) => updateSectionContent(activeSection.id, { height: v })}
              />
            )}

            {activeSection.type === 'divider' && (
              <div className="space-y-3">
                <SliderField
                  label="Thickness"
                  value={activeSection.content.thickness || 1}
                  min={1}
                  max={8}
                  unit="px"
                  onChange={(v) => updateSectionContent(activeSection.id, { thickness: v })}
                />
                
                <div>
                  <label className="text-[11px] text-navy-400 mb-1.5 block">Line Style</label>
                  <div className="grid grid-cols-3 gap-1">
                    {['solid', 'dashed', 'dotted'].map((styleName) => (
                      <button
                        key={styleName}
                        onClick={() => updateSectionContent(activeSection.id, { style: styleName })}
                        className={`text-[10px] py-1 px-2 rounded border capitalize transition-smooth
                          ${activeSection.content.style === styleName
                            ? 'bg-accent/20 border-accent text-accent font-medium'
                            : 'border-white/5 text-navy-300 hover:bg-white/5'}`}
                      >
                        {styleName}
                      </button>
                    ))}
                  </div>
                </div>

                <ColorField
                  label="Line Color"
                  value={activeSection.content.color || '#e2e8f0'}
                  onChange={(v) => updateSectionContent(activeSection.id, { color: v })}
                />
              </div>
            )}

            {['header', 'summary', 'experience', 'education', 'skills', 'custom', 'text'].includes(activeSection.type) && (
              <p className="text-[11px] text-navy-400 italic">
                This section can be edited directly on the A4 canvas. Simply click and type!
              </p>
            )}
          </section>
        )}

        {/* Typography */}
        <section>
          <SectionTitle icon={Type} label="Typography" />
          
          <div className="space-y-3 mt-3">
            <div>
              <label className="text-[11px] text-navy-400 mb-1 block">Font Family</label>
              <select
                value={styles.fontFamily}
                onChange={(e) => updateStyles({ fontFamily: e.target.value })}
                className="w-full bg-navy-800/60 border border-white/5 rounded-md px-3 py-2 text-[13px] text-navy-100 outline-none focus:border-accent/40 transition-smooth"
              >
                {FONT_OPTIONS.map(f => (
                  <option key={f.value} value={f.value}>{f.label}</option>
                ))}
              </select>
            </div>

            <SliderField
              label="Body Font Size"
              value={styles.fontSize}
              min={8}
              max={14}
              unit="pt"
              onChange={(v) => updateStyles({ fontSize: v })}
            />

            <SliderField
              label="Heading Size"
              value={styles.headingSize}
              min={10}
              max={20}
              unit="pt"
              onChange={(v) => updateStyles({ headingSize: v })}
            />

            <SliderField
              label="Name Size"
              value={styles.nameSize}
              min={16}
              max={32}
              unit="pt"
              onChange={(v) => updateStyles({ nameSize: v })}
            />

            <SliderField
              label="Line Height"
              value={styles.lineHeight}
              min={1}
              max={2}
              step={0.1}
              onChange={(v) => updateStyles({ lineHeight: v })}
            />
          </div>
        </section>

        {/* Spacing */}
        <section>
          <SectionTitle icon={Maximize} label="Spacing" />
          <div className="space-y-3 mt-3">
            <SliderField
              label="Section Spacing"
              value={styles.sectionSpacing}
              min={8}
              max={32}
              unit="px"
              onChange={(v) => updateStyles({ sectionSpacing: v })}
            />
            <SliderField
              label="Page Margin"
              value={styles.margin}
              min={20}
              max={60}
              unit="px"
              onChange={(v) => updateStyles({ margin: v })}
            />
          </div>
        </section>

        {/* Colors */}
        <section>
          <SectionTitle icon={Palette} label="Color Theme" />
          <div className="grid grid-cols-4 gap-2 mt-3">
            {COLOR_PRESETS.map(preset => (
              <button
                key={preset.label}
                onClick={() => updateStyles({
                  accentColor: preset.accent,
                  headingColor: preset.heading,
                })}
                className={`group flex flex-col items-center gap-1.5 p-2 rounded-lg transition-smooth hover:bg-white/5
                  ${styles.accentColor === preset.accent ? 'bg-white/5 ring-1 ring-accent/30' : ''}`}
              >
                <div
                  className="w-6 h-6 rounded-full ring-2 ring-white/10 transition-smooth group-hover:scale-110"
                  style={{ background: preset.accent }}
                />
                <span className="text-[9px] text-navy-400">{preset.label}</span>
              </button>
            ))}
          </div>

          <div className="mt-3 space-y-2">
            <ColorField
              label="Accent Color"
              value={styles.accentColor}
              onChange={(v) => updateStyles({ accentColor: v })}
            />
            <ColorField
              label="Heading Color"
              value={styles.headingColor}
              onChange={(v) => updateStyles({ headingColor: v })}
            />
            <ColorField
              label="Text Color"
              value={styles.textColor}
              onChange={(v) => updateStyles({ textColor: v })}
            />
          </div>
        </section>

        {/* Reset */}
        <button
          onClick={() => updateStyles({
            fontFamily: 'Inter',
            fontSize: 10,
            headingSize: 14,
            nameSize: 22,
            lineHeight: 1.4,
            sectionSpacing: 16,
            accentColor: '#3B82F6',
            textColor: '#1a1a1a',
            headingColor: '#0F172A',
            margin: 40,
          })}
          className="btn-ghost w-full justify-center text-navy-400 hover:text-navy-200"
        >
          <RotateCcw size={13} />
          Reset to defaults
        </button>
      </div>
    </aside>
  );
}

function SectionTitle({ icon: Icon, label }) {
  return (
    <div className="flex items-center gap-2 text-navy-300">
      <Icon size={13} />
      <span className="text-[11px] font-semibold uppercase tracking-wider">{label}</span>
    </div>
  );
}

function SliderField({ label, value, min, max, step = 1, unit = '', onChange }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <label className="text-[11px] text-navy-400">{label}</label>
        <span className="text-[11px] text-navy-500 font-mono">
          {typeof value === 'number' ? (Number.isInteger(value) ? value : value.toFixed(1)) : value}{unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-1 bg-navy-700 rounded-full appearance-none cursor-pointer
          [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3
          [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-accent
          [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:transition-transform
          [&::-webkit-slider-thumb]:hover:scale-125"
      />
    </div>
  );
}

function ColorField({ label, value, onChange }) {
  return (
    <div className="flex items-center justify-between">
      <label className="text-[11px] text-navy-400">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-[72px] bg-navy-800/60 border border-white/5 rounded px-2 py-1 text-[11px] text-navy-200 font-mono outline-none focus:border-accent/40"
        />
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent"
        />
      </div>
    </div>
  );
}
