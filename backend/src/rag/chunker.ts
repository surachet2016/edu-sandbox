export function chunkText(text: string, maxChars = 450, overlap = 80): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  if (clean.length <= maxChars) return [clean];

  const chunks: string[] = [];
  let start = 0;
  while (start < clean.length) {
    const end = Math.min(clean.length, start + maxChars);
    chunks.push(clean.slice(start, end).trim());
    if (end >= clean.length) break;
    start = Math.max(0, end - overlap);
  }
  return chunks;
}

export function cosineSimilarity(a: number[], b: number[]): number {
  if (!a.length || a.length !== b.length) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i += 1) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}

export function computeLexicalScore(query: string, corpus: string): number {
  const qNorm = query.toLowerCase().replace(/[^\u0E00-\u0E7Fa-z0-9\s]/gi, ' ').trim();
  const cNorm = corpus.toLowerCase().replace(/[^\u0E00-\u0E7Fa-z0-9\s]/gi, ' ').trim();
  if (!qNorm || !cNorm) return 0;

  let score = 0;
  const tokens = qNorm.split(/\s+/).filter((t) => t.length >= 2);
  let tokenHits = 0;
  for (const token of tokens) {
    if (cNorm.includes(token)) {
      tokenHits += 1;
      score += 18;
    }
  }

  const qCompact = qNorm.replace(/\s+/g, '');
  const cCompact = cNorm.replace(/\s+/g, '');
  if (qCompact.length >= 3) {
    const qGrams = new Set<string>();
    for (let i = 0; i <= qCompact.length - 3; i += 1) {
      qGrams.add(qCompact.slice(i, i + 3));
    }
    let gramHits = 0;
    qGrams.forEach((g) => {
      if (cCompact.includes(g)) gramHits += 1;
    });
    const ratio = qGrams.size > 0 ? gramHits / qGrams.size : 0;
    score += Math.round(ratio * 70);
  }

  if (tokenHits === 0 && score < 22) {
    return 0;
  }
  return Math.min(99, score);
}

export function buildExcerpt(text: string, query: string): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= 200) return clean;
  const tokens = query
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length >= 2);
  for (const tok of tokens) {
    const idx = clean.toLowerCase().indexOf(tok);
    if (idx !== -1) {
      const start = Math.max(0, idx - 50);
      const end = Math.min(clean.length, start + 200);
      return (start > 0 ? '...' : '') + clean.slice(start, end) + (end < clean.length ? '...' : '');
    }
  }
  return clean.slice(0, 200) + '...';
}
