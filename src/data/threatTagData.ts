export type EntityType =
  | 'Malware'
  | 'Threat Group'
  | 'Tool'
  | 'Technique'
  | 'Tactic'
  | 'Organization'
  | 'Location'
  | 'Sector'
  | 'Concept';

export type ModelRawLabel =
  | 'MALWARE'
  | 'GROUP'
  | 'TOOL'
  | 'TECHNIQUE'
  | 'TACTIC'
  | 'ORG'
  | 'LOC'
  | 'SECTOR'
  | 'CON';

export type ProvenanceStatus = 'Model Predicted' | 'Analyst Corrected';

export interface EntityTypeMeta {
  type: EntityType;
  modelLabel: ModelRawLabel;
  shortCode: string;
  description: string;
  examples: string[];
  highlightClass: string;
  markerClass: string;
  textClass: string;
}

export const ENTITY_TYPES: EntityType[] = [
  'Malware',
  'Threat Group',
  'Tool',
  'Technique',
  'Tactic',
  'Organization',
  'Location',
  'Sector',
];

export const ALL_WORKBENCH_TYPES: EntityType[] = [...ENTITY_TYPES, 'Concept'];

export const MODEL_LABEL_TO_ENTITY: Record<string, EntityType> = {
  MALWARE: 'Malware',
  GROUP: 'Threat Group',
  TOOL: 'Tool',
  TECHNIQUE: 'Technique',
  TACTIC: 'Tactic',
  ORG: 'Organization',
  LOC: 'Location',
  SECTOR: 'Sector',
  CON: 'Concept',
};

export const ENTITY_META: Record<EntityType, EntityTypeMeta> = {
  Malware: {
    type: 'Malware',
    modelLabel: 'MALWARE',
    shortCode: 'MAL',
    description: 'Ransomware families, loaders, encryptors, and custom malicious binaries.',
    examples: ['Akira', 'Megazord', 'Conti', 'LockBit'],
    highlightClass:
      'bg-rose-500/15 text-rose-200 border-b-2 border-rose-400 hover:bg-rose-500/25',
    markerClass: 'bg-rose-500/20 text-rose-200 border border-rose-500/40',
    textClass: 'text-rose-300',
  },
  'Threat Group': {
    type: 'Threat Group',
    modelLabel: 'GROUP',
    shortCode: 'GRP',
    description: 'Named threat actors, ransomware affiliates, and tracked intrusion clusters.',
    examples: ['Storm-1567', 'Akira Group', 'FIN7', 'APT29'],
    highlightClass:
      'bg-amber-500/15 text-amber-200 border-b-2 border-amber-400 hover:bg-amber-500/25',
    markerClass: 'bg-amber-500/20 text-amber-200 border border-amber-500/40',
    textClass: 'text-amber-300',
  },
  Tool: {
    type: 'Tool',
    modelLabel: 'TOOL',
    shortCode: 'TOL',
    description: 'Dual-use remote utilities, credential tools, and file-transfer software.',
    examples: ['AnyDesk', 'Mimikatz', 'FileZilla', 'WinRAR'],
    highlightClass:
      'bg-sky-500/15 text-sky-200 border-b-2 border-sky-400 hover:bg-sky-500/25',
    markerClass: 'bg-sky-500/20 text-sky-200 border border-sky-500/40',
    textClass: 'text-sky-300',
  },
  Technique: {
    type: 'Technique',
    modelLabel: 'TECHNIQUE',
    shortCode: 'TEC',
    description: 'Observable adversary behaviors such as Safe Mode reboots or credential dumping.',
    examples: ['Credential Dumping', 'Safe Mode', 'Spearphishing', 'double extortion'],
    highlightClass:
      'bg-indigo-500/15 text-indigo-200 border-b-2 border-indigo-400 hover:bg-indigo-500/25',
    markerClass: 'bg-indigo-500/20 text-indigo-200 border border-indigo-500/40',
    textClass: 'text-indigo-300',
  },
  Tactic: {
    type: 'Tactic',
    modelLabel: 'TACTIC',
    shortCode: 'TAC',
    description: 'High-level operational objectives across the MITRE ATT&CK intrusion lifecycle.',
    examples: ['Initial Access', 'Lateral Movement', 'Exfiltration', 'Impact'],
    highlightClass:
      'bg-violet-500/15 text-violet-200 border-b-2 border-violet-400 hover:bg-violet-500/25',
    markerClass: 'bg-violet-500/20 text-violet-200 border border-violet-500/40',
    textClass: 'text-violet-300',
  },
  Organization: {
    type: 'Organization',
    modelLabel: 'ORG',
    shortCode: 'ORG',
    description: 'Government agencies, incident responders, vendors, and frameworks cited.',
    examples: ['CISA', 'FBI', 'Huntress', 'MITRE'],
    highlightClass:
      'bg-emerald-500/15 text-emerald-200 border-b-2 border-emerald-400 hover:bg-emerald-500/25',
    markerClass: 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/40',
    textClass: 'text-emerald-300',
  },
  Location: {
    type: 'Location',
    modelLabel: 'LOC',
    shortCode: 'LOC',
    description: 'Targeted countries, regions, and geographic jurisdictions mentioned in advisories.',
    examples: ['United States', 'North America', 'Europe', 'Australia'],
    highlightClass:
      'bg-cyan-500/15 text-cyan-200 border-b-2 border-cyan-400 hover:bg-cyan-500/25',
    markerClass: 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/40',
    textClass: 'text-cyan-300',
  },
  Sector: {
    type: 'Sector',
    modelLabel: 'SECTOR',
    shortCode: 'SEC',
    description: 'Targeted industry verticals and critical infrastructure sectors.',
    examples: ['Healthcare', 'Manufacturing', 'Education', 'Financial Services'],
    highlightClass:
      'bg-orange-500/15 text-orange-200 border-b-2 border-orange-400 hover:bg-orange-500/25',
    markerClass: 'bg-orange-500/20 text-orange-200 border border-orange-500/40',
    textClass: 'text-orange-300',
  },
  Concept: {
    type: 'Concept',
    modelLabel: 'CON',
    shortCode: 'CON',
    description: 'General cybersecurity concepts or artifacts recognized by AnnoCTR (CON).',
    examples: ['malware', 'ransomware', 'encryption'],
    highlightClass:
      'bg-zinc-500/20 text-zinc-200 border-b-2 border-zinc-400 hover:bg-zinc-500/30',
    markerClass: 'bg-zinc-500/20 text-zinc-300 border border-zinc-500/40',
    textClass: 'text-zinc-300',
  },
};

