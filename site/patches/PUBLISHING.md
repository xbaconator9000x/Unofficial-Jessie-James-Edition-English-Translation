# Publishing a release

The two independent QoL release manifests are `official-releases.json` and `spanish-releases.json`. Never mix their update routes.

## Current release

| Edition | Required base CRC32 | Version | Output CRC32 |
| --- | --- | --- | --- |
| Official English QoL | 9ED6BE84 | 1.04 | 872A3AAE |
| Spanish QoL | 805E24CA | 1.04 | 2EB1C266 |

The manifests identify the authoritative full and incremental BPS files and their hashes. Older supported builds can be updated automatically on either launcher. Historical Spanish patches are assembled from checked BPS streams during Pages deployment.

## Update procedure

- Generate a full BPS against the exact original ROM for each edition being updated, or assemble an equivalent full BPS with the verified source-independent composer.
- Verify the patched ROM byte-for-byte against the intended output.
- Update the appropriate manifest with the target ROM fingerprint, patch filename, size, CRC32 and SHA-256.
- For a new numbered release, update the version and changelog. For a same-version correction, retain the version and original release date.
- Maintain independently verified incremental BPS update paths for supported earlier releases. Record the exact source and target ROM fingerprints and the patch integrity values in the relevant manifest. Unsupported builds require the full patch applied to the original ROM.
- Update the README checksums and run `node tests/bps.test.mjs` and `node tests/edition-routes.test.mjs`.

GitHub Pages validates the release manifests, BPS files and gallery assets before deployment. Only patches are distributed, not complete ROMs or save files. Save compatibility and gameplay behaviour require separate in-game testing; the patcher does not modify save files.
