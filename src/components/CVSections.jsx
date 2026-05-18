import React, { useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import {
  Mail, Phone, MapPin, Globe, Link, Plus, Trash2, GripVertical
} from 'lucide-react';

/* ===== HEADER SECTION ===== */
export function HeaderSection({ content, onChange, styles }) {
  const update = (field, value) => onChange({ ...content, [field]: value });

  return (
    <div className="text-center" style={{ padding: `0 0 ${styles.sectionSpacing / 2}px 0` }}>
      <div
        contentEditable
        suppressContentEditableWarning
        data-placeholder="Your Full Name"
        onBlur={(e) => update('name', e.currentTarget.textContent)}
        className="font-bold outline-none"
        style={{
          fontSize: `${styles.nameSize}pt`,
          color: styles.headingColor,
          lineHeight: 1.2,
        }}
        dangerouslySetInnerHTML={{ __html: content.name || '' }}
      />
      <div
        contentEditable
        suppressContentEditableWarning
        data-placeholder="Professional Title"
        onBlur={(e) => update('title', e.currentTarget.textContent)}
        className="outline-none mt-1"
        style={{
          fontSize: `${styles.fontSize + 1}pt`,
          color: styles.accentColor,
          fontWeight: 500,
        }}
        dangerouslySetInnerHTML={{ __html: content.title || '' }}
      />
      <div className="flex items-center justify-center gap-4 mt-2 flex-wrap" style={{ fontSize: `${styles.fontSize - 1}pt`, color: '#64748b' }}>
        {[
          { icon: Mail, field: 'email', placeholder: 'email@example.com' },
          { icon: Phone, field: 'phone', placeholder: '+1 234 567 890' },
          { icon: MapPin, field: 'location', placeholder: 'City, Country' },
          { icon: Link, field: 'linkedin', placeholder: 'linkedin.com/in/you' },
          { icon: Globe, field: 'website', placeholder: 'yoursite.com' },
        ].map(({ icon: Icon, field, placeholder }) => (
          <span key={field} className="flex items-center gap-1 whitespace-nowrap">
            <Icon size={11} style={{ color: styles.accentColor }} />
            <span
              contentEditable
              suppressContentEditableWarning
              data-placeholder={placeholder}
              onBlur={(e) => update(field, e.currentTarget.textContent)}
              className="outline-none"
              dangerouslySetInnerHTML={{ __html: content[field] || '' }}
            />
          </span>
        ))}
      </div>
    </div>
  );
}

/* ===== SUMMARY SECTION ===== */
export function SummarySection({ content, onChange, styles }) {
  return (
    <div>
      <SectionHeading title="Professional Summary" styles={styles} />
      <div
        contentEditable
        suppressContentEditableWarning
        data-placeholder="Write a compelling 2-3 sentence overview of your expertise, career highlights, and what you bring to the table..."
        onBlur={(e) => onChange({ text: e.currentTarget.textContent })}
        className="outline-none"
        style={{
          fontSize: `${styles.fontSize}pt`,
          lineHeight: styles.lineHeight,
          color: styles.textColor,
        }}
        dangerouslySetInnerHTML={{ __html: content.text || '' }}
      />
    </div>
  );
}

/* ===== EXPERIENCE SECTION ===== */
export function ExperienceSection({ content, onChange, styles }) {
  const items = content.items || [];

  const updateItem = (index, updates) => {
    const newItems = items.map((item, i) =>
      i === index ? { ...item, ...updates } : item
    );
    onChange({ items: newItems });
  };

  const addItem = () => {
    onChange({
      items: [...items, {
        id: uuidv4(),
        company: '', position: '', startDate: '', endDate: '',
        current: false, bullets: [''],
      }],
    });
  };

  const removeItem = (index) => {
    onChange({ items: items.filter((_, i) => i !== index) });
  };

  const addBullet = (itemIndex) => {
    const newItems = [...items];
    newItems[itemIndex] = {
      ...newItems[itemIndex],
      bullets: [...newItems[itemIndex].bullets, ''],
    };
    onChange({ items: newItems });
  };

  const updateBullet = (itemIndex, bulletIndex, value) => {
    const newItems = [...items];
    const newBullets = [...newItems[itemIndex].bullets];
    newBullets[bulletIndex] = value;
    newItems[itemIndex] = { ...newItems[itemIndex], bullets: newBullets };
    onChange({ items: newItems });
  };

  const removeBullet = (itemIndex, bulletIndex) => {
    const newItems = [...items];
    newItems[itemIndex] = {
      ...newItems[itemIndex],
      bullets: newItems[itemIndex].bullets.filter((_, i) => i !== bulletIndex),
    };
    onChange({ items: newItems });
  };

  return (
    <div>
      <SectionHeading title="Experience" styles={styles} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: `${styles.sectionSpacing * 0.6}px` }}>
        {items.map((item, idx) => (
          <div key={item.id} className="group/exp relative">
            {/* Position & Company */}
            <div className="flex items-baseline justify-between gap-2">
              <div className="flex-1">
                <span
                  contentEditable
                  suppressContentEditableWarning
                  data-placeholder="Position Title"
                  onBlur={(e) => updateItem(idx, { position: e.currentTarget.textContent })}
                  className="font-semibold outline-none"
                  style={{ fontSize: `${styles.fontSize + 1}pt`, color: styles.headingColor }}
                  dangerouslySetInnerHTML={{ __html: item.position || '' }}
                />
                <span className="mx-1.5" style={{ color: '#94a3b8' }}>at</span>
                <span
                  contentEditable
                  suppressContentEditableWarning
                  data-placeholder="Company Name"
                  onBlur={(e) => updateItem(idx, { company: e.currentTarget.textContent })}
                  className="outline-none"
                  style={{ fontSize: `${styles.fontSize + 1}pt`, color: styles.accentColor, fontWeight: 500 }}
                  dangerouslySetInnerHTML={{ __html: item.company || '' }}
                />
              </div>
              <div className="flex items-center gap-1 text-[9pt]" style={{ color: '#94a3b8', flexShrink: 0 }}>
                <span
                  contentEditable
                  suppressContentEditableWarning
                  data-placeholder="Start"
                  onBlur={(e) => updateItem(idx, { startDate: e.currentTarget.textContent })}
                  className="outline-none"
                  dangerouslySetInnerHTML={{ __html: item.startDate || '' }}
                />
                <span>–</span>
                <span
                  contentEditable
                  suppressContentEditableWarning
                  data-placeholder="End"
                  onBlur={(e) => updateItem(idx, { endDate: e.currentTarget.textContent })}
                  className="outline-none"
                  dangerouslySetInnerHTML={{ __html: item.current ? 'Present' : (item.endDate || '') }}
                />
              </div>
            </div>
            {/* Bullets */}
            <ul className="mt-1 space-y-0.5" style={{ fontSize: `${styles.fontSize}pt`, lineHeight: styles.lineHeight, color: styles.textColor }}>
              {item.bullets.map((bullet, bi) => (
                <li key={bi} className="flex items-start gap-1.5 group/bullet">
                  <span className="mt-[0.4em] flex-shrink-0" style={{ color: styles.accentColor }}>•</span>
                  <span
                    contentEditable
                    suppressContentEditableWarning
                    data-placeholder="Describe your achievement..."
                    onBlur={(e) => updateBullet(idx, bi, e.currentTarget.textContent)}
                    className="outline-none flex-1"
                    dangerouslySetInnerHTML={{ __html: bullet || '' }}
                  />
                  {item.bullets.length > 1 && (
                    <button
                      onClick={() => removeBullet(idx, bi)}
                      className="opacity-0 group-hover/bullet:opacity-40 hover:!opacity-100 transition-smooth mt-0.5 flex-shrink-0"
                    >
                      <Trash2 size={11} className="text-red-400" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
            {/* Controls */}
            <div className="flex items-center gap-2 mt-1 opacity-0 group-hover/exp:opacity-100 transition-smooth">
              <button onClick={() => addBullet(idx)} className="flex items-center gap-1 text-[9pt] text-blue-400 hover:text-blue-300">
                <Plus size={10} /> Add bullet
              </button>
              {items.length > 1 && (
                <button onClick={() => removeItem(idx)} className="flex items-center gap-1 text-[9pt] text-red-400 hover:text-red-300">
                  <Trash2 size={10} /> Remove role
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
      <button
        onClick={addItem}
        className="flex items-center gap-1.5 mt-2 text-[9pt] hover:text-blue-400 transition-smooth"
        style={{ color: styles.accentColor }}
      >
        <Plus size={12} /> Add Experience
      </button>
    </div>
  );
}

/* ===== EDUCATION SECTION ===== */
export function EducationSection({ content, onChange, styles }) {
  const items = content.items || [];

  const updateItem = (index, updates) => {
    const newItems = items.map((item, i) =>
      i === index ? { ...item, ...updates } : item
    );
    onChange({ items: newItems });
  };

  const addItem = () => {
    onChange({
      items: [...items, {
        id: uuidv4(),
        institution: '', degree: '', field: '', startDate: '', endDate: '', gpa: '',
      }],
    });
  };

  const removeItem = (index) => {
    onChange({ items: items.filter((_, i) => i !== index) });
  };

  return (
    <div>
      <SectionHeading title="Education" styles={styles} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: `${styles.sectionSpacing * 0.5}px` }}>
        {items.map((item, idx) => (
          <div key={item.id} className="group/edu relative">
            <div className="flex items-baseline justify-between gap-2">
              <div className="flex-1">
                <span
                  contentEditable
                  suppressContentEditableWarning
                  data-placeholder="Degree"
                  onBlur={(e) => updateItem(idx, { degree: e.currentTarget.textContent })}
                  className="font-semibold outline-none"
                  style={{ fontSize: `${styles.fontSize + 1}pt`, color: styles.headingColor }}
                  dangerouslySetInnerHTML={{ __html: item.degree || '' }}
                />
                {' '}
                <span className="mx-0.5" style={{ color: '#94a3b8' }}>in</span>
                {' '}
                <span
                  contentEditable
                  suppressContentEditableWarning
                  data-placeholder="Field of Study"
                  onBlur={(e) => updateItem(idx, { field: e.currentTarget.textContent })}
                  className="outline-none"
                  style={{ fontSize: `${styles.fontSize + 1}pt`, color: styles.textColor }}
                  dangerouslySetInnerHTML={{ __html: item.field || '' }}
                />
              </div>
              <div className="flex items-center gap-1 text-[9pt]" style={{ color: '#94a3b8', flexShrink: 0 }}>
                <span
                  contentEditable
                  suppressContentEditableWarning
                  data-placeholder="Start"
                  onBlur={(e) => updateItem(idx, { startDate: e.currentTarget.textContent })}
                  className="outline-none"
                  dangerouslySetInnerHTML={{ __html: item.startDate || '' }}
                />
                <span>–</span>
                <span
                  contentEditable
                  suppressContentEditableWarning
                  data-placeholder="End"
                  onBlur={(e) => updateItem(idx, { endDate: e.currentTarget.textContent })}
                  className="outline-none"
                  dangerouslySetInnerHTML={{ __html: item.endDate || '' }}
                />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span
                contentEditable
                suppressContentEditableWarning
                data-placeholder="Institution Name"
                onBlur={(e) => updateItem(idx, { institution: e.currentTarget.textContent })}
                className="outline-none"
                style={{ fontSize: `${styles.fontSize}pt`, color: styles.accentColor, fontWeight: 500 }}
                dangerouslySetInnerHTML={{ __html: item.institution || '' }}
              />
              {(item.gpa || true) && (
                <span className="flex items-center gap-1 text-[9pt]" style={{ color: '#94a3b8' }}>
                  <span>GPA:</span>
                  <span
                    contentEditable
                    suppressContentEditableWarning
                    data-placeholder="—"
                    onBlur={(e) => updateItem(idx, { gpa: e.currentTarget.textContent })}
                    className="outline-none"
                    dangerouslySetInnerHTML={{ __html: item.gpa || '' }}
                  />
                </span>
              )}
            </div>
            {items.length > 1 && (
              <button
                onClick={() => removeItem(idx)}
                className="opacity-0 group-hover/edu:opacity-100 transition-smooth flex items-center gap-1 mt-1 text-[9pt] text-red-400 hover:text-red-300"
              >
                <Trash2 size={10} /> Remove
              </button>
            )}
          </div>
        ))}
      </div>
      <button
        onClick={addItem}
        className="flex items-center gap-1.5 mt-2 text-[9pt] hover:text-blue-400 transition-smooth"
        style={{ color: styles.accentColor }}
      >
        <Plus size={12} /> Add Education
      </button>
    </div>
  );
}

/* ===== SKILLS SECTION ===== */
export function SkillsSection({ content, onChange, styles }) {
  const categories = content.categories || [];

  const updateCategory = (index, updates) => {
    const newCats = categories.map((cat, i) =>
      i === index ? { ...cat, ...updates } : cat
    );
    onChange({ categories: newCats });
  };

  const addCategory = () => {
    onChange({
      categories: [...categories, { id: uuidv4(), name: '', skills: '' }],
    });
  };

  const removeCategory = (index) => {
    onChange({ categories: categories.filter((_, i) => i !== index) });
  };

  return (
    <div>
      <SectionHeading title="Skills" styles={styles} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: `${styles.sectionSpacing * 0.3}px` }}>
        {categories.map((cat, idx) => (
          <div key={cat.id} className="flex items-start gap-2 group/skill">
            <span
              contentEditable
              suppressContentEditableWarning
              data-placeholder="Category"
              onBlur={(e) => updateCategory(idx, { name: e.currentTarget.textContent })}
              className="font-semibold outline-none flex-shrink-0"
              style={{ fontSize: `${styles.fontSize}pt`, color: styles.headingColor, minWidth: 80 }}
              dangerouslySetInnerHTML={{ __html: cat.name || '' }}
            />
            <span style={{ color: '#94a3b8' }}>:</span>
            <span
              contentEditable
              suppressContentEditableWarning
              data-placeholder="Skill 1, Skill 2, Skill 3..."
              onBlur={(e) => updateCategory(idx, { skills: e.currentTarget.textContent })}
              className="outline-none flex-1"
              style={{ fontSize: `${styles.fontSize}pt`, lineHeight: styles.lineHeight, color: styles.textColor }}
              dangerouslySetInnerHTML={{ __html: cat.skills || '' }}
            />
            {categories.length > 1 && (
              <button
                onClick={() => removeCategory(idx)}
                className="opacity-0 group-hover/skill:opacity-40 hover:!opacity-100 transition-smooth flex-shrink-0 mt-0.5"
              >
                <Trash2 size={11} className="text-red-400" />
              </button>
            )}
          </div>
        ))}
      </div>
      <button
        onClick={addCategory}
        className="flex items-center gap-1.5 mt-2 text-[9pt] hover:text-blue-400 transition-smooth"
        style={{ color: styles.accentColor }}
      >
        <Plus size={12} /> Add Category
      </button>
    </div>
  );
}

/* ===== CUSTOM SECTION ===== */
export function CustomSection({ content, onChange, styles }) {
  return (
    <div>
      <div
        contentEditable
        suppressContentEditableWarning
        data-placeholder="Section Title"
        onBlur={(e) => onChange({ ...content, title: e.currentTarget.textContent })}
        className="font-bold outline-none border-b-2 pb-1 mb-2"
        style={{
          fontSize: `${styles.headingSize}pt`,
          color: styles.headingColor,
          borderColor: styles.accentColor,
        }}
        dangerouslySetInnerHTML={{ __html: content.title || '' }}
      />
      <div
        contentEditable
        suppressContentEditableWarning
        data-placeholder="Add your content here..."
        onBlur={(e) => onChange({ ...content, text: e.currentTarget.textContent })}
        className="outline-none"
        style={{
          fontSize: `${styles.fontSize}pt`,
          lineHeight: styles.lineHeight,
          color: styles.textColor,
        }}
        dangerouslySetInnerHTML={{ __html: content.text || '' }}
      />
    </div>
  );
}

/* ===== DIVIDER ===== */
export function DividerSection({ content, styles }) {
  return (
    <hr
      style={{
        border: 'none',
        borderTop: `${content.thickness || 1}px ${content.style || 'solid'} ${content.color || '#e2e8f0'}`,
        margin: `${styles.sectionSpacing / 3}px 0`,
      }}
    />
  );
}

/* ===== SPACER ===== */
export function SpacerSection({ content }) {
  return <div style={{ height: `${content.height || 16}px` }} />;
}

/* ===== TEXT BLOCK ===== */
export function TextSection({ content, onChange, styles }) {
  return (
    <div
      contentEditable
      suppressContentEditableWarning
      data-placeholder="Type your text here..."
      onBlur={(e) => onChange({ text: e.currentTarget.textContent })}
      className="outline-none"
      style={{
        fontSize: `${styles.fontSize}pt`,
        lineHeight: styles.lineHeight,
        color: styles.textColor,
      }}
      dangerouslySetInnerHTML={{ __html: content.text || '' }}
    />
  );
}

/* ===== SECTION HEADING ===== */
function SectionHeading({ title, styles }) {
  return (
    <h3
      className="font-bold border-b-2 pb-1 mb-2"
      style={{
        fontSize: `${styles.headingSize}pt`,
        color: styles.headingColor,
        borderColor: styles.accentColor,
      }}
    >
      {title}
    </h3>
  );
}