export const DEFAULT_EXTRA_TERMS =
  'Akira, Megazord, ESXi, Windows, Linux, VPN, MFA, CISA, FBI, Huntress, double extortion, Safe Mode';

export const DEFAULT_IGNORE_TERMS = [
  'mfa',
  'vpn',
  'esxi',
  'windows',
  'linux',
  'version',
  'distribution',
];

export const KNOWN_OVERRIDES: Record<string, EntityType> = {
  akira: 'Malware',
  megazord: 'Malware',
  cisa: 'Organization',
  fbi: 'Organization',
  mitre: 'Organization',
  huntress: 'Organization',
};

export interface SampleReport {
  id: string;
  title: string;
  sourceLabel: string;
  year: string;
  description: string;
  text: string;
}

export const SAMPLE_REPORTS: SampleReport[] = [
  {
    id: 'akira-case-study',
    title: 'Akira Ransomware: Threat Intelligence Report (Project Case Study)',
    sourceLabel: 'Primary Case Study · CISA / FBI AA24-109A & Huntress',
    year: '2026',
    description:
      'Excerpts directly from the Cybersecurity Diploma Akira Threat Intelligence Report analyzed by app.py.',
    text: `Akira is a ransomware-as-a-service operation active since 2023. Affiliates break into a network, steal data, then encrypt systems and demand payment twice: once for decryption and once for not leaking the stolen files. US and international agencies updated their joint advisory AA24-109A in November 2025 and warned of an imminent threat to critical infrastructure across North America, Europe, and Australia.

First observed in 2023, early encryptors targeted Windows environments before expanding in August 2023 to the Megazord variant and a Linux encryptor for VMware ESXi hypervisors. By late September 2025, CISA and FBI cited approximately $244.17 million in actor-claimed proceeds.

Reported entry points for Initial Access include single-factor VPN services and exploitation of vulnerable Cisco edge devices. Inside victim networks, Storm-1567 and related affiliates use Mimikatz for credential dumping, AnyDesk and RustDesk for lateral movement, and FileZilla or Rclone for exfiltration. In an August 2026 incident reported by Huntress, an affiliate rebooted a host into Safe Mode with Networking to impair endpoint detection under Defense Evasion prior to Impact across Healthcare, Manufacturing, and Financial Services targets in the United States.`,
  },
  {
    id: 'enterprise-loader-report',
    title: 'Corporate Network Intrusion Summary',
    sourceLabel: 'Secondary Sample · Public Incident Brief',
    year: '2025',
    description:
      'Secondary unstructured report demonstrating multi-stage tooling, phishing vectors, and sector extraction.',
    text: `Incident responders from Mandiant and Microsoft investigated an intrusion affecting Energy and Telecommunications providers in the United Kingdom and Canada. The campaign began with spearphishing attachments that delivered Qakbot to establish Initial Access and Execution on corporate workstations.

Following initial compromise, the threat group FIN7 deployed Cobalt Strike beacons and PsExec to automate lateral movement toward domain controllers. To evade endpoint sensors under Defense Evasion, the operators used DLL Side-Loading alongside legitimate binaries. Prior to encryption, attackers queried Active Directory with BloodHound and exfiltrated engineering records from Healthcare and Energy subsidiaries.`,
  },
];

