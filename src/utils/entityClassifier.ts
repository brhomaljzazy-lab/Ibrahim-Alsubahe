import {
  DEFAULT_IGNORE_TERMS,
  ENTITY_META,
  EntityType,
  KNOWN_OVERRIDES,
  MODEL_LABEL_TO_ENTITY,
  ProvenanceStatus,
} from '../data/threatTagData';

export interface ExportedThreatTagModel {
  terms: string[];
  term_predictions: Record<string, string>;
  classes: string[];
  vocabulary: Record<string, number>;
  idf: number[];
  ngram_range: [number, number];
  analyzer: string;
  lowercase: boolean;
  sublinear_tf: boolean;
  norm: string | null;
  coef_shape: [number, number];
  coef_nnz: Array<[number, number, number]>;
  intercept: number[];
}

export interface CompiledThreatTagModel {
  terms: string[];
  termSet: Set<string>;
  termPredictions: Record<string, string>;
  classes: string[];
  vocabulary: Map<string, number>;
  idf: number[];
  ngramRange: [number, number];
  lowercase: boolean;
  sublinearTf: boolean;
  norm: string | null;
  sparseRows: Array<Array<[number, number]>>;
  intercept: number[];
}

export interface EntityOccurrence {
  id: string;
  text: string;
  normalizedKey: string;
  start: number;
  end: number;
  type: EntityType;
  provenance: ProvenanceStatus;
  originalPredictedType?: EntityType;
}

export interface EntitySummaryRow {
  normalizedKey: string;
  displayName: string;
  type: EntityType;
  count: number;
  provenance: ProvenanceStatus;
}

let cachedModelPromise: Promise<CompiledThreatTagModel> | null = null;

export function compileExportedModel(raw: ExportedThreatTagModel): CompiledThreatTagModel {
  const numPairs = raw.coef_shape[0];
  const sparseRows: Array<Array<[number, number]>> = Array.from({ length: numPairs }, () => []);
  for (const [r, c, v] of raw.coef_nnz) {
    if (r >= 0 && r < numPairs) {
      sparseRows[r].push([c, v]);
    }
  }

  const vocabulary = new Map<string, number>();
  for (const [gram, idx] of Object.entries(raw.vocabulary)) {
    vocabulary.set(gram, idx);
  }

  return {
    terms: raw.terms,
    termSet: new Set(raw.terms),
    termPredictions: raw.term_predictions,
    classes: raw.classes,
    vocabulary,
    idf: raw.idf,
    ngramRange: raw.ngram_range,
    lowercase: raw.lowercase,
    sublinearTf: raw.sublinear_tf,
    norm: raw.norm,
    sparseRows,
    intercept: raw.intercept,
  };
}

export async function loadThreatTagModel(): Promise<CompiledThreatTagModel> {
  if (!cachedModelPromise) {
    cachedModelPromise = fetch('/assets/aistudio/threattag_model_e2cb18bd.json')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load threattag_model JSON');
        return res.json() as Promise<ExportedThreatTagModel>;
      })
      .then((raw) => compileExportedModel(raw));
  }
  return cachedModelPromise;
}

/**
 * Exact scikit-learn TfidfVectorizer(analyzer='char_wb', ngram_range=(2,4), norm='l2')
 * + SVC(kernel='linear') multi-class OvO inference.
 */
export function predictWithSvmModel(text: string, model: CompiledThreatTagModel): EntityType {
  const cached = model.termPredictions[text];
  if (cached && MODEL_LABEL_TO_ENTITY[cached]) {
    return MODEL_LABEL_TO_ENTITY[cached];
  }

  const prepared = model.lowercase ? text.toLowerCase() : text;
  const words = prepared.trim().split(/\s+/).filter(Boolean);
  const tf = new Map<number, number>();
  const [minN, maxN] = model.ngramRange;

  for (const w of words) {
    const padded = ` ${w} `;
    for (let n = minN; n <= maxN; n++) {
      for (let i = 0; i <= padded.length - n; i++) {
        const gram = padded.slice(i, i + n);
        const col = model.vocabulary.get(gram);
        if (col !== undefined) {
          tf.set(col, (tf.get(col) ?? 0) + 1);
        }
      }
    }
  }

  const vec = new Map<number, number>();
  let normSq = 0;
  for (const [col, count] of tf.entries()) {
    const termFreq = model.sublinearTf ? 1 + Math.log(count) : count;
    const val = termFreq * model.idf[col];
    vec.set(col, val);
    normSq += val * val;
  }

  if (normSq > 0 && model.norm === 'l2') {
    const invNorm = 1 / Math.sqrt(normSq);
    for (const [col, val] of vec.entries()) {
      vec.set(col, val * invNorm);
    }
  }

  const K = model.classes.length;
  const votes = new Array<number>(K).fill(0);
  const sumDec = new Array<number>(K).fill(0);
  let k = 0;

  for (let i = 0; i < K; i++) {
    for (let j = i + 1; j < K; j++) {
      let score = model.intercept[k] ?? 0;
      const row = model.sparseRows[k];
      if (row) {
        for (const [col, weight] of row) {
          const x = vec.get(col);
          if (x !== undefined) score += weight * x;
        }
      }
      if (score > 0) {
        votes[i] += 1;
      } else {
        votes[j] += 1;
      }
      sumDec[i] += score;
      sumDec[j] -= score;
      k++;
    }
  }

  let best = 0;
  for (let c = 1; c < K; c++) {
    if (votes[c] > votes[best] || (votes[c] === votes[best] && sumDec[c] > sumDec[best])) {
      best = c;
    }
  }

  const rawLabel = model.classes[best] ?? 'CON';
  return MODEL_LABEL_TO_ENTITY[rawLabel] ?? 'Concept';
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Strips HTML tags safely using DOMParser (mirrors app.py read_report).
 */
export function extractPlainTextFromInput(rawInput: string): string {
  const looksLikeHtml = /<\/?[a-z][\s\S]*>/i.test(rawInput);
  if (!looksLikeHtml) {
    return rawInput.replace(/\r\n/g, '\n').trim();
  }

  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(rawInput, 'text/html');
    const removable = doc.querySelectorAll('script, style, noscript, svg, iframe');
    removable.forEach((node) => node.remove());
    const bodyText = doc.body?.textContent ?? rawInput;
    return bodyText
      .replace(/\r\n/g, '\n')
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  } catch {
    return rawInput.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  }
}

