import React, { useCallback } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Trash2, FileText } from 'lucide-react';

import {
  HeaderSection,
  SummarySection,
  ExperienceSection,
  EducationSection,
  SkillsSection,
  CustomSection,
  DividerSection,
  SpacerSection,
  TextSection,
} from './CVSections';

const SECTION_LABELS = {
  header: 'Header',
  summary: 'Summary',
  experience: 'Experience',
  education: 'Education',
  skills: 'Skills',
  custom: 'Custom Section',
  divider: 'Divider',
  spacer: 'Spacer',
  text: 'Text Block',
};

function SortableSection({ section, styles, onUpdate, onRemove, selected, onSelect, tips }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: section.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 50 : 'auto',
  };

  const sectionTip = tips?.find(t => t.sectionType === section.type);

  const renderSection = () => {
    const props = {
      content: section.content,
      onChange: (content) => onUpdate(section.id, content),
      styles,
    };

    switch (section.type) {
      case 'header': return <HeaderSection {...props} />;
      case 'summary': return <SummarySection {...props} />;
      case 'experience': return <ExperienceSection {...props} />;
      case 'education': return <EducationSection {...props} />;
      case 'skills': return <SkillsSection {...props} />;
      case 'custom': return <CustomSection {...props} />;
      case 'divider': return <DividerSection {...props} />;
      case 'spacer': return <SpacerSection {...props} />;
      case 'text': return <TextSection {...props} />;
      default: return null;
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`section-wrapper group relative ${selected ? 'ring-2 ring-blue-400/30 rounded' : ''}`}
      onClick={(e) => { e.stopPropagation(); onSelect(section.id); }}
    >
      {/* Drag handle + controls */}
      <div className="absolute -left-7 top-0 flex flex-col items-center gap-0.5 drag-handle">
        <button
          {...attributes}
          {...listeners}
          className="p-0.5 rounded hover:bg-blue-500/10 cursor-grab active:cursor-grabbing"
          title="Drag to reorder"
        >
          <GripVertical size={14} className="text-gray-400" />
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); onRemove(section.id); }}
          className="p-0.5 rounded hover:bg-red-500/10"
          title="Delete section"
        >
          <Trash2 size={12} className="text-red-400" />
        </button>
      </div>

      {/* Inline tip badge */}
      {sectionTip && sectionTip.status !== 'pass' && (
        <div className={`absolute right-0 -top-1 z-10 inline-tip
          ${sectionTip.status === 'warn' ? 'text-amber-500' : 'text-red-400'}`}>
          <div className="group/tip relative cursor-help">
            <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-medium
              ${sectionTip.status === 'warn'
                ? 'bg-amber-500/10 border border-amber-500/20'
                : 'bg-red-500/10 border border-red-500/20'
              }`}>
              {sectionTip.status === 'warn' ? '⚠' : '✗'}
            </span>
            <div className="absolute right-0 top-full mt-1 hidden group-hover/tip:block z-50">
              <div className={`text-[10px] px-2 py-1.5 rounded-lg whitespace-nowrap shadow-lg
                ${sectionTip.status === 'warn'
                  ? 'bg-amber-950 text-amber-200 border border-amber-500/20'
                  : 'bg-red-950 text-red-200 border border-red-500/20'
                }`}>
                {sectionTip.tip}
              </div>
            </div>
          </div>
        </div>
      )}

      {renderSection()}
    </div>
  );
}

export default function CVCanvas({
  sections,
  styles,
  updateSectionContent,
  removeSection,
  reorderSections,
  selectedSection,
  setSelectedSection,
  scoringTips,
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = useCallback((event) => {
    const { active, over } = event;
    if (active.id !== over?.id) {
      const oldIndex = sections.findIndex(s => s.id === active.id);
      const newIndex = sections.findIndex(s => s.id === over.id);
      reorderSections(oldIndex, newIndex);
    }
  }, [sections, reorderSections]);

  const isEmpty = sections.length === 0;

  return (
    <div className="flex-1 overflow-auto flex justify-center py-8 px-4" style={{ background: 'linear-gradient(180deg, #0c1322 0%, #0F172A 100%)' }}>
      <div
        id="cv-canvas-export"
        className="cv-canvas relative"
        style={{
          fontFamily: styles.fontFamily,
          padding: `${styles.margin}px`,
        }}
        onClick={() => setSelectedSection(null)}
      >
        {isEmpty ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-300 select-none">
            <div className="w-20 h-20 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
              <FileText size={36} className="text-gray-300" />
            </div>
            <p className="text-lg font-medium text-gray-400 mb-1">Start building your CV</p>
            <p className="text-sm text-gray-400">Add sections from the left panel</p>
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={sections.map(s => s.id)}
              strategy={verticalListSortingStrategy}
            >
              <div
                className="space-y-0"
                style={{ display: 'flex', flexDirection: 'column', gap: `${styles.sectionSpacing}px` }}
              >
                {sections.map(section => (
                  <SortableSection
                    key={section.id}
                    section={section}
                    styles={styles}
                    onUpdate={updateSectionContent}
                    onRemove={removeSection}
                    selected={selectedSection === section.id}
                    onSelect={setSelectedSection}
                    tips={scoringTips}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </div>
    </div>
  );
}
