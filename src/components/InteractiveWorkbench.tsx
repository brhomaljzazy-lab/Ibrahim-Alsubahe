import {
  ArrowUpDown,
  Check,
  Download,
  FileCode2,
  FileText,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ALL_WORKBENCH_TYPES,
  DEFAULT_EXTRA_TERMS,
  ENTITY_META,
  EntityType,
  ProvenanceStatus,
  SAMPLE_REPORTS,
} from '../data/threatTagData';
import {
  CompiledThreatTagModel,
  EntityOccurrence,
  buildEntitySummary,
  classifyReportEntities,
  extractPlainTextFromInput,
  generateCsvContent,
  loadThreatTagModel,
} from '../utils/entityClassifier';

type InputSourceMode = 'akira-case-study' | 'akira-full-html' | 'enterprise-loader-report' | 'custom';
type SortField = 'count' | 'name' | 'type';

export function InteractiveWorkbench() {
  const initialReport = SAMPLE_REPORTS[0];
  const [compiledModel, setCompiledModel] = useState<CompiledThreatTagModel | null>(null);
  const [modelStatus, setModelStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  const [sourceMode, setSourceMode] = useState<InputSourceMode>('akira-case-study');
  const [reportText, setReportText] = useState<string>(initialReport.text);
  const [customDraft, setCustomDraft] = useState<string>(initialReport.text);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [extraCommaTerms, setExtraCommaTerms] = useState<string>(DEFAULT_EXTRA_TERMS);
  const [useIgnoreStoplist, setUseIgnoreStoplist] = useState<boolean>(true);
  const [analystTerms, setAnalystTerms] = useState<Array<{ term: string; type: EntityType }>>([]);
  const [occurrences, setOccurrences] = useState<EntityOccurrence[]>(() =>
    classifyReportEntities(initialReport.text, null, [], DEFAULT_EXTRA_TERMS, true)
  );

  const [selectedEntityId, setSelectedEntityId] = useState<string | null>(null);
  const [activeTypeFilter, setActiveTypeFilter] = useState<EntityType | 'All'>('All');
  const [provenanceFilter, setProvenanceFilter] = useState<'All' | ProvenanceStatus>('All');
  const [sortField, setSortField] = useState<SortField>('count');
  const [sortAsc, setSortAsc] = useState<boolean>(false);

  const [newTermInput, setNewTermInput] = useState<string>('');
  const [newTermType, setNewTermType] = useState<EntityType>('Tool');
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [isLoadingHtml, setIsLoadingHtml] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    loadThreatTagModel()
      .then((model) => {
        if (!active) return;
        setCompiledModel(model);
        setModelStatus('ready');
        setOccurrences(
          classifyReportEntities(
            initialReport.text,
            model,
            [],
            DEFAULT_EXTRA_TERMS,
            true
          )
        );
      })
      .catch(() => {
        if (!active) return;
        setModelStatus('error');
      });
    return () => {
      active = false;
    };
  }, [initialReport.text]);

  const showFeedback = (msg: string) => {
    setFeedbackMessage(msg);
    window.setTimeout(() => {
      setFeedbackMessage((current) => (current === msg ? null : current));
    }, 3400);
  };

  const runClassification = (
    text: string,
    model = compiledModel,
    manualList = analystTerms,
    extraStr = extraCommaTerms,
    useIgnore = useIgnoreStoplist
  ) => {
    setOccurrences(classifyReportEntities(text, model, manualList, extraStr, useIgnore));
  };

  const handleSelectSample = (sampleId: 'akira-case-study' | 'enterprise-loader-report') => {
    const sample = SAMPLE_REPORTS.find((r) => r.id === sampleId) ?? SAMPLE_REPORTS[0];
    setSourceMode(sampleId);
    setReportText(sample.text);
    setCustomDraft(sample.text);
    setUploadedFileName(null);
    setAnalystTerms([]);
    runClassification(sample.text, compiledModel, [], extraCommaTerms, useIgnoreStoplist);
    setSelectedEntityId(null);
    setActiveTypeFilter('All');
    setProvenanceFilter('All');
  };

  const handleLoadFullAkiraHtml = async () => {
    setIsLoadingHtml(true);
    try {
      const response = await fetch(
        '/assets/aistudio/Akira_Ransomware__Threat_Intelligence_Report__1___1__01947811.html'
      );
      if (!response.ok) {
        throw new Error('Failed to load report HTML');
      }
      const rawHtml = await response.text();
      const cleaned = extractPlainTextFromInput(rawHtml);
      setSourceMode('akira-full-html');
      setReportText(cleaned);
      setCustomDraft(cleaned);
      setUploadedFileName('Akira_Ransomware_Threat_Intelligence_Report.html');
      setAnalystTerms([]);
      runClassification(cleaned, compiledModel, [], extraCommaTerms, useIgnoreStoplist);
      setSelectedEntityId(null);
      showFeedback('Parsed full Akira HTML report with your TF-IDF + SVM model.');
    } catch {
      showFeedback('Could not load the full Akira HTML report file.');
    } finally {
      setIsLoadingHtml(false);
    }
  };

  const handleAnalyzeCustomText = () => {
    const cleaned = extractPlainTextFromInput(customDraft);
    if (!cleaned) {
      showFeedback('Paste a threat report or upload an HTML/TXT file before analyzing.');
      return;
    }
    setReportText(cleaned);
    runClassification(cleaned, compiledModel, analystTerms, extraCommaTerms, useIgnoreStoplist);
    setSelectedEntityId(null);
    showFeedback('Report parsed and classified using ThreatTag SVM weights.');
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const rawContent = typeof reader.result === 'string' ? reader.result : '';
      const cleaned = extractPlainTextFromInput(rawContent);
      if (!cleaned) {
        showFeedback('No readable text could be extracted from that file.');
        return;
      }
      setSourceMode('custom');
      setUploadedFileName(file.name);
      setCustomDraft(cleaned);
      setReportText(cleaned);
      setAnalystTerms([]);
      runClassification(cleaned, compiledModel, [], extraCommaTerms, useIgnoreStoplist);
      setSelectedEntityId(null);
      showFeedback(`Loaded "${file.name}" and classified entities via TF-IDF + SVM.`);
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const handleApplyExtraAndStoplist = (nextExtra: string, nextIgnore: boolean) => {
    setExtraCommaTerms(nextExtra);
    setUseIgnoreStoplist(nextIgnore);
    runClassification(reportText, compiledModel, analystTerms, nextExtra, nextIgnore);
  };

  const handleReclassifyOccurrence = (occurrenceId: string, nextType: EntityType) => {
    setOccurrences((prev) =>
      prev.map((occ) => {
        if (occ.id !== occurrenceId) return occ;
        const isRestoredToOriginal =
          occ.originalPredictedType !== undefined && occ.originalPredictedType === nextType;
        return {
          ...occ,
          type: nextType,
          provenance: isRestoredToOriginal ? 'Model Predicted' : 'Analyst Corrected',
        };
      })
    );
    showFeedback(`Updated annotation label to ${nextType} (manual).`);
  };

  const handleReclassifyGroup = (
    normalizedKey: string,
    currentType: EntityType,
    nextType: EntityType
  ) => {
    if (currentType === nextType) return;
    setOccurrences((prev) =>
      prev.map((occ) => {
        if (occ.normalizedKey !== normalizedKey || occ.type !== currentType) return occ;
        const isRestoredToOriginal =
          occ.originalPredictedType !== undefined && occ.originalPredictedType === nextType;
        return {
          ...occ,
          type: nextType,
          provenance: isRestoredToOriginal ? 'Model Predicted' : 'Analyst Corrected',
        };
      })
    );
    showFeedback(`Updated all "${normalizedKey}" occurrences to ${nextType}.`);
  };

  const handleRemoveOccurrence = (occurrenceId: string) => {
    setOccurrences((prev) => prev.filter((occ) => occ.id !== occurrenceId));
    setSelectedEntityId(null);
    showFeedback('Removed false-positive entity annotation.');
  };

  const handleAddMissedTerm = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTermInput.trim();
    if (trimmed.length < 2) return;

    if (!reportText.toLowerCase().includes(trimmed.toLowerCase())) {
      showFeedback(`"${trimmed}" was not found in the current report text.`);
      return;
    }

    const updatedTerms = [
      ...analystTerms.filter((t) => t.term.toLowerCase() !== trimmed.toLowerCase()),
      { term: trimmed, type: newTermType },
    ];
    setAnalystTerms(updatedTerms);

    const freshOccurrences = classifyReportEntities(
      reportText,
      compiledModel,
      updatedTerms,
      extraCommaTerms,
      useIgnoreStoplist
    );
    setOccurrences((prev) => {
      const existingBySpan = new Map(prev.map((o) => [`${o.start}-${o.end}`, o]));
      return freshOccurrences.map((occ) => {
        const existing = existingBySpan.get(`${occ.start}-${occ.end}`);
        if (existing && occ.text.toLowerCase() !== trimmed.toLowerCase()) {
          return existing;
        }
        return occ;
      });
    });

    setNewTermInput('');
    showFeedback(`Added "${trimmed}" as ${newTermType} (manual).`);
  };

  const handleResetAnnotations = () => {
    setAnalystTerms([]);
    runClassification(reportText, compiledModel, [], extraCommaTerms, useIgnoreStoplist);
    setSelectedEntityId(null);
    showFeedback('Reset annotations to initial model + KNOWN predictions.');
  };

  const filteredOccurrences = useMemo(() => {
    return occurrences.filter((occ) => {
      const matchesType = activeTypeFilter === 'All' || occ.type === activeTypeFilter;
      const matchesProv = provenanceFilter === 'All' || occ.provenance === provenanceFilter;
      return matchesType && matchesProv;
    });
  }, [occurrences, activeTypeFilter, provenanceFilter]);

  const summaryRows = useMemo(() => {
    const base = buildEntitySummary(filteredOccurrences);
    return [...base].sort((a, b) => {
      let cmp = 0;
      if (sortField === 'count') {
        cmp = a.count - b.count;
      } else if (sortField === 'name') {
        cmp = a.displayName.localeCompare(b.displayName);
      } else {
        cmp = a.type.localeCompare(b.type);
      }
      return sortAsc ? cmp : -cmp;
    });
  }, [filteredOccurrences, sortField, sortAsc]);

  const maxRowCount = useMemo(
    () => Math.max(1, ...summaryRows.map((row) => row.count)),
    [summaryRows]
  );

  const totalMentions = occurrences.length;
  const correctedCount = occurrences.filter((o) => o.provenance === 'Analyst Corrected').length;
  const uniqueEntitiesCount = useMemo(() => buildEntitySummary(occurrences).length, [occurrences]);

  const selectedEntity = useMemo(
    () => occurrences.find((occ) => occ.id === selectedEntityId) ?? null,
    [occurrences, selectedEntityId]
  );

  const handleExportCsv = () => {
    const allSummary = buildEntitySummary(occurrences);
    const csv = generateCsvContent(allSummary);
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `threattag-${sourceMode}-entities.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
    showFeedback(`Exported ${allSummary.length} rows (entity, type, source, count) to CSV.`);
  };

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortField(field);
      setSortAsc(field === 'name' || field === 'type');
    }
  };

  const renderedSegments = useMemo(() => {
    const segments: Array<
      | { kind: 'text'; key: string; content: string }
      | { kind: 'entity'; key: string; occurrence: EntityOccurrence; dimmed: boolean }
    > = [];

    let cursor = 0;
    for (const occ of occurrences) {
      if (occ.start > cursor) {
        segments.push({
          kind: 'text',
          key: `txt-${cursor}-${occ.start}`,
          content: reportText.slice(cursor, occ.start),
        });
      }
      const matchesFilter =
        (activeTypeFilter === 'All' || occ.type === activeTypeFilter) &&
        (provenanceFilter === 'All' || occ.provenance === provenanceFilter);

      segments.push({
        kind: 'entity',
        key: occ.id,
        occurrence: occ,
        dimmed: !matchesFilter,
      });
      cursor = occ.end;
    }

    if (cursor < reportText.length) {
      segments.push({
        kind: 'text',
        key: `txt-${cursor}-${reportText.length}`,
        content: reportText.slice(cursor),
      });
    }

    return segments;
  }, [occurrences, reportText, activeTypeFilter, provenanceFilter]);

  return (
    <div className="bg-[#121215] border border-[#24242A] rounded-sm overflow-hidden">
      {/* Dark Architectural Command Bar */}
      <div className="p-4 sm:p-5 bg-[#0B0B0C] border-b border-[#24242A] flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#16161B] border border-[#24242A] rounded-sm w-fit">
          <button
            type="button"
            onClick={() => handleSelectSample('akira-case-study')}
            className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              sourceMode === 'akira-case-study'
                ? 'bg-[#D99B66] text-[#0B0B0C]'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            Akira Summary
          </button>
          <button
            type="button"
            onClick={handleLoadFullAkiraHtml}
            disabled={isLoadingHtml}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              sourceMode === 'akira-full-html'
                ? 'bg-[#D99B66] text-[#0B0B0C]'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <FileCode2 className="w-3.5 h-3.5" />
            {isLoadingHtml ? 'Parsing HTML...' : 'Full Akira HTML'}
          </button>
          <button
            type="button"
            onClick={() => handleSelectSample('enterprise-loader-report')}
            className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              sourceMode === 'enterprise-loader-report'
                ? 'bg-[#D99B66] text-[#0B0B0C]'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            Corporate Sample
          </button>
          <button
            type="button"
            onClick={() => setSourceMode('custom')}
            className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              sourceMode === 'custom'
                ? 'bg-[#D99B66] text-[#0B0B0C]'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            Paste / Upload
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.html,.htm,text/plain,text/html"
            onChange={handleFileUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-zinc-200 bg-[#16161B] border border-[#2C2C34] rounded-sm hover:bg-[#1E1E24] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-[#8BB4DC]" />
            Upload HTML / TXT
          </button>
          <button
            type="button"
            onClick={handleResetAnnotations}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-zinc-200 bg-[#16161B] border border-[#2C2C34] rounded-sm hover:bg-[#1E1E24] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-zinc-400" />
            Reset Labels
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={summaryRows.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#0B0B0C] bg-[#D99B66] hover:bg-[#E4AC7C] disabled:opacity-40 rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download CSV
          </button>
        </div>
      </div>

      {/* Custom Paste Input Panel */}
      {sourceMode === 'custom' && (
        <div className="p-5 border-b border-[#24242A] bg-[#0F0F12]">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-2.5">
            <label htmlFor="custom-report-input" className="text-xs font-medium text-zinc-300">
              Paste raw HTML or plain text threat report
              {uploadedFileName ? ` (${uploadedFileName})` : ''}
            </label>
            <button
              type="button"
              onClick={handleAnalyzeCustomText}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#1F1F26] border border-[#8BB4DC]/50 hover:bg-[#282830] rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-[#8BB4DC]" />
              Classify Entities
            </button>
          </div>
          <textarea
            id="custom-report-input"
            value={customDraft}
            onChange={(e) => setCustomDraft(e.target.value)}
            rows={5}
            placeholder="Paste HTML advisory markup or unstructured CTI text here..."
            className="w-full rounded-sm border border-[#2C2C34] bg-[#0B0B0C] px-3.5 py-2.5 text-sm text-zinc-200 font-mono focus:outline-none focus:ring-2 focus:ring-[#D99B66]"
          />
        </div>
      )}

      {/* app.py EXTRA Terms & Stoplist + Filter Bar */}
      <div className="px-5 py-4 border-b border-[#24242A] bg-[#141418] space-y-3.5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center pb-3 border-b border-[#24242A]">
          <div className="lg:col-span-9 flex flex-col sm:flex-row sm:items-center gap-2">
            <label
              htmlFor="extra-terms-input"
              className="text-xs font-mono text-[#8BB4DC] whitespace-nowrap shrink-0"
            >
              EXTRA terms:
            </label>
            <input
              id="extra-terms-input"
              type="text"
              value={extraCommaTerms}
              onChange={(e) => handleApplyExtraAndStoplist(e.target.value, useIgnoreStoplist)}
              className="w-full h-9 px-3 text-xs font-mono text-zinc-200 bg-[#0B0B0C] border border-[#2C2C34] rounded-sm focus:outline-none focus:ring-1 focus:ring-[#D99B66]"
            />
          </div>
          <div className="lg:col-span-3 flex items-center lg:justify-end">
            <label className="inline-flex items-center gap-2 text-xs text-zinc-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={useIgnoreStoplist}
                onChange={(e) => handleApplyExtraAndStoplist(extraCommaTerms, e.target.checked)}
                className="accent-[#D99B66] w-3.5 h-3.5"
              />
              <span>Filter IGNORE list (VPN, MFA, ESXi...)</span>
            </label>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-zinc-400">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono tabular-nums font-semibold text-white">
              {totalMentions}
            </span>
            <span>mentions</span>
            <span aria-hidden="true" className="text-zinc-700">
              ·
            </span>
            <span className="font-mono tabular-nums font-semibold text-white">
              {uniqueEntitiesCount}
            </span>
            <span>unique terms</span>
            <span aria-hidden="true" className="text-zinc-700">
              ·
            </span>
            <span className="font-mono tabular-nums font-semibold text-[#D99B66]">
              {correctedCount}
            </span>
            <span>manual / KNOWN</span>
            <span aria-hidden="true" className="text-zinc-700">
              ·
            </span>
            <span className="font-mono text-zinc-400">
              {modelStatus === 'loading'
                ? 'Loading TF-IDF + SVM model...'
                : modelStatus === 'ready'
                ? `SVM loaded (${compiledModel?.terms.length.toLocaleString()} AnnoCTR terms)`
                : 'Model unavailable'}
            </span>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#0B0B0C] border border-[#24242A] rounded-sm">
            {(['All', 'Model Predicted', 'Analyst Corrected'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setProvenanceFilter(status)}
                className={`px-2.5 py-1 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  provenanceFilter === status
                    ? 'bg-[#24242A] text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Entity Type Filter Strip */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTypeFilter('All')}
            className={`px-3 py-1.5 text-xs font-medium rounded-sm border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTypeFilter === 'All'
                ? 'bg-[#D99B66] text-[#0B0B0C] border-[#D99B66]'
                : 'bg-[#0B0B0C] text-zinc-300 border-[#24242A] hover:border-zinc-600 hover:text-white'
            }`}
          >
            All Classes
          </button>
          {ALL_WORKBENCH_TYPES.map((type) => {
            const meta = ENTITY_META[type];
            const isActive = activeTypeFilter === type;
            return (
              <button
                key={type}
                type="button"
                onClick={() => setActiveTypeFilter(isActive ? 'All' : type)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-sm border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#8BB4DC] text-[#0B0B0C] border-[#8BB4DC]'
                    : 'bg-[#0B0B0C] text-zinc-300 border-[#24242A] hover:border-zinc-600'
                }`}
              >
                <span
                  className={`font-mono text-[10px] px-1 py-0.5 rounded-xs ${
                    isActive ? 'bg-[#0B0B0C]/20 text-[#0B0B0C]' : meta.markerClass
                  }`}
                >
                  {meta.shortCode}
                </span>
                <span>{type}</span>
              </button>
            );
          })}
        </div>

        {feedbackMessage && (
          <div
            role="status"
            className="flex items-center gap-2 text-xs font-medium text-emerald-200 bg-emerald-950/50 border border-emerald-800/60 rounded-sm px-3.5 py-2"
          >
            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{feedbackMessage}</span>
          </div>
        )}
      </div>

      {/* Main Split Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#24242A]">
        {/* Left 7 Columns: Highlighted Document */}
        <div className="lg:col-span-7 p-5 sm:p-6 flex flex-col justify-between gap-6 bg-[#121215]">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h3 className="font-display text-base font-semibold text-white">
                Highlighted Threat Report
              </h3>
              <span className="text-xs text-zinc-400">
                Click any highlighted entity to inspect or reclassify
              </span>
            </div>

            {modelStatus === 'loading' ? (
              <div className="h-[340px] bg-[#0B0B0C] border border-[#24242A] rounded-sm p-5 space-y-3 animate-pulse">
                <div className="h-4 bg-[#1C1C22] rounded w-3/4" />
                <div className="h-4 bg-[#1C1C22] rounded w-full" />
                <div className="h-4 bg-[#1C1C22] rounded w-5/6" />
                <div className="h-4 bg-[#1C1C22] rounded w-2/3" />
              </div>
            ) : (
              <div className="max-h-[470px] overflow-y-auto text-[15px] leading-[1.9] text-zinc-200 whitespace-pre-wrap bg-[#0B0B0C] border border-[#24242A] rounded-sm p-5">
                {renderedSegments.map((segment) => {
                  if (segment.kind === 'text') {
                    return <span key={segment.key}>{segment.content}</span>;
                  }
                  const { occurrence, dimmed } = segment;
                  const meta = ENTITY_META[occurrence.type];
                  const isSelected = selectedEntityId === occurrence.id;

                  return (
                    <button
                      key={segment.key}
                      type="button"
                      onClick={() =>
                        setSelectedEntityId(isSelected ? null : occurrence.id)
                      }
                      title={`${occurrence.type} · ${occurrence.provenance}`}
                      className={`inline-flex items-baseline gap-1 px-1.5 py-0.5 mx-0.5 rounded-xs font-medium transition-opacity cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D99B66] ${
                        meta.highlightClass
                      } ${dimmed ? 'opacity-25' : 'opacity-100'} ${
                        isSelected ? 'ring-2 ring-white' : ''
                      }`}
                    >
                      <span>{occurrence.text}</span>
                      <span className="font-mono text-[10px] tracking-tight opacity-85">
                        [{meta.shortCode}]
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {selectedEntity && (
            <div className="border border-[#3A3A44] bg-[#18181D] rounded-sm p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs text-zinc-400">Selected Entity Span</span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="font-display font-semibold text-white">
                      {selectedEntity.text}
                    </span>
                    <span className="text-zinc-600" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-xs font-medium text-[#D99B66]">
                      {selectedEntity.provenance}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveOccurrence(selectedEntity.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-rose-300 bg-[#0B0B0C] border border-rose-500/40 hover:bg-rose-950/40 rounded-sm transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remove Tag
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {ALL_WORKBENCH_TYPES.map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => handleReclassifyOccurrence(selectedEntity.id, type)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-sm border transition-colors cursor-pointer ${
                      selectedEntity.type === type
                        ? 'bg-[#D99B66] text-[#0B0B0C] border-[#D99B66]'
                        : 'bg-[#0B0B0C] text-zinc-300 border-[#2C2C34] hover:border-zinc-500'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
          )}

          <form
            onSubmit={handleAddMissedTerm}
            className="pt-4 border-t border-[#24242A] flex flex-col sm:flex-row sm:items-end gap-3"
          >
            <div className="flex-1">
              <label
                htmlFor="missed-entity-input"
                className="block text-xs font-medium text-zinc-400 mb-1.5"
              >
                Add an unseen term in the report (human review)
              </label>
              <input
                id="missed-entity-input"
                type="text"
                value={newTermInput}
                onChange={(e) => setNewTermInput(e.target.value)}
                placeholder="e.g. TechTarget, Germany, WaterISAC..."
                className="w-full h-10 px-3 text-sm text-white bg-[#0B0B0C] border border-[#2C2C34] rounded-sm focus:outline-none focus:ring-1 focus:ring-[#D99B66]"
              />
            </div>
            <div>
              <label
                htmlFor="missed-entity-type"
                className="block text-xs font-medium text-zinc-400 mb-1.5"
              >
                Assign Class
              </label>
              <select
                id="missed-entity-type"
                value={newTermType}
                onChange={(e) => setNewTermType(e.target.value as EntityType)}
                className="h-10 px-3 text-sm text-white bg-[#0B0B0C] border border-[#2C2C34] rounded-sm focus:outline-none focus:ring-1 focus:ring-[#D99B66]"
              >
                {ALL_WORKBENCH_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 h-10 px-4 text-sm font-medium text-white bg-[#1F1F26] hover:bg-[#2A2A34] border border-[#2C2C34] rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#D99B66]" />
              Add Entity
            </button>
          </form>
        </div>

        {/* Right 5 Columns: Summary Table */}
        <div className="lg:col-span-5 p-5 sm:p-6 flex flex-col bg-[#121215]">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h3 className="font-display text-base font-semibold text-white">
              Entity Summary Table
            </h3>
            <span className="text-xs font-mono tabular-nums text-zinc-400">
              {summaryRows.length} rows
            </span>
          </div>

          {summaryRows.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-12 px-4 border border-dashed border-[#2C2C34] rounded-sm bg-[#0B0B0C]">
              <p className="text-sm font-medium text-zinc-300">
                No entities match the current filter.
              </p>
              <p className="text-xs text-zinc-500 mt-1 max-w-xs">
                Reset the filter or paste a report containing recognized cyber threat terms.
              </p>
            </div>
          ) : (
            <div className="border border-[#24242A] rounded-sm overflow-hidden bg-[#0B0B0C]">
              <div className="max-h-[470px] overflow-y-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 bg-[#16161B] border-b border-[#24242A] text-xs font-medium text-zinc-400">
                    <tr>
                      <th className="py-2.5 px-3">
                        <button
                          type="button"
                          onClick={() => toggleSort('name')}
                          className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                        >
                          entity
                          <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                      <th className="py-2.5 px-3">
                        <button
                          type="button"
                          onClick={() => toggleSort('type')}
                          className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                        >
                          type
                          <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                      <th className="py-2.5 px-3">source</th>
                      <th className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => toggleSort('count')}
                          className="inline-flex items-center gap-1 hover:text-white cursor-pointer ml-auto"
                        >
                          count
                          <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#202026] text-sm">
                    {summaryRows.map((row) => {
                      const meta = ENTITY_META[row.type];
                      const barWidth = Math.max(18, Math.round((row.count / maxRowCount) * 100));
                      return (
                        <tr
                          key={row.normalizedKey}
                          className="hover:bg-[#17171C] transition-colors"
                        >
                          <td className="py-2.5 px-3 font-medium text-zinc-100">
                            {row.displayName}
                          </td>
                          <td className="py-2.5 px-3">
                            <select
                              aria-label={`Change type for ${row.displayName}`}
                              value={row.type}
                              onChange={(e) =>
                                handleReclassifyGroup(
                                  row.displayName.toLowerCase(),
                                  row.type,
                                  e.target.value as EntityType
                                )
                              }
                              className={`text-xs font-medium bg-[#121215] border border-[#2C2C34] rounded-sm px-1.5 py-1 focus:outline-none focus:ring-1 focus:ring-[#D99B66] cursor-pointer ${meta.textClass}`}
                            >
                              {ALL_WORKBENCH_TYPES.map((t) => (
                                <option key={t} value={t} className="bg-[#121215] text-zinc-100">
                                  {t}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-2.5 px-3 text-xs whitespace-nowrap font-mono">
                            {row.provenance === 'Analyst Corrected' ? (
                              <span className="text-[#D99B66]">manual</span>
                            ) : (
                              <span className="text-zinc-400">model</span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            <div className="inline-flex items-center justify-end gap-2">
                              <div className="w-10 h-1.5 bg-[#1F1F26] rounded-full overflow-hidden hidden sm:block">
                                <div
                                  className="h-full bg-[#8BB4DC] rounded-full"
                                  style={{ width: `${barWidth}%` }}
                                />
                              </div>
                              <span className="font-mono tabular-nums text-white font-semibold">
                                {row.count}
                              </span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <p className="text-xs text-zinc-400 mt-3 leading-relaxed">
            Columns mirror <span className="font-mono text-zinc-300">app.py</span> CSV export:{' '}
            <span className="font-mono text-zinc-300">entity, type, source (manual | model), count</span>.
          </p>
        </div>
      </div>
    </div>
  );
}
