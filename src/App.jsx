import React, { useEffect, useCallback } from 'react';
import { useCVStore } from './store/cvStore';
import { useScoringTips } from './components/ScorePanel';
import Toolbar from './components/Toolbar';
import LeftSidebar from './components/LeftSidebar';
import RightSidebar from './components/RightSidebar';
import CVCanvas from './components/CVCanvas';
import ScorePanel from './components/ScorePanel';
import AIPanel from './components/AIPanel';

export default function App() {
  const store = useCVStore();
  const [scoreCollapsed, setScoreCollapsed] = React.useState(true);
  const scoringTips = useScoringTips(store.sections);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Undo: Ctrl+Z
      if (e.ctrlKey && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        store.undo();
      }
      // Redo: Ctrl+Y or Ctrl+Shift+Z
      if ((e.ctrlKey && e.key === 'y') || (e.ctrlKey && e.shiftKey && e.key === 'z')) {
        e.preventDefault();
        store.redo();
      }
      // Delete: Delete/Backspace when section selected (not in contenteditable)
      if ((e.key === 'Delete' || e.key === 'Backspace') && store.selectedSection) {
        const active = document.activeElement;
        const isEditing = active?.isContentEditable || active?.tagName === 'INPUT' || active?.tagName === 'TEXTAREA';
        if (!isEditing) {
          e.preventDefault();
          store.removeSection(store.selectedSection);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [store]);

  // Handle AI suggestion acceptance with robust fuzzy matching
  const handleApplySuggestion = useCallback((suggestion) => {
    const sectionType = suggestion.section;
    const section = store.sections.find(s => s.type === sectionType);
    
    if (!section || !suggestion.before || !suggestion.after) return;

    // Helper to clean up strings for robust comparison
    const cleanStr = (str) => {
      if (!str) return '';
      return str
        .replace(/^[•\-\*\s]+/, '') // Remove leading bullets, hyphens, stars, spaces
        .replace(/\s+/g, ' ')      // Normalize whitespace
        .trim()
        .toLowerCase();
    };

    const targetBeforeClean = cleanStr(suggestion.before);
    const targetAfterClean = suggestion.after.replace(/^[•\-\*\s]+/, '').trim(); // Preserve casing but strip bullets

    if (sectionType === 'summary') {
      const currentText = section.content.text || '';
      const currentClean = cleanStr(currentText);

      if (currentClean.includes(targetBeforeClean)) {
        // Find exact start index in original case string to replace it cleanly
        const idx = currentText.toLowerCase().indexOf(suggestion.before.toLowerCase().trim());
        if (idx !== -1) {
          const originalSnippet = currentText.substring(idx, idx + suggestion.before.trim().length);
          store.updateSectionContent(section.id, {
            text: currentText.replace(originalSnippet, targetAfterClean),
          });
        } else {
          // Fallback simple replace
          store.updateSectionContent(section.id, {
            text: targetAfterClean,
          });
        }
      } else {
        // Fallback: Overwrite the entire summary since summary is a single block
        store.updateSectionContent(section.id, {
          text: targetAfterClean,
        });
      }
    } else if (sectionType === 'experience') {
      const items = [...(section.content.items || [])];
      let updated = false;

      // First pass: try exact clean match
      for (let i = 0; i < items.length; i++) {
        const bullets = [...(items[i].bullets || [])];
        for (let j = 0; j < bullets.length; j++) {
          if (cleanStr(bullets[j]).includes(targetBeforeClean)) {
            bullets[j] = bullets[j].replace(new RegExp(escapeRegExp(suggestion.before.trim()), 'i'), targetAfterClean);
            // If the regex replace failed to change it, just overwrite the bullet
            if (cleanStr(bullets[j]).includes(targetBeforeClean) || bullets[j] === items[i].bullets[j]) {
              bullets[j] = targetAfterClean;
            }
            items[i] = { ...items[i], bullets };
            updated = true;
            break;
          }
        }
        if (updated) break;
      }

      // Second pass: fallback to closest matching bullet based on substring index or first bullet
      if (!updated && items.length > 0) {
        let bestMatch = { itemIndex: 0, bulletIndex: 0, score: 0 };
        for (let i = 0; i < items.length; i++) {
          const bullets = items[i].bullets || [];
          for (let j = 0; j < bullets.length; j++) {
            const bClean = cleanStr(bullets[j]);
            // Simple overlap score
            let overlap = 0;
            if (bClean.includes(targetBeforeClean) || targetBeforeClean.includes(bClean)) {
              overlap = 100;
            } else {
              // Word overlap count
              const wordsBefore = new Set(targetBeforeClean.split(' '));
              const wordsBullet = bClean.split(' ');
              const matches = wordsBullet.filter(w => wordsBefore.has(w)).length;
              overlap = matches / Math.max(wordsBefore.size, 1);
            }
            if (overlap > bestMatch.score) {
              bestMatch = { itemIndex: i, bulletIndex: j, score: overlap };
            }
          }
        }

        if (bestMatch.score > 0) {
          const { itemIndex, bulletIndex } = bestMatch;
          const bullets = [...(items[itemIndex].bullets || [])];
          bullets[bulletIndex] = targetAfterClean;
          items[itemIndex] = { ...items[itemIndex], bullets };
          updated = true;
        }
      }

      if (updated) {
        store.updateSectionContent(section.id, { items });
      }
    } else if (sectionType === 'skills') {
      const categories = [...(section.content.categories || [])];
      let updated = false;

      for (let i = 0; i < categories.length; i++) {
        if (cleanStr(categories[i].skills).includes(targetBeforeClean)) {
          categories[i] = {
            ...categories[i],
            skills: categories[i].skills.replace(new RegExp(escapeRegExp(suggestion.before.trim()), 'i'), targetAfterClean),
          };
          updated = true;
          break;
        }
      }

      if (!updated && categories.length > 0) {
        // Fallback: replace the first categories' skills
        categories[0] = { ...categories[0], skills: targetAfterClean };
        updated = true;
      }

      if (updated) {
        store.updateSectionContent(section.id, { categories });
      }
    } else if (sectionType === 'header') {
      // For header, check all header text fields
      const content = { ...section.content };
      let updated = false;
      
      const fields = ['name', 'title', 'email', 'phone', 'location', 'linkedin', 'website'];
      for (const field of fields) {
        if (cleanStr(content[field]).includes(targetBeforeClean) || targetBeforeClean.includes(cleanStr(content[field]))) {
          content[field] = targetAfterClean;
          updated = true;
          break;
        }
      }
      
      if (!updated) {
        // Match by field name if before is a field name or overwrite title
        content.title = targetAfterClean;
        updated = true;
      }

      if (updated) {
        store.updateSectionContent(section.id, content);
      }
    } else if (sectionType === 'custom') {
      const currentText = section.content.text || '';
      if (cleanStr(currentText).includes(targetBeforeClean)) {
        store.updateSectionContent(section.id, {
          text: currentText.replace(new RegExp(escapeRegExp(suggestion.before.trim()), 'i'), targetAfterClean),
        });
      } else {
        store.updateSectionContent(section.id, {
          text: targetAfterClean,
        });
      }
    }
  }, [store]);

  // Helper to escape regex special characters
  function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  return (
    <div className="h-screen flex flex-col bg-navy-950">
      {/* Top toolbar */}
      <Toolbar
        undo={store.undo}
        redo={store.redo}
        canUndo={store.canUndo}
        canRedo={store.canRedo}
        sections={store.sections}
        styles={store.styles}
        loadCV={store.loadCV}
        resetCV={store.resetCV}
      />

      {/* Main layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left sidebar: Elements */}
        <LeftSidebar
          addSection={store.addSection}
          sections={store.sections}
        />

        {/* Center: CV Canvas */}
        <CVCanvas
          sections={store.sections}
          styles={store.styles}
          updateSectionContent={store.updateSectionContent}
          removeSection={store.removeSection}
          reorderSections={store.reorderSections}
          selectedSection={store.selectedSection}
          setSelectedSection={store.setSelectedSection}
          scoringTips={scoringTips}
        />

        {/* Right sidebar: Styling */}
        <RightSidebar
          styles={store.styles}
          updateStyles={store.updateStyles}
          selectedSection={store.selectedSection}
          sections={store.sections}
          updateSectionContent={store.updateSectionContent}
        />

        {/* Score panel */}
        <ScorePanel
          sections={store.sections}
          collapsed={scoreCollapsed}
          onToggle={() => setScoreCollapsed(prev => !prev)}
        />
      </div>

      {/* AI floating panel */}
      <AIPanel
        cvContent={store.getPlainText()}
        sections={store.sections}
        onApplySuggestion={handleApplySuggestion}
      />

      {/* iOS Liquid display watermark */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-20 pointer-events-none no-print">
        <div className="liquid-pill flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-navy-900/90 border border-white/10 backdrop-blur-xl shadow-2xl pointer-events-auto select-none">
          <div className="w-1.5 h-1.5 rounded-full bg-accent shadow-[0_0_8px_rgba(59,130,246,0.8)] animate-pulse-glow" />
          <span className="text-[10px] tracking-wider uppercase font-semibold text-navy-300">
            Made by <span className="text-white font-bold">Art</span>
          </span>
        </div>
      </div>
    </div>
  );
}
