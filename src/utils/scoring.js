// CV Quality Scoring Engine
// Analyzes CV content and produces a 0-100 score with detailed checklist

const ACTION_VERBS = [
  'achieved', 'accomplished', 'administered', 'advanced', 'analyzed', 'built',
  'collaborated', 'conceived', 'conducted', 'coordinated', 'created', 'decreased',
  'delivered', 'designed', 'developed', 'directed', 'drove', 'eliminated',
  'engineered', 'established', 'evaluated', 'exceeded', 'executed', 'expanded',
  'generated', 'grew', 'identified', 'implemented', 'improved', 'increased',
  'influenced', 'initiated', 'introduced', 'launched', 'led', 'leveraged',
  'managed', 'maximized', 'mentored', 'modernized', 'negotiated', 'optimized',
  'orchestrated', 'oversaw', 'partnered', 'pioneered', 'planned', 'produced',
  'promoted', 'reduced', 'redesigned', 'resolved', 'revamped', 'scaled',
  'simplified', 'spearheaded', 'streamlined', 'strengthened', 'supervised',
  'surpassed', 'transformed', 'unified', 'upgraded',
];

const QUANTIFIER_PATTERNS = [
  /\d+%/, /\$\d+/, /\d+\+/, /\d+x/, /\d+ ?(million|billion|thousand|k|m|b)/i,
  /increased.*by\s+\d+/i, /reduced.*by\s+\d+/i, /saved\s+\$?\d+/i,
  /grew.*\d+/i, /improved.*\d+/i,
];

export function analyzeCV(sections) {
  const checks = [];
  let totalWeight = 0;
  let earnedWeight = 0;

  // 1. Contact info present
  const header = sections.find(s => s.type === 'header');
  const contactCheck = analyzeContactInfo(header);
  checks.push(contactCheck);
  totalWeight += contactCheck.weight;
  earnedWeight += contactCheck.score * contactCheck.weight;

  // 2. Summary written
  const summary = sections.find(s => s.type === 'summary');
  const summaryCheck = analyzeSummary(summary);
  checks.push(summaryCheck);
  totalWeight += summaryCheck.weight;
  earnedWeight += summaryCheck.score * summaryCheck.weight;

  // 3. Experience has bullet points
  const experience = sections.find(s => s.type === 'experience');
  const bulletCheck = analyzeBulletPoints(experience);
  checks.push(bulletCheck);
  totalWeight += bulletCheck.weight;
  earnedWeight += bulletCheck.score * bulletCheck.weight;

  // 4. Quantified achievements
  const quantCheck = analyzeQuantifiedAchievements(experience);
  checks.push(quantCheck);
  totalWeight += quantCheck.weight;
  earnedWeight += quantCheck.score * quantCheck.weight;

  // 5. Action verbs used
  const verbCheck = analyzeActionVerbs(experience);
  checks.push(verbCheck);
  totalWeight += verbCheck.weight;
  earnedWeight += verbCheck.score * verbCheck.weight;

  // 6. Appropriate length
  const lengthCheck = analyzeLength(sections);
  checks.push(lengthCheck);
  totalWeight += lengthCheck.weight;
  earnedWeight += lengthCheck.score * lengthCheck.weight;

  // 7. Skills section filled
  const skills = sections.find(s => s.type === 'skills');
  const skillsCheck = analyzeSkills(skills);
  checks.push(skillsCheck);
  totalWeight += skillsCheck.weight;
  earnedWeight += skillsCheck.score * skillsCheck.weight;

  // 8. Education present
  const education = sections.find(s => s.type === 'education');
  const educationCheck = analyzeEducation(education);
  checks.push(educationCheck);
  totalWeight += educationCheck.weight;
  earnedWeight += educationCheck.score * educationCheck.weight;

  const totalScore = totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 100) : 0;

  return { score: totalScore, checks };
}

function analyzeContactInfo(header) {
  const check = {
    id: 'contact',
    label: 'Contact information',
    weight: 15,
    score: 0,
    status: 'fail',
    tip: '',
    sectionType: 'header',
  };

  if (!header) {
    check.tip = 'Add a header section with your contact details';
    return check;
  }

  const { name, email, phone, location } = header.content;
  const filled = [name, email, phone, location].filter(v => v && v.trim().length > 0).length;

  if (filled >= 4) {
    check.score = 1;
    check.status = 'pass';
    check.tip = 'All key contact fields filled';
  } else if (filled >= 2) {
    check.score = 0.5;
    check.status = 'warn';
    check.tip = `Add ${['name', 'email', 'phone', 'location'].filter((f) => {
      const val = header.content[f];
      return !val || val.trim().length === 0;
    }).join(', ')}`;
  } else {
    check.tip = 'Fill in your name, email, phone, and location';
  }

  return check;
}

