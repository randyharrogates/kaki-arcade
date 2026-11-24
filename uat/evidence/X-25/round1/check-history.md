# X-25 round 1 check record

Final check logs append `exit_code=N`.

| Command / action | Exit | Note |
|---|---|---|
| Assigned-port `pnpm dev` | 1 | Vite bind EPERM on 127.0.0.1:6950; fallback used; `dev-final.log`. |
| Initial compositor run | 1 | The proposed 207 px inner box did not hold unbroken Extinguisher at 34 in bundled bold. Box enlarged to 244 inner px / 254 outer px for A. This is reflected as a dense-row collision risk, not hidden by squeezing. |
| Compositor after wider A box | 0 | First complete board. |
| Compositor after C 144-wide box and fractional-size update | 0 | Long-word splits tested at 134 usable px; same 78 px tutorial failures recorded. |
| Compositor formatting edit | 1 | Indentation error in evidence script; corrected before final run. |
| Final compositor after vertical bounds and rail-reservation checks | 0 | 22 options, 13 level fits; final log retained. |
| `pnpm exec tsc -b tsconfig.build.json` | 0 | `tsc-build-final.log`. |
| `pnpm exec tsc -b` | 0 | `tsc-all-final.log`. |
| `pnpm exec eslint --no-warn-ignored --max-warnings 0 docs/slices/X-25.md uat/evidence/X-25/board/build_board.py` | 0 | Both file types/paths excluded by repository ESLint configuration; no applicable JS/TS changed. |
| `pnpm lint:design` | 0 | 811 product files scanned. |
| PNG dimensions inspection | 0 | Overview 1440 × 890; 22 each at 1920 × 1080 / 1280 × 720. |

No DOM tests, UAT, full suite, performance harness or git commands. Extra read-only environment probes included an unavailable local HTTP connection and a sandbox-denied `ps`; neither was used as a validation result.
