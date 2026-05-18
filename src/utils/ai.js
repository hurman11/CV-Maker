// Groq AI Service
// Handles both Chat and Agent modes for CV assistance

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

const MODELS = {
  agent: 'llama-3.3-70b-versatile',
  chat: 'llama-3.1-8b-instant',
};

export function getApiKey() {
  return localStorage.getItem('craftcv-groq-key') || '';
}

export function setApiKey(key) {
  localStorage.setItem('craftcv-groq-key', key);
}

async function callGroq(messages, mode = 'chat', signal) {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error('Groq API key not set. Add it in Settings.');

  const response = await fetch(GROQ_API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    signal,
    body: JSON.stringify({
      model: MODELS[mode],
      messages,
      temperature: mode === 'agent' ? 0.3 : 0.7,
      max_tokens: mode === 'agent' ? 2048 : 1024,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `API error: ${response.status}`);
  }

  const data = await response.json();
  return data.choices[0]?.message?.content || '';
}

// Chat mode: conversational assistant
export async function chatWithAI(conversationHistory, userMessage, cvContent, signal) {
  const systemPrompt = `You are CraftCV Assistant, a professional CV/resume writing expert. You help users create impactful, ATS-friendly resumes.

Your expertise includes:
- CV/resume writing best practices
- Industry-specific advice
- Action verb suggestions
- Quantifying achievements
- ATS optimization
- Cover letter advice
- Interview preparation tips

Current CV content:
---
${cvContent}
---

Be concise, specific, and actionable. Format your responses with markdown when helpful. Never rewrite the entire CV — give targeted advice.`;

  const messages = [
    { role: 'system', content: systemPrompt },
    ...conversationHistory.map(msg => ({
      role: msg.role,
      content: msg.content,
    })),
    { role: 'user', content: userMessage },
  ];

  return callGroq(messages, 'chat', signal);
}

// Agent mode: analyze CV and suggest targeted edits
export async function analyzeWithAgent(cvContent, sections, signal) {
  const systemPrompt = `You are a senior CV editor AI agent. Analyze the provided CV and suggest SPECIFIC, TARGETED improvements.

IMPORTANT RULES:
1. Never suggest rewriting the entire CV
2. Each suggestion must target a SPECIFIC section and text
3. Provide exact "before" and "after" text for each edit
4. Focus on the weakest areas first
5. Maximum 5 suggestions per analysis
6. Suggestions should cover different aspects: wording, metrics, action verbs, grammar, missing info

You MUST respond with ONLY a valid JSON array. No markdown, no explanation outside the JSON.

Format your response as a JSON array:
[
  {
    "id": "unique-id",
    "section": "experience|summary|skills|education|header|custom",
    "sectionIndex": 0,
    "type": "rewrite|grammar|metrics|action_verb|missing|structure",
    "title": "Short title of the suggestion",
    "description": "Why this change improves the CV",
    "before": "Exact current text that should change",
    "after": "Improved replacement text",
    "impact": "high|medium|low"
  }
]`;

  const messages = [
    { role: 'system', content: systemPrompt },
    {
      role: 'user',
      content: `Analyze this CV and suggest up to 5 specific improvements:\n\n${cvContent}\n\nReturn ONLY a JSON array of suggestions.`,
    },
  ];

  const raw = await callGroq(messages, 'agent', signal);

  try {
    // Extract JSON from potentially wrapped response
    const jsonMatch = raw.match(/\[[\s\S]*\]/);
    if (!jsonMatch) throw new Error('No JSON found in response');
    const suggestions = JSON.parse(jsonMatch[0]);
    return suggestions.map((s, i) => ({
      ...s,
      id: s.id || `suggestion-${i}`,
    }));
  } catch (e) {
    console.error('Failed to parse agent response:', raw);
    throw new Error('AI returned invalid format. Please try again.');
  }
}
