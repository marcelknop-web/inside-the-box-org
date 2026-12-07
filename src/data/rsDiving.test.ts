import { describe, expect, it } from 'vitest';
import { canSignOff, initialState, phases, readState } from './rsDiving';

describe('RS Diving ISMS tracker baseline', () => {
  it('follows the proposal: 6 phases, 60 person-days, 32 deliverables', () => {
    expect(phases).toHaveLength(6);
    expect(phases.reduce((n, p) => n + p.days, 0)).toBe(60);
    expect(phases.reduce((n, p) => n + p.deliverables.length, 0)).toBe(32);
  });
  it('contains no prices', () => {
    expect(JSON.stringify(phases)).not.toMatch(/€|price/i);
  });
  it('signs off only with all deliverables and all approvers', () => {
    const p = phases[1]; const s = initialState()[p.id];
    expect(canSignOff(p, { ...s, completed: [0,1,2,3,4], approvals: ['Geschäftsführung'] })).toBe(false);
    expect(canSignOff(p, { ...s, completed: [0,1,2,3,4], approvals: p.approvers })).toBe(true);
  });
  it('downgrades a stored sign-off that is incomplete', () => {
    const s = initialState(); s[1] = { ...s[1], status: 'signed' };
    expect(readState(JSON.stringify({ version: 1, phases: s }))[1].status).toBe('review');
  });
});