function analyzeSummary(summary) {
  const check = {
    id: 'summary',
    label: 'Professional summary',
    weight: 12,
    score: 0,
    status: 'fail',
    tip: '',
    sectionType: 'summary',
  };

  if (!summary) {
    check.tip = 'Add a professional summary section';
    return check;
  }

  const text = summary.content.text || '';
  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;

  if (wordCount >= 30 && wordCount <= 80) {
    check.score = 1;
    check.status = 'pass';
    check.tip = 'Well-written summary with good length';
  } else if (wordCount >= 10) {
    check.score = 0.6;
    check.status = 'warn';
    check.tip = wordCount < 30
      ? `Summary is short (${wordCount} words). Aim for 30-80 words.`
      : `Summary may be too long (${wordCount} words). Keep it under 80 words.`;
  } else if (wordCount > 0) {
    check.score = 0.2;
    check.status = 'warn';
    check.tip = 'Summary is too brief. Describe your expertise in 30-80 words.';
  } else {
    check.tip = 'Write a compelling 2-3 sentence professional summary';
  }

  return check;
}

function analyzeBulletPoints(experience) {
  const check = {
    id: 'bullets',
    label: 'Experience bullet points',
    weight: 15,
    score: 0,
    status: 'fail',
    tip: '',
    sectionType: 'experience',
  };

  if (!experience) {
    check.tip = 'Add an experience section with bullet points';
    return check;
  }

  const items = experience.content.items || [];
  const filledItems = items.filter(i =>
    i.bullets && i.bullets.some(b => b.trim().length > 0)
  );

  if (items.length === 0) {
    check.tip = 'Add your work experience';
    return check;
  }

  const ratio = filledItems.length / items.length;
  const avgBullets = filledItems.reduce((sum, i) => sum + i.bullets.filter(b => b.trim()).length, 0) / Math.max(filledItems.length, 1);

  if (ratio >= 0.8 && avgBullets >= 3) {
    check.score = 1;
    check.status = 'pass';
    check.tip = 'Good use of bullet points in experience';
  } else if (ratio >= 0.5 || avgBullets >= 2) {
    check.score = 0.5;
    check.status = 'warn';
    check.tip = 'Add 3-5 bullet points per role for best results';
  } else {
    check.score = 0.15;
    check.status = 'warn';
    check.tip = 'Most roles need detailed bullet points describing your achievements';
  }

  return check;
}

function analyzeQuantifiedAchievements(experience) {
  const check = {
    id: 'quantified',
    label: 'Quantified achievements',
    weight: 14,
    score: 0,
    status: 'fail',
    tip: '',
    sectionType: 'experience',
  };

  if (!experience) {
    check.tip = 'Add quantified results to your experience bullets';
    return check;
  }

  const allBullets = (experience.content.items || [])
    .flatMap(i => i.bullets || [])
    .filter(b => b.trim().length > 0);

  if (allBullets.length === 0) {
    check.tip = 'Add achievement bullets with numbers and metrics';
    return check;
  }

  const quantified = allBullets.filter(b =>
    QUANTIFIER_PATTERNS.some(p => p.test(b))
  );

  const ratio = quantified.length / allBullets.length;

  if (ratio >= 0.4) {
    check.score = 1;
    check.status = 'pass';
    check.tip = `${quantified.length}/${allBullets.length} bullets include metrics — great!`;
  } else if (ratio >= 0.15) {
    check.score = 0.5;
    check.status = 'warn';
    check.tip = `Only ${quantified.length}/${allBullets.length} bullets have numbers. Add more metrics (%, $, counts).`;
  } else {
    check.score = 0.1;
    check.status = 'fail';
    check.tip = 'Add numbers and metrics (e.g., "Increased sales by 25%")';
  }

  return check;
}

