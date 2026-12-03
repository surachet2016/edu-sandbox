export interface ProviderInfo {
  provider: 'gemini' | 'ollama';
  model: string;
  embeddingModel: string;
}

export function getProviderInfo(): ProviderInfo {
  const mode = (process.env.LLM_PROVIDER || 'auto').toLowerCase();
  const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
  const geminiModel = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const geminiEmbed = process.env.GEMINI_EMBEDDING_MODEL || 'gemini-embedding-001';
  const ollamaModel = process.env.OLLAMA_MODEL || 'qwen3.5:4b';

  if (mode === 'gemini' || (mode === 'auto' && geminiKey.length > 0)) {
    return {
      provider: 'gemini',
      model: geminiModel,
      embeddingModel: geminiEmbed,
    };
  }

  return {
    provider: 'ollama',
    model: ollamaModel,
    embeddingModel: 'lexical-trigram-local',
  };
}

export async function checkOllamaHealth(): Promise<{ online: boolean; model: string }> {
  const baseUrl = (process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434').replace(/\/$/, '');
  const model = process.env.OLLAMA_MODEL || 'qwen3.5:4b';
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2000);
    const res = await fetch(`${baseUrl}/api/tags`, { signal: controller.signal });
    clearTimeout(timer);
    return { online: res.ok, model };
  } catch {
    return { online: false, model };
  }
}

export async function generateEmbedding(text: string): Promise<number[] | null> {
  const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!geminiKey) {
    return null;
  }

  const embedModel = process.env.GEMINI_EMBEDDING_MODEL || 'gemini-embedding-001';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${embedModel}:embedContent?key=${encodeURIComponent(geminiKey)}`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        content: { parts: [{ text }] },
        outputDimensionality: 768,
      }),
    });
    clearTimeout(timer);

    if (!res.ok) return null;
    const data = (await res.json()) as { embedding?: { values?: number[] } };
    return Array.isArray(data.embedding?.values) ? data.embedding.values : null;
  } catch {
    return null;
  }
}

export interface GroundedAnswerParams {
  schoolName: string;
  isMacro: boolean;
  query: string;
  contextBlocks: Array<{ title: string; scope: string; content: string }>;
  liveSummary?: string;
}

function buildExtractiveFallback(params: GroundedAnswerParams): string {
  const parts: string[] = [];
  if (params.liveSummary) {
    parts.push(params.liveSummary);
  }
  if (params.contextBlocks.length > 0) {
    const docText = params.contextBlocks
      .map((b) => {
        const badge = b.scope === 'school_private' ? 'เฉพาะโรงเรียน' : 'คู่มือกลางจังหวัด';
        return `📄 **จากเอกสาร [${badge}] "${b.title}":**\n${b.content}`;
      })
      .join('\n\n');
    parts.push(docText);
  }
  return parts.join('\n\n---\n\n');
}

export async function generateGroundedAnswer(
  params: GroundedAnswerParams
): Promise<{ answer: string; providerUsed: string; modelUsed: string }> {
  const info = getProviderInfo();

  const contextSection = [
    params.liveSummary ? `[ข้อมูลสดในระบบของ${params.isMacro ? 'โครงการ' : params.schoolName}]\n${params.liveSummary}` : '',
    ...params.contextBlocks.map(
      (b, idx) =>
        `[เอกสารอ้างอิง #${idx + 1}: ${b.title} (${b.scope === 'school_private' ? 'เฉพาะโรงเรียน' : 'คู่มือกลางจังหวัด'})]\n${b.content}`
    ),
  ]
    .filter(Boolean)
    .join('\n\n');

  const systemPrompt =
    `คุณคือผู้ช่วย AI ด้านการศึกษาของระบบ EDU-Sandbox จังหวัดนราธิวาส ประจำ${params.isMacro ? 'ภาพรวมระดับจังหวัด (30 โรงเรียน)' : params.schoolName}\n` +
    `กฎเหล็กที่ต้องปฏิบัติอย่างเคร่งครัด:\n` +
    `1. ตอบเป็นภาษาไทยที่สุภาพ ชัดเจน และเป็นระบบ (ใช้หัวข้อย่อยหากเหมาะสม)\n` +
    `2. ตอบเฉพาะข้อเท็จจริงที่มีอยู่ใน "บริบทข้อมูลที่ให้" ด้านล่างเท่านั้น ห้ามแต่งตัวเลข ชื่อคน หรือข้อเท็จจริงเพิ่มเติมเองเด็ดขาด\n` +
    `3. ห้ามเปิดเผยข้อมูลส่วนบุคคลที่ละเอียดอ่อน (PDPA) และให้ระบุชื่อเอกสารอ้างอิงที่ใช้ประกอบคำตอบ\n` +
    `4. หากบริบทที่ให้ไม่มีข้อมูลเพียงพอ ให้แจ้งตรงไปตรงมาว่าไม่พบข้อมูลส่วนนั้นในคลังของโรงเรียน`;

  const userPrompt = `บริบทข้อมูลที่ให้:\n${contextSection}\n\nคำถามของผู้ใช้งาน:\n${params.query}`;

  if (info.provider === 'gemini') {
    const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${info.model}:generateContent?key=${encodeURIComponent(geminiKey)}`;
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 20000);
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          generationConfig: { temperature: 0.2, maxOutputTokens: 700 },
        }),
      });
      clearTimeout(timer);

      if (res.ok) {
        const data = (await res.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (text) {
          return { answer: text, providerUsed: 'gemini', modelUsed: info.model };
        }
      }
    } catch {
      // Fallback below
    }
  } else {
    const baseUrl = (process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434').replace(/\/$/, '');
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 25000);
      const res = await fetch(`${baseUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          model: info.model,
          stream: false,
          think: false,
          options: { temperature: 0.2, num_predict: 512 },
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
        }),
      });
      clearTimeout(timer);

      if (res.ok) {
        const data = (await res.json()) as { message?: { content?: string } };
        const text = data.message?.content?.trim();
        if (text) {
          return { answer: text, providerUsed: 'ollama', modelUsed: info.model };
        }
      }
    } catch {
      // Fallback below
    }
  }

  return {
    answer: buildExtractiveFallback(params),
    providerUsed: 'grounded_extractive_fallback',
    modelUsed: 'extractive-citations',
  };
}