export interface AttackStage {
  stage: string;
  subtitle: string;
  attackerAction: string;
  defenderControl: string;
  tactic: string;
}

export const AKIRA_ATTACK_STAGES: AttackStage[] = [
  {
    stage: 'Initial access',
    subtitle: 'Get in',
    attackerAction:
      'Reported entry points include VPN services without MFA, valid stolen credentials, and exploitation of vulnerable edge devices.',
    defenderControl:
      'Enforce phishing-resistant MFA. Patch internet-facing devices listed in CISA’s Known Exploited Vulnerabilities catalog.',
    tactic: 'Initial Access',
  },
  {
    stage: 'Foothold',
    subtitle: 'Stay in',
    attackerAction:
      'Attackers create new accounts and use credential-dumping tools to gain higher privileges.',
    defenderControl:
      'Alert on new admin accounts and credential-dumping behavior. Tier admin accounts and limit local admin rights.',
    tactic: 'Persistence · Privilege Escalation · Credential Access',
  },
  {
    stage: 'Movement',
    subtitle: 'Spread',
    attackerAction:
      'Network scanning, followed by remote desktop and remote-management tools to reach servers.',
    defenderControl:
      'Segment the network. Alert on unapproved remote-access software and unusual internal logins.',
    tactic: 'Discovery · Lateral Movement',
  },
  {
    stage: 'Evasion',
    subtitle: 'Hide',
    attackerAction:
      'Security tools are disabled before encryption. In one August 2026 incident reported by Huntress, an affiliate rebooted a host into Safe Mode with Networking to take EDR offline.',
    defenderControl:
      'Use tamper protection on EDR. Alert when security services stop or change, and on unexpected Safe Mode reboots.',
    tactic: 'Defense Evasion',
  },
  {
    stage: 'Exfiltration',
    subtitle: 'Steal',
    attackerAction:
      'Data is copied to attacker-controlled storage with file-transfer utilities before encryption (double extortion).',
    defenderControl:
      'Monitor and limit outbound transfers. Alert on bulk uploads and unapproved file-sync tools.',
    tactic: 'Exfiltration',
  },
  {
    stage: 'Impact',
    subtitle: 'Encrypt',
    attackerAction:
      'Windows hosts and VMware ESXi virtual machines are encrypted using Akira or Megazord variants, followed by ransom notes and leak threats.',
    defenderControl:
      'Keep offline or immutable tested backups. Lock down hypervisor management and rehearse the ransomware playbook.',
    tactic: 'Impact',
  },
];

export const PIPELINE_STEPS = [
  {
    index: '01',
    title: 'Upload or Paste Report',
    description:
      'Ingest public cyber threat intelligence reports as HTML advisories or plain text, stripping scripts and markup cleanly.',
  },
  {
    index: '02',
    title: 'Detect Candidate Entity Names',
    description:
      'Match candidate mentions against learned AnnoCTR terms plus analyst-supplied EXTRA keywords while filtering IGNORE noise.',
  },
  {
    index: '03',
    title: 'Classify with TF-IDF + SVM',
    description:
      'Score each extracted term with the scikit-learn SVM model (~80% AnnoCTR accuracy) and apply verified KNOWN analyst rules.',
  },
  {
    index: '04',
    title: 'Review, Correct & Export CSV',
    description:
      'Inspect highlighted entities inside the original report, review counts with Model vs. Analyst provenance, and export CSV.',
  },
];

export const TECH_STACK = [
  {
    name: 'Python & scikit-learn',
    role: 'TF-IDF (char_wb 2–4 grams) paired with a linear SVC classifier exported from threattag_model.joblib.',
  },
  {
    name: 'AnnoCTR Dataset',
    role: 'Bosch Research (LREC-COLING 2024), licensed under CC BY-SA 4.0 for cyber threat entity annotation.',
  },
  {
    name: 'Gradio & Google Colab',
    role: 'Model prototyping in Colab notebooks and analyst review UI via Gradio (app.py).',
  },
  {
    name: 'Akira Report Case Study',
    role: 'Joint CISA/FBI AA24-109A & Huntress intelligence dossier serving as the live validation benchmark.',
  },
];
