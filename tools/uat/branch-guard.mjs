import path from 'node:path';

export const refusal = 'UAT on an issue worktree is off for the rest of v1 (D-475: one UAT batch on main). Pass --branch-ok "<reason>" for a logged exception.';

/** @param {string} root @param {string[]} args */
export function branchGuard(root, args) {
  const parts = path.resolve(root).split(path.sep);
  const worktree = parts.includes('kaki-arcade-wt');
  const index = args.indexOf('--branch-ok');
  const reason = index < 0 ? undefined : args[index + 1];
  if (worktree && (!reason?.trim() || reason.startsWith('--'))) {
    return { allowed: false, args, reason: undefined };
  }
  const stripped = index >= 0 && reason?.trim() && !reason.startsWith('--')
    ? args.filter((_, position) => position !== index && position !== index + 1) : args;
  return { allowed: true, args: stripped, reason: worktree ? reason : undefined };
}
