# Public V34 scoped source references

Selected public implementation and regression references, not a complete runnable copy of the hosted game. The remote décor selector and focused tests are included, and the first-playable test executes the actual public orchestration functions with controlled dependencies. Companion source, tests and authored models required to run the hosted version are intentionally not redistributed. The origin test uses a generic unapproved hostname in place of one nonpublic negative-control hostname. Runtime module is exact. Main changes are the cinematic-active gate in `waitMobileBackground` and abort-before-floor-lease in `selectCinemaScene`, documented in the [release note](../public-v34-decor-priority.md). No original-art runtime or donor binaries changed.

See previous [Wave 2 source](../public-v33-source/) for the unchanged transport and fallback.
