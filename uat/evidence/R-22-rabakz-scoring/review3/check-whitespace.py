from pathlib import Path

root = Path(__file__).resolve().parents[4]
paths = ['apps/web/src/game-setup.ts', 'apps/web/src/host-game-screen.tsx', 'apps/web/src/host-route.tsx', 'apps/web/src/session-adapter.test.ts', 'apps/web/src/session-adapter.ts', 'games/rabakz/host/Screen.tsx', 'games/rabakz/host/screen.css', 'games/rabakz/src/rules/views.test.ts', 'packages/controller-kit/src/layout-renderer.test.ts', 'packages/controller-kit/src/layout-renderer.ts', 'packages/platform/src/game/private-placement.test.ts', 'packages/platform/src/game/private-placement.ts', 'packages/platform/src/session/compare.test.ts', 'packages/platform/src/session/compare.ts', 'packages/platform/src/session/index.ts', 'packages/platform/src/session/timer.test.ts']
paths = set(paths)
paths.update(['packages/controller-kit/src/layout.css', 'docs/slices/R-22-rabakz-scoring.md'])
paths.update(str(p.relative_to(root)) for folder in ['review2', 'review3']
             for p in (root / 'uat/evidence/R-22-rabakz-scoring' / folder).glob('*.txt'))
errors = []
for name in sorted(paths):
    value = (root / name).read_text()
    for number, line in enumerate(value.splitlines(), 1):
        if line.rstrip() != line:
            errors.append(f'{name}:{number}: trailing whitespace')
        if line.startswith(('<<<<<<< ', '=======', '>>>>>>> ')):
            errors.append(f'{name}:{number}: conflict marker')
    if value and (not value.endswith('\n') or value.endswith('\n\n')):
        errors.append(f'{name}: extra blank line or missing newline at EOF')
if errors:
    raise SystemExit('\n'.join(errors))
print(f'PASS: {len(paths)} changed/reported files checked without git; no trailing whitespace, conflict markers or EOF blank lines.')
