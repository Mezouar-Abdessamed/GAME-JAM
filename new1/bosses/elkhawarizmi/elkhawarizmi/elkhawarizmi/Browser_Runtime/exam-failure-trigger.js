/** Converts a finalized exam result into the cursed-school boss encounter event. */
export function resolveExamResult(result) {
  if (!result || typeof result !== 'object') throw new TypeError('An exam result object is required.');
  const failed = result.status === 'failed' || (typeof result.score === 'number' && typeof result.passMark === 'number' && result.score < result.passMark);
  if (!failed) return { spawnBoss: false, event: 'exam_result_passed', boss: null, sequence: [] };
  return {
    spawnBoss: true,
    event: 'tahraoui_encounter_requested',
    boss: 'tahraoui',
    encounter: 'tahraoui_disciplinary_council',
    sequence: ['exam_paper_stamps_fail', 'classroom_lights_flicker', 'disciplinary_bell_rings', 'sealed_council_doors_open', 'tahraoui_enters'],
    context: { score: result.score ?? null, passMark: result.passMark ?? null, subject: result.subject ?? null }
  };
}

export function dispatchExamResult(result, eventTarget = globalThis) {
  const decision = resolveExamResult(result);
  if (decision.spawnBoss && typeof eventTarget.dispatchEvent === 'function' && typeof CustomEvent !== 'undefined') {
    eventTarget.dispatchEvent(new CustomEvent(decision.event, { detail: decision }));
  }
  return decision;
}
