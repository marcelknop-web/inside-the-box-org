export type PhaseStatus = 'planned' | 'active' | 'review' | 'blocked' | 'signed';
export interface Phase {
  id: number; start: string; end: string; days: number;
  title: Record<'de' | 'en' | 'fr', string>; group: number; approvers: string[];
  deliverables: { name: string; format: string }[];
}
const gf = 'Geschäftsführung';
const isms = 'ISMS-Verantwortlicher';
const results = (items: [string, string][]) => items.map(([name, format]) => ({ name, format }));
// Proposal leaves the start date open; 4 Jan 2027 is a planning baseline for 8 months.
export const PROJECT = { name: 'RS Diving ISMS', start: '2027-01-04', end: '2027-08-27', weeks: 34, source: 'DRYNET ISO 27001 Angebot v0.7 · Dez 2026' };
export const phases: Phase[] = [
  { id: 1, start: '2027-01-04', end: '2027-01-29', days: 6, group: 0,
    title: { de: 'Fundament', en: 'Foundation', fr: 'Fondations' }, approvers: [gf],
    deliverables: results([['Kontextanalyse und Geltungsbereich', 'Word · PDF'], ['Informationssicherheitsleitlinie', 'Word · PDF'], ['Sicherheitsziele mit Kennzahlen', 'Excel'], ['Rollen- und Verantwortungsmatrix', 'Excel'], ['Projektplan und Dokumentenlenkung', 'Excel · Word']]) },
  { id: 2, start: '2027-01-11', end: '2027-02-26', days: 10, group: 0,
    title: { de: 'Risikomanagement und SoA', en: 'Risk management & SoA', fr: 'Gestion des risques & DdA' }, approvers: [gf, 'Risikoeigner'],
    deliverables: results([['Risikomanagement-Methode', 'Word · PDF'], ['Werte-Inventar', 'Excel'], ['Risikoregister', 'Excel'], ['Risikobehandlungsplan', 'Excel'], ['Erklärung zur Anwendbarkeit (SoA)', 'Excel · PDF']]) },
  { id: 3, start: '2027-02-01', end: '2027-05-28', days: 14, group: 1,
    title: { de: 'Regelwerk und Organisation', en: 'Policies & organisation', fr: 'Politiques & organisation' }, approvers: [isms, gf],
    deliverables: results([['Richtlinien-Set (rund zwölf Dokumente)', 'Word · PDF'], ['Lieferanten- und Cloud-Register', 'Excel'], ['Rechtskataster', 'Excel'], ['Notfall- und Kontinuitätskonzept', 'Word · PDF'], ['Nachweisregister', 'Excel']]) },
  { id: 4, start: '2027-02-01', end: '2027-05-28', days: 10, group: 1,
    title: { de: 'Technische Maßnahmen', en: 'Technical controls', fr: 'Mesures techniques' }, approvers: [isms, 'IT-Betrieb'],
    deliverables: results([['Protokollierungs- und Überwachungskonzept', 'Word · PDF'], ['Netzwerk- und Segmentierungskonzept', 'Word · Visio'], ['Datensicherungskonzept mit Wiederherstellungstest', 'Word · PDF'], ['Kryptografie- und Schlüsselrichtlinie', 'Word · PDF'], ['Verfahren für Schwachstellen und Änderungen', 'Word · PDF'], ['Technische Nachweise', 'Konfiguration · Test']]) },
  { id: 5, start: '2027-05-03', end: '2027-06-25', days: 11, group: 2,
    title: { de: 'Wirksamkeit', en: 'Effectiveness', fr: 'Efficacité' }, approvers: [gf],
    deliverables: results([['Schulungsunterlagen und Teilnahmenachweise', 'PowerPoint · Aufzeichnung'], ['Kennzahlenbericht', 'Excel · PDF'], ['Re-Assessment-Bericht', 'Word · PDF'], ['Auditprogramm und interner Auditbericht', 'Word · PDF'], ['Protokoll der Managementbewertung', 'Word · PDF'], ['Korrekturmaßnahmenplan', 'Excel']]) },
  { id: 6, start: '2027-07-05', end: '2027-08-27', days: 9, group: 2,
    title: { de: 'Zertifizierung', en: 'Certification', fr: 'Certification' }, approvers: [gf],
    deliverables: results([['Entscheidungsvorlage Zertifizierungsstelle', 'Word · PDF'], ['Audit-Leitfaden und Dokumentenindex', 'Word · Excel'], ['Maßnahmenplan zu Auditfeststellungen', 'Excel'], ['ISMS-Navigator mit Jahresplan', 'Browser-Tool'], ['Übergabeprotokoll', 'PDF · unterzeichnet']]) },
];
export interface PhaseState { start: string; end: string; status: PhaseStatus; completed: number[]; approvals: string[]; note: string; }
export type TrackerState = Record<number, PhaseState>;
export const initialState = (): TrackerState => Object.fromEntries(phases.map(p => [p.id, { start: p.start, end: p.end, status: 'planned', completed: [], approvals: [], note: '' }]));
export function canSignOff(phase: Phase, state: PhaseState) {
  return phase.deliverables.every((_, i) => state.completed.includes(i)) && phase.approvers.every(a => state.approvals.includes(a));
}
export function progress(phase: Phase, state: PhaseState) {
  return Math.round(100 * phase.deliverables.filter((_, i) => state.completed.includes(i)).length / phase.deliverables.length);
}
export function validPeriod(start: string, end: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(start) && /^\d{4}-\d{2}-\d{2}$/.test(end) && Number.isFinite(Date.parse(start)) && Number.isFinite(Date.parse(end)) && start >= PROJECT.start && end <= PROJECT.end && start <= end;
}
export function readState(raw: string | null): TrackerState {
  const fresh = initialState();
  if (!raw) return fresh;
  try {
    const parsed = JSON.parse(raw);
    if (parsed.version !== 1 || !parsed.phases) return fresh;
    for (const p of phases) {
      const item = parsed.phases[p.id];
      if (!item || !validPeriod(item.start, item.end)) continue;
      const state: PhaseState = { start: item.start, end: item.end, status: ['planned','active','review','blocked','signed'].includes(item.status) ? item.status : 'planned', completed: Array.isArray(item.completed) ? item.completed.filter((n: unknown) => Number.isInteger(n) && Number(n) >= 0 && Number(n) < p.deliverables.length) : [], approvals: Array.isArray(item.approvals) ? item.approvals.filter((a: string) => p.approvers.includes(a)) : [], note: typeof item.note === 'string' ? item.note.slice(0, 5000) : '' };
      if (state.status === 'signed' && !canSignOff(p, state)) state.status = 'review';
      fresh[p.id] = state;
    }
  } catch { return fresh; }
  return fresh;
}
export const STORAGE_KEY = 'rs-diving-isms-demo-v1';
export const workshops = [
  { phase: 1, period: 'Monat 1', name: 'Kick-off und Workshop Kontext / Geltungsbereich mit der Geschäftsführung', location: 'Video' },
  { phase: 2, period: 'Monat 1–2', name: 'Zwei halbtägige Risiko-Workshops · Start: 31 Risiken aus dem Erst-Assessment', location: 'Video' },
  { phase: 2, period: 'Monat 2', name: 'SoA-Freigabe und Freigabe der Restrisiken', location: 'Geschäftsführung' },
  { phase: 4, period: 'Monat 3', name: 'Technik-Workshops · Protokollierung, Netzwerk, Datensicherung, Kryptografie', location: 'Video · IT-Betrieb' },
  { phase: 3, period: 'Monat 3–4', name: 'Geführte Video-Begehung · physische Sicherheit', location: 'Video' },
  { phase: 5, period: 'Monat 5', name: 'Re-Assessment aller 36 Anforderungen · Ausgangswert 27 %', location: 'Video' },
  { phase: 5, period: 'Monat 5–6', name: 'Schulung aller Mitarbeiter · live mit Aufzeichnung', location: 'Video' },
  { phase: 5, period: 'Monat 6', name: 'Internes Audit über Kreuz', location: 'Video' },
  { phase: 5, period: 'Monat 6', name: 'Managementbewertung', location: 'Geschäftsführung' },
  { phase: 6, period: 'Monat 7', name: 'Stufe-1-Audit · Dokumentation', location: 'Zertifizierungsstelle' },
  { phase: 6, period: 'Monat 8', name: 'Stufe-2-Audit · Umsetzung', location: 'Zertifizierungsstelle' },
  { phase: 6, period: 'Monat 8', name: 'Übergabe in den Dauerbetrieb mit dem ISMS-Navigator', location: 'ISMS-Verantwortlicher' },
];
export const governance = [
  { rhythm: 'Wöchentlich', item: 'Jour fixe · alle Workshops stehen ab dem Kick-off fest' },
  { rhythm: 'Je Phase', item: 'Prüfung und Abnahme innerhalb von 5 Arbeitstagen · eine Review-Runde je Dokument' },
  { rhythm: 'Technik', item: 'Änderungen nur im vereinbarten Wartungsfenster' },
  { rhythm: 'Ab Phase 3', item: 'Zertifizierungsstelle auswählen; ihre Termine bestimmen Phase 6' },
];
