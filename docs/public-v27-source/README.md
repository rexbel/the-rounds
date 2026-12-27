# Reusable conditional startup pattern

This asset-free example adapts the deadline and late-disposal primitive from the V27 public release. `bounded-startup.mjs` is a generic example, not a complete loader or the hosted source. Supply application-specific same-origin loading, scene validation, disposal, and total timeout policy. Production additionally uses a bounded decoded stream and preserves separate mobile and animated/static arrival rules.

Run `node test-bounded-startup.mjs` (no dependencies) to check six healthy, invalid, unavailable, expired and cancellation paths. The test includes a deliberately nonabortable simulated decode; its late result is disposed instead of returned. See [measured release and limitations](../public-v27-startup-loading.md).
