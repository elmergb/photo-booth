process.env.PITIK_NO_SCREENSHOTS='1';
process.env.PITIK_EVIDENCE_PREFIX='phase5-capture-regression';
await import('./phase2-e2e.mjs');
