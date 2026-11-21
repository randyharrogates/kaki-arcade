# D-364 saved-settings reader audit (RZ-015, DATA-002)

- `apps/web/src/session-loading.ts`: `prepareMatch` is the funnel for every Start. It receives live leader settings already filled and strictly checked, or restarted-round settings already checked. Keep the fill here under D-367 to protect a future saved reader. No production saved-settings reader exists today: host snapshots keep no selection. The RZ-015 cached-console test uses the adapter module cache and a partial test fixture, not a stored record.
- `apps/web/src/game-registry.ts`: `selectionCheck` fills missing schema fields before validation, but host snapshots currently keep selection null, so no saved selection reaches Start. Its existing fail-closed behaviour for unavailable contextual data is retained. Rabakz's question resolver receives already validated complete settings, so its validation stays strict.
- `apps/web/src/game-setup.ts`: live leader changes and settings views retain strict validation. Setup reconciliation already builds defaults and retains individually valid choices; it is not a persisted-record reader.
- `packages/platform/src/reconnect/host-store.ts`: saved selection validation delegates to the registry callback above; the store has no game schema.
- `packages/platform/src/session/index.ts`: session initialisation already overlays partial options on schema defaults before validation; it is a runtime constructor, not a saved-record reader.
- `apps/web/src/session-storage.ts` and platform host-device storage: saved progress/recent question IDs are game records, not settings. They retain their record schema validation.
- Platform replay/conformance and harness paths do not read and revalidate persisted game settings; no migration added there.

`validateSettings` actually rejects unknown keys (covered by its existing test). The defaults helper drops unknown keys by design (D-367), while strict live validation remains unchanged. Present invalid values, including explicit undefined/null, survive the helper and are rejected by validation. Malformed containers remain invalid.

No git, commits, DOM/browser tests or dependency changes.
