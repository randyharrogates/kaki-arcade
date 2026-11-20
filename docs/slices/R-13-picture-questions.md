# R-13 — Picture questions, round 1

Requirements: RZ-002, RZ-024, RZ-025; attribution RZ-021. Decisions: D-042, D-315.

## Plan and scope

Prepare 75 photograph candidates and a dependency-free Commons fetch tool. This round writes
no images, question-bank entries or credits. Existing category IDs are retained: Singapore
places 10, food 10, nature 5, life 5; geography 20; science and nature 15; music 10.
All candidates use neutral numbered file stems and descriptive alt hints without the answer.
The two Commons searches per candidate are suggestions, not verified search results.

Run from the repository root on a networked machine:

```sh
node --import ./content/rabakz/scripts/register.ts content/rabakz/scripts/fetch-pictures.ts --out /tmp/r13-photo-review
node --import ./content/rabakz/scripts/register.ts content/rabakz/scripts/fetch-pictures.ts --out /tmp/r13-photo-subset --only pic-0001,pic-0002
node --import ./content/rabakz/scripts/register.ts content/rabakz/scripts/fetch-pictures.ts --dry-run
```

Use a fresh staging folder for reruns: image files are created exclusively and never overwritten.
The report is checkpointed after each spec. All requests are serial, spaced by one second,
use the requested User-Agent and have a 30-second timeout. Each search returns up to ten
candidates, preferred landscape/640-wide first; unsupported formats and licences are rejected.
Oversized 640 thumbnails get a 480 retry, then the next candidate/search is tried. A final
`too big` status means at least one otherwise eligible candidate exceeded the byte limit.
Per-spec errors are recorded and processing continues. No generated image fallback is attempted.

## Part 2 hand-off

The integrator must inspect every saved image and its Commons description page: confirm it is
a photograph of the intended subject, recognisable at TV size, all-ages, has no distracting
faces or answer text, and distinguishes the correct option from all three distractors.
Search ranking does not establish identity. Reject weak or ambiguous candidates and return
at least 60 approved images, the report, and review notes. Use `--only` to retry selected specs
into another fresh folder. Review all `answer leak` flags; source URLs commonly name the
subject and are withheld from public question views. A credit leak needs another image or a
licence-compliant credit agreed during review, never removal of required attribution.

The report preserves raw Artist and extmetadata for checking shortened credits, attribution
requirements, licence links, restrictions and modification notices. The 80-character credit
is a proposed display string, not proof of complete legal attribution. Verify it against the
source page, including any truncation. Alt hints also need adjustment to the actual photo.

Round 2 will copy only approved images into `pictures/`, using the report's MIME-selected
extension, and append `type: picture` questions to their existing category files with original
source notes, difficulty, region and complete picture metadata. Singapore categories use
`region: singapore`; others use `general`. Add per-image CREDITS.md entries with author,
source page, exact licence/link and any thumbnail/adaptation notice. Validate image signatures,
bytes, plain text, attribution and answer leaks through the existing bank validator; confirm
at least 60 pictures and the build/transfer budgets. Claude handles shared trackers and any
DECISIONS entry. Generated images require an unsuccessful-photo rationale and human accuracy
check recorded by the integrator under D-042 before use.

## Close-out

Round 1 implementation complete; validation results are recorded below. Network fetching and
visual review are intentionally deferred to the integrator; no images were downloaded or added.
No dependencies, trackers, contracts or lockfile were changed. No commit was made, per brief.

## Requests

Integrator: run the fetch script with network access, inspect every selected photo and licence,
and return approved assets plus report/review notes for round 2. Do not count unreviewed
candidates toward the 60-picture launch requirement.

## Validation

All checks ran sequentially with `VITEST_MAX_WORKERS=2` and a 600-second process timeout.

- `pnpm exec vitest run content/rabakz`: 10 files, 277 tests passed.
- `pnpm exec tsc -b tsconfig.build.json`: passed.
- ESLint on both new TypeScript files: passed. JSON and Markdown have no applicable ESLint
  configuration; the candidate structure/content constraints are covered by the unit test.
- Full `--dry-run`: passed, printed both searches for all 75 candidates; no network or output
  writes. A mocked-fetch unit test additionally verifies the dry-run does not call fetch.

Live Commons responses, downloads, licences and actual photographic content remain unverified
until the networked integration/review round.