export function classifyReportEntities(
  text: string,
  model: CompiledThreatTagModel | null,
  extraAnalystTerms: Array<{ term: string; type: EntityType }> = [],
  extraCommaList: string = '',
  useIgnoreStoplist: boolean = true
): EntityOccurrence[] {
  if (!text.trim()) return [];

  const ignoreSet = new Set(useIgnoreStoplist ? DEFAULT_IGNORE_TERMS : []);
  const analystMap = new Map<string, EntityType>();
  for (const item of extraAnalystTerms) {
    const clean = item.term.trim();
    if (clean.length > 1) analystMap.set(clean.toLowerCase(), item.type);
  }

  const extraNames = extraCommaList
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 1);

  const modelTerms = model ? model.terms : [];
  const allCandidateTerms = Array.from(
    new Set([
      ...extraAnalystTerms.map((t) => t.term.trim()).filter((t) => t.length > 1),
      ...extraNames,
      ...modelTerms,
    ])
  )
    .filter((t) => t.length >= 2 && !ignoreSet.has(t.toLowerCase()))
    .sort((a, b) => b.length - a.length);

  if (allCandidateTerms.length === 0) return [];

  const pattern = new RegExp(`(?<!\\w)(${allCandidateTerms.map(escapeRegExp).join('|')})(?!\\w)`, 'g');
  const results: EntityOccurrence[] = [];
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    const matchedText = match[0];
    const lower = matchedText.toLowerCase();
    if (ignoreSet.has(lower)) continue;

    const start = match.index;
    const end = start + matchedText.length;

    const analystForcedType = analystMap.get(lower);
    const knownOverride = KNOWN_OVERRIDES[lower];

    if (analystForcedType) {
      results.push({
        id: `${start}-${end}-${matchedText}`,
        text: matchedText,
        normalizedKey: lower,
        start,
        end,
        type: analystForcedType,
        provenance: 'Analyst Corrected',
      });
    } else if (knownOverride) {
      results.push({
        id: `${start}-${end}-${matchedText}`,
        text: matchedText,
        normalizedKey: lower,
        start,
        end,
        type: knownOverride,
        provenance: 'Analyst Corrected',
        originalPredictedType: model ? predictWithSvmModel(matchedText, model) : knownOverride,
      });
    } else {
      const predictedType = model ? predictWithSvmModel(matchedText, model) : 'Concept';
      results.push({
        id: `${start}-${end}-${matchedText}`,
        text: matchedText,
        normalizedKey: lower,
        start,
        end,
        type: predictedType,
        provenance: 'Model Predicted',
        originalPredictedType: predictedType,
      });
    }
  }

  return results;
}

export function buildEntitySummary(occurrences: EntityOccurrence[]): EntitySummaryRow[] {
  const map = new Map<string, EntitySummaryRow>();

  for (const occ of occurrences) {
    const groupKey = `${occ.normalizedKey}::${occ.type}`;
    const existing = map.get(groupKey);
    if (existing) {
      existing.count += 1;
      if (occ.provenance === 'Analyst Corrected') {
        existing.provenance = 'Analyst Corrected';
      }
    } else {
      map.set(groupKey, {
        normalizedKey: groupKey,
        displayName: occ.text,
        type: occ.type,
        count: 1,
        provenance: occ.provenance,
      });
    }
  }

  return Array.from(map.values()).sort((a, b) => {
    if (b.count !== a.count) return b.count - a.count;
    return a.displayName.localeCompare(b.displayName);
  });
}

export function generateCsvContent(summary: EntitySummaryRow[]): string {
  const escapeCsv = (value: string | number): string => {
    const str = String(value);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const header = ['entity', 'type', 'source', 'count'].join(',');
  const rows = summary.map((row) =>
    [
      escapeCsv(row.displayName),
      escapeCsv(ENTITY_META[row.type]?.modelLabel ?? row.type),
      escapeCsv(row.provenance === 'Analyst Corrected' ? 'manual' : 'model'),
      escapeCsv(row.count),
    ].join(',')
  );

  return [header, ...rows].join('\n');
}
