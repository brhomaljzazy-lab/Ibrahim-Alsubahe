**Akira report**[Summary](#summary)[Attack chain](#chain)[Timeline](#timeline)[Risks](#risks)[Sources](#sources)[Recommendations](#actions)[Plan](#plan)[References](#refs)

TLP:CLEAR · open-source intelligence

# Akira ransomware: what defenders need to know

A threat intelligence report built from government advisories and trade reporting. It grades the sources, maps the attack chain, and ranks the defenses that matter most.

**13 Nov 2025**Joint CISA/FBI advisory AA24-109A updated

**≈ $244M**Proceeds claimed by Akira actors by late Sept 2025, per CISA

**Windows + ESXi**Encryptors for desktops, servers and virtual machines

Cybersecurity Diploma integrated project · Report date 27 November 2026 · Team: \[names\]

## Executive summary

Akira is a ransomware-as-a-service operation active since 2023. Affiliates break into a network, steal data, then encrypt systems and demand payment twice: once for decryption and once for not leaking the stolen files.

US and international agencies updated their joint advisory in November 2025 and warned of an imminent threat to critical infrastructure. Our assessment is that the most effective defenses are ordinary and affordable: strong multi-factor authentication on remote access, fast patching of internet-facing systems, protected backups, and monitoring for credential theft and large outbound transfers.

### Problem

Threat reports vary widely in quality. Teams need one verified, prioritized picture.

### Method

Intelligence cycle, Admiralty source grading, MITRE ATT&CK mapping, TLP handling.

### Outcome

A source-graded threat profile, ranked recommendations and a phased remediation plan.

## Background

**Ransomware-as-a-service.** Developers run the malware and leak site. Affiliates carry out the intrusions, so techniques differ between incidents. Defenders should track behaviors, not one fixed toolset.

**Double extortion.** Data is stolen before encryption. Good backups do not remove the risk of publication, regulatory exposure or customer harm.

**Hypervisor targeting.** One ESXi host can run dozens of servers, so encrypting it causes an outage far larger than one infected workstation.

### Scope and limits

### In scope

Public reporting from 2023 to date: tactics, techniques, procedures, published indicators and defensive controls.

### Out of scope

Contacting actors, visiting leak sites, running malware, private feeds, attributing actors to people or states.

### Limitations

Open sources lag live activity. Indicators expire fast. Ransom totals and leak-site counts are claims, not audited figures.

## The attack chain, stage by stage

Select a stage to see what attackers are reported to do and where defenders can stop them. Behaviors outlast indicators such as IP addresses, so detections should target these stages.

Stage descriptions summarize commonly reported behavior. Teams should confirm each against the advisory’s own ATT&CK tables and add technique IDs.

## Timeline

1. **2023**Akira first observed. Early encryptor written in C++, files renamed with the .akira extension.
2. **August 2023**Some attacks begin using the “Megazord” variant. A Linux variant for VMware ESXi is also reported.
3. **18 April 2024**CISA, FBI and partners publish advisory AA24-109A.
4. **Late September 2025**CISA cites about $244.17 million in claimed proceeds.
5. **13 November 2025**Advisory updated with new tactics, indicators and detection guidance. It highlights risk to critical infrastructure.

## Threats, risks and impact

Likelihood ratings are our analytic judgments for a mid-sized organization with a Windows domain, VPN access and virtualized servers.

| Scenario | Likelihood | Impact |
| --- | --- | --- |
| VPN compromise with stolen or guessed credentials, no MFA | High | Network foothold, full intrusion chain |
| Exploitation of unpatched edge or backup software | High | Initial access or privilege escalation |
| Mass data theft followed by leak threat | High | Fines, reputational damage |
| Hypervisor encryption | Medium | Prolonged multi-system outage |
| Backup destruction | Medium | No recovery without paying |

### Gaps this threat exposes

Remote access without strong MFA. Slow patching of edge and backup software. Flat networks. Reused passwords and excess admin rights. Weak outbound monitoring. Backups reachable from the domain. No rehearsed ransomware playbook.

## How we graded the sources

Reliability uses the Admiralty scale from A (completely reliable) to F (cannot be judged). Government advisories are our primary evidence. Secondary articles mostly repeat them.

| Source | Type | Grade | Use |
| --- | --- | --- | --- |
| CISA/FBI/HHS advisory AA24-109A, updated Nov 2025 | Government advisory | A | Primary evidence for history, tactics, indicators |
| CISA alert on the November 2025 update | Government alert | A | Confirms scope of the update |
| CISA #StopRansomware index | Government | A | Context among other advisories |
| TechTarget HealthTech Security | Trade press | B | Reports the $244.17M figure attributed to CISA |
| IDTechWire | Trade press | C | “FBI top five” claim needs a primary source |
| ISC2 forum, WaterISAC | Community | C | Re-distribution only, no independent value |

### Assessments

### High confidence

Akira remains active and successful. Several agencies updated the advisory in 2025.

### Moderate confidence

Initial access relies on weak remote access and unpatched devices, not novel exploits. The variants show deliberate adaptation.

### Low to moderate

Public victim and revenue figures probably understate the true scale, since many victims never report.

## Recommendations

Ranked by how much risk each action removes for the effort. Filter by priority.

| Priority | Action | Why |
| --- | --- | --- |

## Remediation plan

| Phase | Actions | Owner | Timeframe |
| --- | --- | --- | --- |
| Immediate | MFA on remote access. Emergency patching of edge and backup systems. Test backup restores. | IT Operations, Security Lead | 0–30 days |
| Short term | EDR coverage and detections. Outbound monitoring. Hypervisor hardening. Load current indicators. | SOC, Infrastructure | 30–90 days |
| Medium term | Network segmentation. Privileged access management. Credential hygiene campaign. | Network Architect, IAM | 3–9 months |
| Ongoing | Ransomware tabletop exercises. Quarterly review of advisory updates. | CISO, Incident Response Lead | Every 3–6 months |

Success metrics: share of remote accounts with MFA, time to patch known exploited vulnerabilities, backup restore success rate, time to detect and contain a simulated intrusion.

### Conclusion and future work

Public government reporting gives defenders enough to prioritize well. Behaviors outlast indicators, and grading sources makes conclusions easier to defend. Next steps: track advisory updates, test detections in a lab, compare Akira with other #StopRansomware subjects, and add sector-specific victim analysis.

## References

1. CISA, FBI, HHS and partners. *#StopRansomware: Akira Ransomware*, AA24-109A (2024, updated 2025). [cisa.gov](https://www.cisa.gov/news-events/cybersecurity-advisories/aa24-109a)
2. CISA, FBI and partners. Akira advisory, updated 13 Nov 2025 (PDF). [ic3.gov](https://www.ic3.gov/CSA/2025/251113.pdf)
3. CISA. *CISA and partners release advisory update on Akira ransomware* (13 Nov 2025). [cisa.gov](https://www.cisa.gov/news-events/alerts/2025/11/13/cisa-and-partners-release-advisory-update-akira-ransomware)
4. CISA. *Ransomware alerts and tips*. [cisa.gov](https://www.cisa.gov/ransomware-alerts-and-tips)
5. TechTarget HealthTech Security. *Akira ransomware poses imminent threat to critical infrastructure, CISA says*. [techtarget.com](https://www.techtarget.com/healthtechsecurity/news/366634469/Akira-ransomware-poses-imminent-threat-to-critical-infrastructure-CISA-says)
6. IDTechWire. *Akira ransomware now among FBI’s top five threats as CISA updates joint advisory*. [idtechwire.com](https://idtechwire.com/akira-ransomware-now-among-fbis-top-five-threats-as-cisa-updates-joint-advisory/)
7. MITRE. *ATT&CK Enterprise Matrix*. [attack.mitre.org](https://attack.mitre.org/)
8. CISA. *Known Exploited Vulnerabilities Catalog*. [cisa.gov](https://www.cisa.gov/known-exploited-vulnerabilities-catalog)
9. CISA. *#StopRansomware Guide*. [cisa.gov](https://www.cisa.gov/stopransomware)

Compiled from public sources, accessed 27 November 2026. Verify each claim against its source before relying on it.