# RZ-023 current-bank screening review

Codex reviewed the bank on 2026-11-27 against the public, all-ages requirement at main revision `1e17695867f9097c9b5140a63a68ac003dd00877`. **All 2,734 current questions have screening coverage. No prompt, option or picture in the additional review required removal.** This review assesses audience suitability. R-14 separately records Randy’s factual spot-check of 30 Singapore questions and his decision on the OTDB sample. [Game requirement](../../../docs/games/rabakz.md#L42) · [R-14 decision](../../../docs/DECISIONS.md#L2024)

## Crosswalk to the retained reviews

| Source and current IDs | ID coverage | Exact content and review finding |
|---|---:|---|
| R-11, `otdb-*` | 2,342 of 2,342 | Every complete current JSON question record equals its record at R-11 commit `2e6a34463`. The round-one reading sheets cover 2,253 current IDs, of which 2,198 match the displayed prompt, ordered options and keyed answer exactly. The round-two sheet covers the other 89, of which 80 match those fields exactly. I read the current prompts and all options for the remaining 55 + 9. The edits include corrected names, dates, wording and distractors. The CPR question names cardiac arrest without graphic detail, and the Achilles question asks which body part was vulnerable. All 64 are suitable. [Round-one sheets](readthrough/) · [Round-two sheet](review-round-2-readthrough.md) · [Import screening and editorial changes](../../../docs/slices/R-11-otdb-import.md#L399) |
| R-12, `sg-*` | 305 of 305 | All 305 complete records equal those at `8f0b12e99`. All 305 prompts, ordered options and keyed answers also match the six-category reading sheet exactly, after removing its Markdown answer markers. The author explicitly applied RZ-023 by hand. [Reading sheet](../R-12-singapore-pack/questions.md) · [Hand-screening record](../../../docs/slices/R-12-singapore-pack.md#L19) |
| R-10, legacy starters | 13 of 13 | All 13 complete current records equal their R-10 records at `87d01e249`. I read every current prompt and option. The three food questions cover kopi, turmeric and saffron. Geography covers Bukit Timah, time zones and a reservoir. History covers independence, Raffles, the MRT and the Lighthouse of Alexandria. Science covers Mars, gold and iron. All 13 are suitable. IDs are `food-0001/0003/0004`, `geo-0003/0004/0005`, `his-0001/0003/0004/0005` and `sci-0001/0003/0005`. [Survivor count](../../../docs/slices/R-11-otdb-import.md#L341) · [R-10 handoff](../../../docs/slices/R-10-question-schema.md#L318) |
| R-13, `pic-0001` through `pic-0076`, excluding 0029 and 0067 | 74 of 74 | All 74 prompts, ordered options, keyed answers, alt descriptions, credit strings and image filenames match the final selection at `047067026`. All 74 image files are byte-identical. Only 39 complete question records match, so the exact-content finding applies to the listed fields. I read all current prompts, options, alts and credits, and viewed all 74 current images. They show landmarks, food, wildlife, everyday places, space objects and musical instruments. The otter holds food in the water and the bagpipers perform in a public street. Both are suitable, as are the remaining images. [Selection and rejection record](../../../docs/slices/R-13-picture-questions.md#L6) · [Final photo selection](../../../docs/slices/R-13-picture-questions.md#L57) · [Selected photo files](../../../content/rabakz/pictures/) · [Retained in-game picture evidence](../R-13-picture-questions/rerun1-1124/REPORT.md) |

The four ID sets are disjoint and their union is the complete bank. The existing visual selection report covers all 74 photos. The in-game picture evidence shows a sample. **Unassessed current questions or photographs: 0.**

## Snapshot and reproduction

The ID-set digest is `1a58c5be165c4cc283bbeb2f28855f79e951e6863faf184627ffc351f24f81f6` (sorted IDs joined by LF, no final LF). For exact **file contents**, the SHA-256 of the 16 question files and 74 photo files together is **`fecd84a3de8e458f7d587dc615c5062eb2a4cd85a586816fdee5303c2e978979`**. This command reproduces the digest from the repository root. [Tracked ID manifest](../../../content/rabakz/facts/base-manifest.json)

```sh
printf '%s\n' content/rabakz/src/questions/*.json content/rabakz/pictures/* |
  LC_ALL=C sort | xargs shasum -a 256 | shasum -a 256
```

The same procedure for the question files alone gives `3792dd11a23d64de0e16a69b571971fac0f38d565d14142820252da7e1c0c259`. For the photo files alone it gives `4e6bcf78779781e97126bb7fe736375ac6594a901e684fab2c2f3f335d214536`. The local generated index SHA-256 is `399107398fb24dcec4367e832277b83df0923d7b40f437a1579c987c80107533`. All 16 chunk digests agreed with that index. Every generated prompt, ordered option list and answer selected by its `correct` index matched the source. All 74 generated photo files, alts, credits and filenames matched the source.
