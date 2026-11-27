# X-50 · Wok Kaki production round profile

PERF-001

The native Chrome frame runs on both games recorded a 17.4 ms 95th percentile. The Wok Kaki diagnostic reuses the busiest production match with eight paired controllers, collecting V8 trace events and renderer CPU counters through the full round. Host timing marks identify the main renderer thread used for garbage collection inspection. The compressed Chrome trace retains other threads, event phases and nested scopes for detailed attribution. The formal 16.7 ms assessment uses the separate uninstrumented run.

## Requests

Run the diagnostic after integration and inspect the renderer counters and main-thread pauses alongside the idle-display control.
