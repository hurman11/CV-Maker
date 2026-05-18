import { useState, useCallback, useEffect, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';

// Default CV sections for a new document
const createDefaultSections = () => [
  {
    id: uuidv4(),
    type: 'header',
    content: {
      name: '',
      title: '',
      email: '',
      phone: '',
      location: '',
      linkedin: '',
      website: '',
    },
  },
  {
    id: uuidv4(),
    type: 'summary',
    content: {
      text: '',
    },
  },
  {
    id: uuidv4(),
    type: 'experience',
    content: {
      items: [
        {
          id: uuidv4(),
          company: '',
          position: '',
          startDate: '',
          endDate: '',
          current: false,
          bullets: [''],
        },
      ],
    },
  },
  {
    id: uuidv4(),
    type: 'education',
    content: {
      items: [
        {
          id: uuidv4(),
          institution: '',
          degree: '',
          field: '',
          startDate: '',
          endDate: '',
          gpa: '',
        },
      ],
    },
  },
  {
    id: uuidv4(),
    type: 'skills',
    content: {
      categories: [
        { id: uuidv4(), name: '', skills: '' },
      ],
    },
  },
];

// Default styling settings
const defaultStyles = {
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
};

const STORAGE_KEY = 'craftcv-data';
const HISTORY_LIMIT = 50;

// Load from localStorage
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        sections: parsed.sections || createDefaultSections(),
        styles: { ...defaultStyles, ...parsed.styles },
      };
    }
  } catch (e) {
    console.error('Failed to load CV state:', e);
  }
  return {
    sections: createDefaultSections(),
    styles: { ...defaultStyles },
  };
}

// Save to localStorage
function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error('Failed to save CV state:', e);
  }
}

