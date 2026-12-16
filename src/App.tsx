import { ArrowDownRight } from 'lucide-react';
import { useState } from 'react';
import { Interactive3DFrame } from './components/Interactive3DFrame';
import { InteractiveWorkbench } from './components/InteractiveWorkbench';
import { TopNav } from './components/TopNav';
import {
  AKIRA_ATTACK_STAGES,
  ENTITY_META,
  ENTITY_TYPES,
  EntityType,
  PIPELINE_STEPS,
  TECH_STACK,
} from './data/threatTagData';

const ENTITY_CONTEXT_EXAMPLES: Record<
  EntityType,
  { before: string; entity: string; after: string }
> = {
  Malware: {
    before: 'Final encryption routines deployed ',
    entity: 'Akira',
    after: ' and Megazord payloads across compromised Windows and ESXi hosts.',
  },
  'Threat Group': {
    before: 'Joint advisories track this intrusion cluster in part as ',
    entity: 'Storm-1567',
    after: ' affiliates operating ransomware-as-a-service.',
  },
  Tool: {
    before: 'Operators maintained remote access using ',
    entity: 'AnyDesk',
    after: ' and transferred staged archives via FileZilla.',
  },
  Technique: {
    before: 'In one August 2026 incident, an affiliate rebooted into ',
    entity: 'Safe Mode',
    after: ' with Networking to disable endpoint sensors.',
  },
  Tactic: {
    before: 'Compromised VPN accounts without MFA enabled ',
    entity: 'Initial Access',
    after: ' into the corporate perimeter.',
  },
  Organization: {
    before: 'Technical indicators were published jointly by ',
    entity: 'CISA',
    after: ' and the FBI in advisory AA24-109A.',
  },
  Location: {
    before: 'Targeted victim organizations spanned the ',
    entity: 'United States',
    after: ', Europe, and Australia.',
  },
  Sector: {
    before: 'Disruptions heavily impacted ',
    entity: 'Healthcare',
    after: ' and critical Manufacturing environments.',
  },
  Concept: {
    before: 'Advisories distinguish general ',
    entity: 'malware',
    after: ' concepts from named ransomware variants.',
  },
};

function SectionDivider({ label }: { label: string }) {
  return (
    <div className="border-y border-[#24242A] bg-[#0B0B0C]">
      <div className="max-w-[1360px] mx-auto border-x border-[#24242A] arch-dots py-2.5 px-4 flex items-center justify-center relative">
        <span className="bg-[#0B0B0C] px-4 text-[11px] font-mono tracking-widest text-[#D99B66] uppercase">
          {label}
        </span>
      </div>
    </div>
  );
}

