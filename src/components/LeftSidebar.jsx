import React from 'react';
import {
  FileText, AlignLeft, Briefcase, GraduationCap, Wrench,
  LayoutGrid, Minus, Space, Type, Plus
} from 'lucide-react';

const ELEMENT_GROUPS = [
  {
    label: 'CV Sections',
    items: [
      { type: 'header', label: 'Header', icon: FileText, description: 'Name & contact info' },
      { type: 'summary', label: 'Summary', icon: AlignLeft, description: 'Professional summary' },
      { type: 'experience', label: 'Experience', icon: Briefcase, description: 'Work history' },
      { type: 'education', label: 'Education', icon: GraduationCap, description: 'Academic background' },
      { type: 'skills', label: 'Skills', icon: Wrench, description: 'Technical & soft skills' },
      { type: 'custom', label: 'Custom Section', icon: LayoutGrid, description: 'Projects, certs, etc.' },
    ],
  },
  {
    label: 'Elements',
    items: [
      { type: 'divider', label: 'Divider', icon: Minus, description: 'Horizontal line' },
      { type: 'spacer', label: 'Spacer', icon: Space, description: 'Vertical spacing' },
      { type: 'text', label: 'Text Block', icon: Type, description: 'Free-form text' },
    ],
  },
];

export default function LeftSidebar({ addSection, sections }) {
  const existingTypes = sections.map(s => s.type);
  const singletonTypes = ['header', 'summary'];

  return (
    <aside className="w-[260px] h-full flex-shrink-0 glass flex flex-col no-print">
      {/* Header */}
      <div className="px-4 py-4 border-b border-white/5">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-accent/20 flex items-center justify-center">
            <FileText size={14} className="text-accent" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-navy-100">Elements</h2>
            <p className="text-[11px] text-navy-400">Drag or click to add</p>
          </div>
        </div>
      </div>

      {/* Element list */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-5">
        {ELEMENT_GROUPS.map(group => (
          <div key={group.label}>
            <h3 className="text-[10px] font-semibold uppercase tracking-wider text-navy-500 px-1 mb-2">
              {group.label}
            </h3>
            <div className="space-y-1">
              {group.items.map(item => {
                const Icon = item.icon;
                const isSingleton = singletonTypes.includes(item.type);
                const alreadyExists = isSingleton && existingTypes.includes(item.type);

                return (
                  <button
                    key={item.type}
                    onClick={() => !alreadyExists && addSection(item.type)}
                    disabled={alreadyExists}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-smooth group
                      ${alreadyExists
                        ? 'opacity-30 cursor-not-allowed'
                        : 'hover:bg-white/5 cursor-pointer active:scale-[0.98]'
                      }`}
                  >
                    <div className={`w-8 h-8 rounded-md flex items-center justify-center transition-smooth
                      ${alreadyExists ? 'bg-navy-800' : 'bg-navy-800 group-hover:bg-accent/15'}`}>
                      <Icon size={15} className={`transition-smooth
                        ${alreadyExists ? 'text-navy-600' : 'text-navy-400 group-hover:text-accent'}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] font-medium text-navy-200">{item.label}</div>
                      <div className="text-[11px] text-navy-500">{item.description}</div>
                    </div>
                    {!alreadyExists && (
                      <Plus size={14} className="text-navy-600 opacity-0 group-hover:opacity-100 transition-smooth" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}