export function useCVStore() {
  const initialState = useRef(loadState());
  const [sections, setSections] = useState(initialState.current.sections);
  const [styles, setStyles] = useState(initialState.current.styles);
  const [selectedSection, setSelectedSection] = useState(null);

  // Undo/redo history
  const [history, setHistory] = useState([initialState.current.sections]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const skipHistoryRef = useRef(false);

  // Save to localStorage whenever state changes
  useEffect(() => {
    const timer = setTimeout(() => {
      saveState({ sections, styles });
    }, 300);
    return () => clearTimeout(timer);
  }, [sections, styles]);

  // Push to history
  const pushHistory = useCallback((newSections) => {
    if (skipHistoryRef.current) {
      skipHistoryRef.current = false;
      return;
    }
    setHistory(prev => {
      const trimmed = prev.slice(0, historyIndex + 1);
      const updated = [...trimmed, newSections].slice(-HISTORY_LIMIT);
      return updated;
    });
    setHistoryIndex(prev => Math.min(prev + 1, HISTORY_LIMIT - 1));
  }, [historyIndex]);

  // Update sections with history tracking
  const updateSections = useCallback((newSections) => {
    const result = typeof newSections === 'function' ? newSections(sections) : newSections;
    setSections(result);
    pushHistory(result);
  }, [sections, pushHistory]);

  // Undo
  const undo = useCallback(() => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      skipHistoryRef.current = true;
      setSections(history[newIndex]);
    }
  }, [history, historyIndex]);

  // Redo
  const redo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      skipHistoryRef.current = true;
      setSections(history[newIndex]);
    }
  }, [history, historyIndex]);

  // Update a specific section's content
  const updateSectionContent = useCallback((sectionId, content) => {
    updateSections(prev =>
      prev.map(s => s.id === sectionId ? { ...s, content: { ...s.content, ...content } } : s)
    );
  }, [updateSections]);

  // Add a new section
  const addSection = useCallback((type) => {
    const newSection = createSection(type);
    updateSections(prev => [...prev, newSection]);
    return newSection;
  }, [updateSections]);

  // Remove a section
  const removeSection = useCallback((sectionId) => {
    updateSections(prev => prev.filter(s => s.id !== sectionId));
    if (selectedSection === sectionId) setSelectedSection(null);
  }, [updateSections, selectedSection]);

  // Reorder sections (for drag & drop)
  const reorderSections = useCallback((oldIndex, newIndex) => {
    updateSections(prev => {
      const items = [...prev];
      const [removed] = items.splice(oldIndex, 1);
      items.splice(newIndex, 0, removed);
      return items;
    });
  }, [updateSections]);

  // Update styles
  const updateStyles = useCallback((newStyles) => {
    setStyles(prev => ({ ...prev, ...newStyles }));
  }, []);

  // Reset CV
  const resetCV = useCallback(() => {
    const fresh = createDefaultSections();
    setSections(fresh);
    setStyles({ ...defaultStyles });
    setSelectedSection(null);
    setHistory([fresh]);
    setHistoryIndex(0);
  }, []);

  // Get plain text for AI analysis
  const getPlainText = useCallback(() => {
    return sections.map(section => {
      switch (section.type) {
        case 'header':
          return `Name: ${section.content.name}\nTitle: ${section.content.title}\nEmail: ${section.content.email}\nPhone: ${section.content.phone}\nLocation: ${section.content.location}`;
        case 'summary':
          return `Summary:\n${section.content.text}`;
        case 'experience':
          return `Experience:\n${(section.content.items || []).map(item =>
            `${item.position} at ${item.company} (${item.startDate} - ${item.current ? 'Present' : item.endDate})\n${item.bullets.filter(Boolean).map(b => `• ${b}`).join('\n')}`
          ).join('\n\n')}`;
        case 'education':
          return `Education:\n${(section.content.items || []).map(item =>
            `${item.degree} in ${item.field} — ${item.institution} (${item.startDate} - ${item.endDate})${item.gpa ? ` GPA: ${item.gpa}` : ''}`
          ).join('\n')}`;
        case 'skills':
          return `Skills:\n${(section.content.categories || []).map(cat =>
            `${cat.name}: ${cat.skills}`
          ).join('\n')}`;
        case 'custom':
          return `${section.content.title || 'Custom Section'}:\n${section.content.text || ''}`;
        case 'divider':
          return '---';
        case 'spacer':
          return '';
        case 'text':
          return section.content.text || '';
        default:
          return '';
      }
    }).join('\n\n');
  }, [sections]);

  // Load a saved CV
  const loadCV = useCallback((data) => {
    if (data.sections) {
      setSections(data.sections);
      setHistory([data.sections]);
      setHistoryIndex(0);
    }
    if (data.styles) {
      setStyles(prev => ({ ...prev, ...data.styles }));
    }
  }, []);

  return {
    sections,
    styles,
    selectedSection,
    setSelectedSection,
    updateSections,
    updateSectionContent,
    addSection,
    removeSection,
    reorderSections,
    updateStyles,
    resetCV,
    undo,
    redo,
    canUndo: historyIndex > 0,
    canRedo: historyIndex < history.length - 1,
    getPlainText,
    loadCV,
  };
}

// Factory function for new sections
function createSection(type) {
  const id = uuidv4();
  switch (type) {
    case 'header':
      return { id, type, content: { name: '', title: '', email: '', phone: '', location: '', linkedin: '', website: '' } };
    case 'summary':
      return { id, type, content: { text: '' } };
    case 'experience':
      return { id, type, content: { items: [{ id: uuidv4(), company: '', position: '', startDate: '', endDate: '', current: false, bullets: [''] }] } };
    case 'education':
      return { id, type, content: { items: [{ id: uuidv4(), institution: '', degree: '', field: '', startDate: '', endDate: '', gpa: '' }] } };
    case 'skills':
      return { id, type, content: { categories: [{ id: uuidv4(), name: '', skills: '' }] } };
    case 'custom':
      return { id, type, content: { title: '', text: '' } };
    case 'divider':
      return { id, type, content: { style: 'solid', color: '#e2e8f0', thickness: 1 } };
    case 'spacer':
      return { id, type, content: { height: 16 } };
    case 'text':
      return { id, type, content: { text: '' } };
    default:
      return { id, type: 'text', content: { text: '' } };
  }
}
