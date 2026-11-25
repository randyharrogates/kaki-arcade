/** PLAT-034: the cook picker keeps the joining address visible (D-489). */
export function showsJoinAddress(view: unknown) { return (view as { phase?: string } | null)?.phase === 'pick'; }