export default function App() {
  const [showArabicAbout, setShowArabicAbout] = useState(true);
  const [selectedStageIndex, setSelectedStageIndex] = useState(0);
  const [selectedTaxonomy, setSelectedTaxonomy] = useState<EntityType>('Malware');

  const activeStage = AKIRA_ATTACK_STAGES[selectedStageIndex];
  const activeTaxMeta = ENTITY_META[selectedTaxonomy];
  const activeTaxExample = ENTITY_CONTEXT_EXAMPLES[selectedTaxonomy];

  return (
    <div id="top" className="min-h-screen bg-[#0B0B0C] text-[#F3F4F6] flex flex-col">
      <TopNav />

      <main className="flex-1">
        {/* Hero Section: 3D Hand + Fingerprint Phone + Shield & Lock */}
        <section className="bg-[#0B0B0C]">
          <div className="max-w-[1360px] mx-auto border-x border-[#24242A] px-5 sm:px-8 lg:px-12 py-12 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
              {/* Left 5 cols: Dual-tone Headline & Arabic Subtitle */}
              <div className="lg:col-span-5 flex flex-col justify-center">
                <p className="text-xs font-mono tracking-wider text-[#D99B66] mb-4">
                  Cybersecurity Diploma Integrated Project
                </p>

                <h1
                  className="font-display font-bold tracking-tight text-white text-balance leading-[1.06]"
                  style={{ fontSize: 'clamp(2.25rem, 4vw, 3.6rem)' }}
                >
                  Turning Threat Reports{' '}
                  <span className="text-[#8BB4DC]">Into Structured</span>{' '}
                  <span className="text-[#D99B66]">Intelligence.</span>
                </h1>

                <p
                  dir="rtl"
                  lang="ar"
                  className="mt-5 text-lg sm:text-xl font-medium text-zinc-300 leading-relaxed"
                >
                  نحوّل تقارير التهديدات السيبرانية إلى معلومات منظمة.
                </p>

                <p className="mt-4 text-sm sm:text-base text-zinc-400 leading-relaxed max-w-lg">
                  An AI-powered entity extraction tool built in Python with scikit-learn and
                  Gradio, benchmarked on AnnoCTR with the Akira ransomware advisory as its primary
                  case study.
                </p>
              </div>

              {/* Center 4 cols: Interactive 3D Hand & Biometric Scanner */}
              <div className="lg:col-span-4 flex justify-center">
                <div className="w-full max-w-[380px]">
                  <Interactive3DFrame
                    src="/src/assets/images/hero_hand_fingerprint_lock_1797449695790.jpg"
                    alt="3D hand touching illuminated fingerprint scanner on tilted smartphone flanked by security shield and padlock"
                    aspectClass="aspect-square"
                    fallbackTitle="ThreatTag 3D Scanner"
                    fallbackSubtitle="Interactive Entity Classification"
                    intensity={15}
                    scrollDepth={11}
                  >
                    <div className="h-full flex flex-col justify-between p-4">
                      <div className="flex justify-start">
                        <div className="bg-[#0B0B0C]/85 backdrop-blur-sm border border-[#2C2C34] px-2.5 py-1 rounded-sm text-[11px] font-mono text-[#8BB4DC]">
                          Akira · MALWARE
                        </div>
                      </div>
                      <div className="flex justify-end">
                        <div className="bg-[#0B0B0C]/85 backdrop-blur-sm border border-[#D99B66]/50 px-2.5 py-1 rounded-sm text-[11px] font-mono text-[#D99B66]">
                          TF-IDF + SVM · ~80%
                        </div>
                      </div>
                    </div>
                  </Interactive3DFrame>
                </div>
              </div>

              {/* Right 3 cols: Direct CTA & Case Study Card */}
              <div className="lg:col-span-3 flex flex-col justify-center lg:pl-4 space-y-5">
                <div className="p-5 border border-[#24242A] bg-[#121215] rounded-sm space-y-3">
                  <div className="text-xs font-mono text-zinc-400">
                    Case Study · AA24-109A
                  </div>
                  <p className="text-sm text-zinc-300 leading-relaxed">
                    Upload HTML or text threat reports, inspect highlighted entities, correct
                    misclassifications, and export structured CSV counts.
                  </p>
                  <div className="pt-2 flex flex-col gap-2.5">
                    <a
                      href="#demo"
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-medium text-[#0B0B0C] bg-[#D99B66] hover:bg-[#E4AC7C] rounded-sm transition-colors whitespace-nowrap shrink-0"
                    >
                      Inspect Akira Report
                      <ArrowDownRight className="w-4 h-4" />
                    </a>
                    <a
                      href="#case-study"
                      className="inline-flex items-center justify-center px-4 py-2 text-xs font-medium text-zinc-300 hover:text-white border border-[#2C2C34] hover:border-zinc-500 rounded-sm transition-colors whitespace-nowrap shrink-0"
                    >
                      Read Case Study Findings
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <SectionDivider label="About The Project & Key Figures" />

        {/* Section 01: About, Problem & 3D Golden Heads Binary Matrix (Mirrors Screenshot 2) */}
        <section id="overview" className="bg-[#0B0B0C]">
          <div className="max-w-[1360px] mx-auto border-x border-[#24242A] px-5 sm:px-8 lg:px-12 py-16 lg:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              {/* Left 5 cols: Bilingual About & The Problem */}
              <div className="lg:col-span-5 space-y-7">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <span className="text-xs font-mono text-[#8BB4DC]">
                      01. Project Brief
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowArabicAbout((prev) => !prev)}
                      className="px-3 py-1 text-xs font-medium text-zinc-300 bg-[#16161B] border border-[#2C2C34] hover:border-[#D99B66]/60 rounded-sm transition-colors cursor-pointer"
                    >
                      {showArabicAbout ? 'Hide Arabic Summary' : 'عرض الملخص العربي'}
                    </button>
                  </div>

                  <p className="text-sm sm:text-base text-zinc-300 leading-[1.8]">
                    ThreatTag reads public cyber threat intelligence reports and highlights the key
                    entities inside them—ransomware families, threat groups, tools, techniques,
                    organizations, and locations. Built for a Cybersecurity Diploma integrated
                    project with the{' '}
                    <span className="text-white font-medium">Akira ransomware report</span> as its
                    main case study.
                  </p>

                  {showArabicAbout && (
                    <div
                      dir="rtl"
                      lang="ar"
                      className="mt-5 p-5 rounded-sm bg-[#121215] border border-[#24242A] text-zinc-200 leading-[1.9]"
                    >
                      <div className="text-xs font-semibold text-[#D99B66] mb-1.5">
                        عن المشروع
                      </div>
                      <p className="text-sm sm:text-[15px]">
                        أداة ذكاء اصطناعي تقرأ تقارير التهديدات السيبرانية وتبرز الكيانات المهمة
                        فيها، مثل برمجيات الفدية والمجموعات والأدوات والتقنيات. أُنجزت ضمن مشروع
                        دبلوم الأمن السيبراني، وتقرير Akira هو الحالة الدراسية الرئيسية.
                      </p>
                    </div>
                  )}
                </div>

                <div className="pt-6 border-t border-[#24242A]">
                  <h3 className="font-display text-lg font-semibold text-white mb-2">
                    The Problem
                  </h3>
                  <p className="text-sm text-zinc-400 leading-[1.75]">
                    Threat reports are long and unstructured. Analysts spend valuable time scanning
                    dense prose simply to locate the names that matter. ThreatTag accelerates review
                    by marking known entity names automatically while keeping human oversight
                    transparent.
                  </p>
                </div>
              </div>

              {/* Right 7 cols: Dual-Tone Headline + 3 Stacked Metrics + 3D Golden Heads Image */}
              <div className="lg:col-span-7 space-y-8">
                <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-white leading-[1.15] text-balance">
                  Faster Triage for{' '}
                  <span className="text-[#8BB4DC]">Cyber Threat</span>{' '}
                  <span className="text-[#D99B66]">Intelligence</span> Analysts.
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  <div className="md:col-span-5 space-y-4">
                    <div className="relative p-5 bg-[#121215] border border-[#24242A] rounded-sm">
                      <span className="font-display text-3xl sm:text-4xl font-bold text-white tabular-nums">
                        ~80<span className="text-[#D99B66]">%</span>
                      </span>
                      <p className="mt-1 text-xs text-zinc-400">
                        AnnoCTR test set classification accuracy
                      </p>
                    </div>

                    <div className="relative p-5 bg-[#121215] border border-[#24242A] rounded-sm">
                      <span className="font-display text-3xl sm:text-4xl font-bold text-white tabular-nums">
                        8<span className="text-[#8BB4DC]"> Classes</span>
                      </span>
                      <p className="mt-1 text-xs text-zinc-400">
                        Malware, Group, Tool, Technique, Tactic & more
                      </p>
                    </div>

                    <div className="relative p-5 bg-[#121215] border border-[#24242A] rounded-sm">
                      <span className="font-display text-3xl sm:text-4xl font-bold text-white tabular-nums">
                        $244<span className="text-[#D99B66]">M</span>
                      </span>
                      <p className="mt-1 text-xs text-zinc-400">
                        Claimed Akira proceeds cited in CISA AA24-109A
                      </p>
                    </div>
                  </div>

                  <div className="md:col-span-7">
                    <Interactive3DFrame
                      src="/src/assets/images/golden_heads_binary_matrix_1797449696159.jpg"
                      alt="Two metallic gold profile heads with illuminated binary digits streaming across dark background"
                      aspectClass="aspect-square"
                      fallbackTitle="AnnoCTR NLP Classifier"
                      fallbackSubtitle="TF-IDF + SVM Pipeline"
                      intensity={13}
                      scrollDepth={10}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <SectionDivider label="Akira Ransomware Case Study" />

        {/* Section 02: Akira Case Study (Red LED Server Corridor) & Attack Chain (Laptop Analysts) */}
        <section id="case-study" className="bg-[#0B0B0C]">
          <div className="max-w-[1360px] mx-auto border-x border-[#24242A] px-5 sm:px-8 lg:px-12 py-16 lg:py-24 space-y-16">
            {/* Top Case Study Split with 3D Red-LED Server Corridor */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-5 space-y-5">
                <div className="text-xs font-mono text-[#D99B66]">
                  Primary Case Study · TLP:CLEAR · Report Date 27 Nov 2026
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-white text-balance leading-[1.18]">
                  Akira Ransomware: Double Extortion & Hypervisor Impact
                </h2>
                <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
                  Built from joint CISA/FBI advisory AA24-109A (updated 13 Nov 2025) and vendor
                  reporting including Huntress (12 Aug 2026 Safe Mode incident). ThreatTag parses
                  the full advisory HTML so analysts can extract variants, tools, and affected
                  infrastructure rapidly.
                </p>

                <div className="grid grid-cols-2 gap-4 pt-2 border-t border-[#24242A]">
                  <div>
                    <div className="font-mono text-sm font-semibold text-white">
                      Windows + ESXi
                    </div>
                    <div className="text-xs text-zinc-400 mt-0.5">
                      Akira & Megazord encryptor variants
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-sm font-semibold text-white">
                      Admiralty A / B / C
                    </div>
                    <div className="text-xs text-zinc-400 mt-0.5">
                      Source reliability grading applied
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7">
                <Interactive3DFrame
                  src="/src/assets/images/server_corridor_red_leds_1797449696660.jpg"
                  alt="Symmetrical dark server rack corridor illuminated with red vertical LED indicators"
                  aspectClass="aspect-[4/3]"
                  fallbackTitle="ESXi & Enterprise Infrastructure"
                  fallbackSubtitle="Target Architecture"
                  intensity={11}
                  scrollDepth={9}
                >
                  <div className="h-full flex items-end p-4">
                    <div className="bg-[#0B0B0C]/85 backdrop-blur-sm border border-[#2C2C34] px-3 py-1.5 rounded-sm text-xs text-zinc-200">
                      Hypervisor Targeting: single ESXi host compromise impacts dozens of servers
                    </div>
                  </div>
                </Interactive3DFrame>
              </div>
            </div>

            {/* Interactive 6-Stage Attack Chain + Row of Laptop Analysts */}
            <div className="pt-12 border-t border-[#24242A] grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
                    Akira Attack Chain, Stage by Stage
                  </h3>
                  <p className="text-sm text-zinc-400 mt-1.5">
                    Select any stage from the case study report to inspect adversary behavior and
                    corresponding defender controls.
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {AKIRA_ATTACK_STAGES.map((item, idx) => {
                    const isSelected = selectedStageIndex === idx;
                    return (
                      <button
                        key={item.stage}
                        type="button"
                        onClick={() => setSelectedStageIndex(idx)}
                        className={`text-left px-3.5 py-2.5 rounded-sm border transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#1A1A20] border-[#D99B66] text-white'
                            : 'bg-[#121215] border-[#24242A] text-zinc-400 hover:text-white hover:border-zinc-600'
                        }`}
                      >
                        <div className="text-xs font-mono text-[#D99B66]">
                          0{idx + 1}. {item.subtitle}
                        </div>
                        <div className="text-sm font-semibold mt-0.5">{item.stage}</div>
                      </button>
                    );
                  })}
                </div>

                <div className="p-5 bg-[#121215] border border-[#24242A] rounded-sm grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <div className="text-xs font-mono text-[#D99B66] mb-1.5">
                      What attackers do
                    </div>
                    <p className="text-sm text-zinc-300 leading-relaxed">
                      {activeStage.attackerAction}
                    </p>
                  </div>
                  <div>
                    <div className="text-xs font-mono text-[#8BB4DC] mb-1.5">
                      Where to stop them
                    </div>
                    <p className="text-sm text-zinc-300 leading-relaxed">
                      {activeStage.defenderControl}
                    </p>
                    <div className="mt-3 pt-2.5 border-t border-[#24242A] text-xs font-mono text-zinc-400">
                      Tactic: {activeStage.tactic}
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5">
                <Interactive3DFrame
                  src="/src/assets/images/analysts_laptop_row_1797449697975.jpg"
                  alt="Row of cybersecurity specialists working on laptops in a dark operations center"
                  aspectClass="aspect-[4/3]"
                  fallbackTitle="SOC Analyst Triage"
                  fallbackSubtitle="Behavior-Driven Detection"
                  intensity={12}
                  scrollDepth={9}
                />
              </div>
            </div>
          </div>
        </section>

        <SectionDivider label="Interactive ThreatTag Workbench" />

        {/* Section 03: Live Interactive Workbench */}
        <section id="demo" className="bg-[#0B0B0C]">
          <div className="max-w-[1360px] mx-auto border-x border-[#24242A] px-5 sm:px-8 lg:px-12 py-16 lg:py-24">
            <div className="max-w-3xl mb-8">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white text-balance">
                Analyze Reports & Verify Entities Live
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-zinc-400 leading-relaxed">
                Powered directly by your exported TF-IDF + SVM model weights (2,505 AnnoCTR terms)
                and <span className="font-mono text-zinc-200">app.py</span> rules. Load the full
                Akira HTML report or upload your own file, click any highlighted entity to verify or
                reclassify it, and download the CSV table.
              </p>
            </div>

            <InteractiveWorkbench />
          </div>
        </section>

        <SectionDivider label="Entity Taxonomy & 4-Step Pipeline" />

        {/* Section 04: Entity Types, Pipeline & Center-Portrait Split Banner (Mirrors Screenshot 4) */}
        <section id="entities" className="bg-[#0B0B0C]">
          <div className="max-w-[1360px] mx-auto border-x border-[#24242A] px-5 sm:px-8 lg:px-12 py-16 lg:py-24 space-y-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-4 space-y-5">
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-white leading-[1.15]">
                  Eight{' '}
                  <span className="text-[#8BB4DC]">Entity</span>{' '}
                  <span className="text-[#D99B66]">Classes</span>
                </h2>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Click any class on the right to preview how ThreatTag marks that category inside
                  unstructured CTI prose.
                </p>

                <div className="p-5 bg-[#121215] border border-[#24242A] rounded-sm space-y-2.5">
                  <div className="text-xs font-mono text-[#D99B66]">
                    Live Context · {activeTaxMeta.type} [{activeTaxMeta.shortCode}]
                  </div>
                  <p className="text-sm text-zinc-200 leading-relaxed">
                    {activeTaxExample.before}
                    <span
                      className={`inline-flex items-baseline gap-1 px-1.5 py-0.5 mx-0.5 rounded-xs font-medium ${activeTaxMeta.highlightClass}`}
                    >
                      <span>{activeTaxExample.entity}</span>
                      <span className="font-mono text-[10px] opacity-85">
                        [{activeTaxMeta.shortCode}]
                      </span>
                    </span>
                    {activeTaxExample.after}
                  </p>
                </div>
              </div>

              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 border border-[#24242A] bg-[#121215]">
                {ENTITY_TYPES.map((type) => {
                  const meta = ENTITY_META[type];
                  const isSelected = selectedTaxonomy === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setSelectedTaxonomy(type)}
                      className={`text-left p-5 border-b border-r border-[#24242A] transition-colors cursor-pointer flex flex-col justify-between gap-3 ${
                        isSelected ? 'bg-[#191920]' : 'hover:bg-[#16161B]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-base font-semibold text-white">
                          {meta.type}
                        </span>
                        <span
                          className={`font-mono text-[11px] px-1.5 py-0.5 rounded-xs ${meta.markerClass}`}
                        >
                          {meta.shortCode}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-400 leading-relaxed">{meta.description}</p>
                      <div className="text-[11px] font-mono text-zinc-500">
                        {meta.examples.join(' · ')}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4-Step Pipeline */}
            <div className="pt-12 border-t border-[#24242A]">
              <h3 className="font-display text-xl font-bold text-white mb-6">
                How ThreatTag Processes a Report
              </h3>
              <div className="divide-y divide-[#24242A] border border-[#24242A] bg-[#121215]">
                {PIPELINE_STEPS.map((step) => (
                  <div
                    key={step.index}
                    className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-center"
                  >
                    <div className="md:col-span-2 font-mono text-sm font-semibold text-[#D99B66]">
                      STEP {step.index}
                    </div>
                    <div className="md:col-span-4 font-display text-lg font-semibold text-white">
                      {step.title}
                    </div>
                    <div className="md:col-span-6 text-sm text-zinc-400 leading-relaxed">
                      {step.description}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Center Portrait Split Banner (Mirrors Screenshot 4 Bottom) */}
            <div className="pt-12 border-t border-[#24242A]">
              <div className="py-10 px-4 flex flex-col items-center text-center gap-8">
                <div className="w-full flex flex-col md:flex-row items-center justify-center gap-6 md:gap-10">
                  <span className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-white">
                    HUMAN-VERIFIED
                  </span>

                  <div className="w-48 sm:w-56 shrink-0">
                    <Interactive3DFrame
                      src="/src/assets/images/engineer_server_portrait_1797449697403.jpg"
                      alt="Cybersecurity engineer standing beside enterprise server cabinets"
                      aspectClass="aspect-[3/4]"
                      fallbackTitle="Analyst Review"
                      intensity={14}
                      scrollDepth={10}
                    />
                  </div>

                  <span className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#D99B66]">
                    THREAT INTEL
                  </span>
                </div>

                <p className="text-sm text-zinc-400 max-w-md leading-relaxed">
                  Built to assist defenders in turning dense advisories like Akira AA24-109A into
                  transparent, analyst-reviewed CSV tables.
                </p>

                <a
                  href="#demo"
                  className="inline-flex items-center justify-center px-5 py-2.5 text-xs sm:text-sm font-medium text-white bg-[#17171B] hover:bg-[#222228] border border-[#D99B66]/60 rounded-sm transition-colors"
                >
                  Open ThreatTag Workbench
                </a>
              </div>
            </div>
          </div>
        </section>

        <SectionDivider label="Technology, Results & Honest Limitations" />

        {/* Section 05: Technology & Honest Limitations */}
        <section id="limitations" className="bg-[#0B0B0C]">
          <div className="max-w-[1360px] mx-auto border-x border-[#24242A] px-5 sm:px-8 lg:px-12 py-16 lg:py-24 space-y-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
              <div className="lg:col-span-6 p-6 sm:p-8 bg-[#121215] border border-[#24242A] rounded-sm flex flex-col justify-between">
                <div>
                  <h2 className="font-display text-2xl font-bold text-white mb-3">
                    Technology & Dataset
                  </h2>
                  <p className="text-sm text-zinc-400 leading-relaxed mb-6">
                    Trained on the AnnoCTR dataset (Bosch Research, LREC-COLING 2024, licensed CC
                    BY-SA 4.0) using classical interpretable NLP in Python.
                  </p>

                  <dl className="divide-y divide-[#24242A]">
                    {TECH_STACK.map((item) => (
                      <div key={item.name} className="py-4 first:pt-0 last:pb-0">
                        <dt className="font-display text-sm font-semibold text-[#8BB4DC]">
                          {item.name}
                        </dt>
                        <dd className="mt-1 text-sm text-zinc-300 leading-relaxed">{item.role}</dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div className="mt-8 pt-6 border-t border-[#24242A]">
                  <div className="flex items-center justify-between text-xs font-mono text-zinc-400 mb-2">
                    <span>AnnoCTR Test Accuracy</span>
                    <span className="text-white">~80% Predicted · ~20% Analyst Review</span>
                  </div>
                  <div className="w-full h-2.5 bg-[#0B0B0C] border border-[#24242A] overflow-hidden flex">
                    <div className="h-full bg-[#8BB4DC]" style={{ width: '80%' }} />
                    <div className="h-full bg-[#D99B66]" style={{ width: '20%' }} />
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 p-6 sm:p-8 bg-[#121215] border border-[#24242A] rounded-sm space-y-4">
                <h2 className="font-display text-2xl font-bold text-white mb-2">
                  Results & Limitations
                </h2>
                <p className="text-sm text-zinc-400 leading-relaxed mb-4">
                  On the AnnoCTR test set the classifier reached about{' '}
                  <span className="font-mono font-semibold text-white">80%</span> accuracy, and it
                  makes mistakes. ThreatTag assists analysts—it does not replace them.
                </p>

                <div className="p-4 bg-[#0B0B0C] border border-[#24242A] rounded-sm">
                  <h3 className="font-display text-sm font-semibold text-[#D99B66]">
                    Classifies known names rather than discovering new ones
                  </h3>
                  <p className="mt-1 text-sm text-zinc-400 leading-relaxed">
                    The TF-IDF + SVM classifier recognizes names present in training vocabulary or
                    EXTRA lists rather than automatically discovering unseen entities.
                  </p>
                </div>

                <div className="p-4 bg-[#0B0B0C] border border-[#24242A] rounded-sm">
                  <h3 className="font-display text-sm font-semibold text-[#D99B66]">
                    Human review is required
                  </h3>
                  <p className="mt-1 text-sm text-zinc-400 leading-relaxed">
                    Every extracted term records whether it came from the model or manual
                    correction so analysts can audit predictions before sharing exports.
                  </p>
                </div>

                <div className="p-4 bg-[#0B0B0C] border border-[#24242A] rounded-sm">
                  <h3 className="font-display text-sm font-semibold text-[#D99B66]">
                    Explicit scope boundaries
                  </h3>
                  <p className="mt-1 text-sm text-zinc-400 leading-relaxed">
                    ThreatTag does not verify threat claims, attribute attacks to adversaries, or
                    map techniques to MITRE ATT&CK IDs.
                  </p>
                </div>
              </div>
            </div>

            {/* Pre-Footer Code Silhouette Backdrop (Mirrors Screenshot 5) */}
            <div className="pt-8">
              <Interactive3DFrame
                src="/src/assets/images/code_silhouette_backdrop_1797449696468.jpg"
                alt="Silhouette in front of glowing code monitors"
                aspectClass="aspect-[16/9] max-h-[380px]"
                fallbackTitle="ThreatTag Open Research"
                intensity={7}
                scrollDepth={6}
              >
                <div className="h-full w-full bg-gradient-to-t from-[#0B0B0C]/90 via-[#0B0B0C]/55 to-[#0B0B0C]/40 flex flex-col items-center justify-center p-6 text-center">
                  <div className="text-xs font-mono text-[#D99B66] mb-3">
                    AnnoCTR · Akira AA24-109A · Gradio
                  </div>
                  <p className="font-display text-lg sm:text-2xl font-bold text-white max-w-2xl leading-snug text-balance">
                    Structured entity extraction with full human provenance for cyber defense
                    teams.
                  </p>
                </div>
              </Interactive3DFrame>
            </div>
          </div>
        </section>
      </main>

      {/* Dark Architectural Footer */}
      <footer className="bg-[#0B0B0C] border-t border-[#24242A]">
        <div className="max-w-[1360px] mx-auto border-x border-[#24242A] px-5 sm:px-8 lg:px-12 py-12 grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-5 space-y-2">
            <div className="font-display text-lg font-bold text-white">ThreatTag</div>
            <p className="text-xs text-zinc-400 leading-relaxed max-w-sm">
              Turning cyber threat intelligence reports into structured intelligence. Built for a
              Cybersecurity Diploma integrated project.
            </p>
            <p className="text-[11px] font-mono text-zinc-500 pt-2">
              Training data: AnnoCTR (Bosch Research, LREC-COLING 2024, CC BY-SA 4.0)
            </p>
          </div>

          <div className="md:col-span-4 space-y-2">
            <div className="text-xs font-mono text-zinc-500 uppercase tracking-wider mb-3">
              Project Sections
            </div>
            <div className="flex flex-col divide-y divide-[#202026] text-sm text-zinc-300">
              <a href="#overview" className="py-2 hover:text-[#D99B66] transition-colors">
                Overview
              </a>
              <a href="#case-study" className="py-2 hover:text-[#D99B66] transition-colors">
                Akira Case Study
              </a>
              <a href="#demo" className="py-2 hover:text-[#D99B66] transition-colors">
                Interactive Workbench
              </a>
              <a href="#entities" className="py-2 hover:text-[#D99B66] transition-colors">
                Entity Types
              </a>
              <a href="#limitations" className="py-2 hover:text-[#D99B66] transition-colors">
                Results & Limitations
              </a>
            </div>
          </div>

          <div className="md:col-span-3 space-y-2">
            <div className="text-xs font-mono text-zinc-500 uppercase tracking-wider mb-3">
              Model Stack
            </div>
            <div className="text-xs text-zinc-400 space-y-1.5 font-mono">
              <div>Python · scikit-learn</div>
              <div>TF-IDF + SVM Classifier</div>
              <div>Gradio · Google Colab</div>
              <div>Akira AA24-109A Case Study</div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
