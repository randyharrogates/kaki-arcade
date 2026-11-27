# X-51 · Observe the host across phone Results transitions

NFR-REL, PERF-030

## Close-out

In the eight-phone run on 27 November, 66,589 samples showed agreement during play. One phone reported Results between host reads. The first host read saw play in progress and the final host read recorded only a private view. The historical sample cannot establish whether the host finished in that interval.

The sampler now reads the host completion flag on both sides of the phone read. A Results sample must identify the correct seat and the host must have completed during that sample. Each of the eight seats must separately provide matching score evidence during play. The evidence JSON references the complete agreement array in a dedicated gzip file alongside the report and records its count and mismatch count. This removes the duplicate copy of 66,590 observations that put the previous report over its size limit.

## Requests

Repeat the all-games test and inspect the Results boundary observations and picker heap series. The original run recorded 23.48% heap growth with Preact debug enabled. The earlier passing soak30q used the existing debug-off option. Keep the same simulation hooks, 30-minute measured interval and 10% limit for the comparison.

Review: clean. Both TypeScript builds, changed-file ESLint and six focused tests passed. An offline gzip round trip preserved all 66,590 historical agreement rows in 31,684 bytes. The new run must still verify the exporter through the normal entry point.
