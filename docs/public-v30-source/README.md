# Public V30 transport source snapshots

These four JavaScript files are exact snapshots of the verified public V30 transport and stream assembly modules. The manifest contains only previously approved public model paths and their byte identities, not the model data. Existing model licences and asset provenance remain applicable. No donor artwork is distributed here.

Run `npm test` using Node 22 or newer. The archive-specific synthetic fixture checks exact decompression/auto-decoding, bad integrity, overflow, unsupported transport, cancellation and late parse disposal using generated GLB-shaped bytes, not a third-party model. The actual hosted asset and native browser verification is documented in [the release note](../public-v30-startup-transport.md). The full site has additional model-aware regression checks that require the hosted artwork; those assets are deliberately excluded.

The relevant modules are `startup-gzip.js`, `startup-gzip-manifest.js`, `startup-alternatives.js`, and `mobile-model-stream.js`. The release kept a fixed absolute deadline, a progress-renewed idle watchdog, original fallback and parent cancellation. The R2 pilot is not included.
