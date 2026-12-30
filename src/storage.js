// Persisted identifiers are shared with existing installs and older tabs.
// In particular, changing the handoff key could unlock a restaurant tablet.
const previousNamespace='platepulse.'
export const lockKey=previousNamespace+'table.handoff'
export const languageKey=previousNamespace+'lang'
export const backupKey=demo=>previousNamespace+'backup.'+(demo?'sample':'mine')