function analyzeActionVerbs(experience) {
  const check = {
    id: 'verbs',
    label: 'Action verbs used',
    weight: 10,
    score: 0,
    status: 'fail',
    tip: '',
    sectionType: 'experience',
  };

  if (!experience) {
    check.tip = 'Start bullets with strong action verbs';
    return check;
  }

  const allBullets = (experience.content.items || [])
    .flatMap(i => i.bullets || [])
    .filter(b => b.trim().length > 0);

  if (allBullets.length === 0) {
    check.tip = 'Start each bullet with a strong action verb';
    return check;
  }

  const withVerbs = allBullets.filter(b => {
    const firstWord = b.trim().split(/\s+/)[0]?.toLowerCase().replace(/[^a-z]/g, '');
    return ACTION_VERBS.includes(firstWord);
  });

  const ratio = withVerbs.length / allBullets.length;

  if (ratio >= 0.6) {
    check.score = 1;
    check.status = 'pass';
    check.tip = 'Strong action verbs throughout — excellent!';
  } else if (ratio >= 0.3) {
    check.score = 0.5;
    check.status = 'warn';
    check.tip = 'Use more action verbs: Led, Built, Improved, Drove, Streamlined...';
  } else {
    check.score = 0.15;
    check.tip = 'Start bullets with action verbs like "Developed", "Led", "Implemented"';
  }

  return check;
}

function analyzeLength(sections) {
  const check = {
    id: 'length',
    label: 'Appropriate length',
    weight: 10,
    score: 0,
    status: 'fail',
    tip: '',
    sectionType: null,
  };

  const totalText = sections.map(s => {
    if (s.type === 'header') return `${s.content.name} ${s.content.title}`;
    if (s.type === 'summary') return s.content.text || '';
    if (s.type === 'experience') return (s.content.items || []).map(i =>
      `${i.position} ${i.company} ${i.bullets?.join(' ')}`).join(' ');
    if (s.type === 'education') return (s.content.items || []).map(i =>
      `${i.degree} ${i.field} ${i.institution}`).join(' ');
    if (s.type === 'skills') return (s.content.categories || []).map(c =>
      `${c.name} ${c.skills}`).join(' ');
    if (s.type === 'custom' || s.type === 'text') return s.content.text || '';
    return '';
  }).join(' ');

  const wordCount = totalText.trim().split(/\s+/).filter(Boolean).length;

  if (wordCount >= 200 && wordCount <= 800) {
    check.score = 1;
    check.status = 'pass';
    check.tip = `~${wordCount} words — fits 1-2 pages nicely`;
  } else if (wordCount >= 100 && wordCount <= 1000) {
    check.score = 0.6;
    check.status = 'warn';
    check.tip = wordCount < 200
      ? `Only ~${wordCount} words. A strong CV usually has 300-600 words.`
      : `~${wordCount} words may be too long. Try to keep it under 2 pages.`;
  } else if (wordCount > 0) {
    check.score = 0.2;
    check.status = 'warn';
    check.tip = wordCount < 100
      ? 'CV is very short. Add more details about your experience.'
      : 'CV may be too long. Recruiters prefer 1-2 pages.';
  } else {
    check.tip = 'Start filling in your CV content';
  }

  return check;
}

function analyzeSkills(skills) {
  const check = {
    id: 'skills',
    label: 'Skills section',
    weight: 12,
    score: 0,
    status: 'fail',
    tip: '',
    sectionType: 'skills',
  };

  if (!skills) {
    check.tip = 'Add a skills section to highlight your expertise';
    return check;
  }

  const categories = skills.content.categories || [];
  const filledCategories = categories.filter(c =>
    c.name?.trim() && c.skills?.trim()
  );

  if (filledCategories.length >= 2) {
    check.score = 1;
    check.status = 'pass';
    check.tip = 'Skills well-organized into categories';
  } else if (filledCategories.length === 1) {
    check.score = 0.5;
    check.status = 'warn';
    check.tip = 'Consider adding more skill categories (e.g., Technical, Soft Skills)';
  } else {
    check.tip = 'Fill in your skills with categories and specific abilities';
  }

  return check;
}

function analyzeEducation(education) {
  const check = {
    id: 'education',
    label: 'Education details',
    weight: 12,
    score: 0,
    status: 'fail',
    tip: '',
    sectionType: 'education',
  };

  if (!education) {
    check.tip = 'Add your educational background';
    return check;
  }

  const items = education.content.items || [];
  const filled = items.filter(i =>
    i.institution?.trim() && i.degree?.trim()
  );

  if (filled.length >= 1) {
    const hasComplete = filled.some(i => i.field?.trim() && i.startDate?.trim());
    if (hasComplete) {
      check.score = 1;
      check.status = 'pass';
      check.tip = 'Education section looks complete';
    } else {
      check.score = 0.6;
      check.status = 'warn';
      check.tip = 'Add field of study and dates to your education';
    }
  } else {
    check.tip = 'Fill in your institution name, degree, and field of study';
  }

  return check;
}
