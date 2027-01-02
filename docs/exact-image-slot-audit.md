# Exact image slot audit (historical review only)

This draft adds a standalone, read-only command. It does not activate or alter
supplier workflows, legacy maps, generated feeds, store configuration, prices,
stock, galleries or publication. No supplier requests are made.

```sh
npm ci --ignore-scripts
node --test scripts/test-exact-image-slots-audit.js
node scripts/audit-exact-image-slots.js --supplier=basys --xml=output/basys.xml
node scripts/audit-exact-image-slots.js --supplier=monacor --xml=output/monacor.xml
```

The report only describes whether an exact reviewed historical URL, code, EAN,
slot and caption match. The historical SHA-256 values and dimensions are
recorded in the twelve-rule manifest (two BASYS, ten MONACOR slots), but the
command does not fetch or verify current media bytes. All results therefore
remain ineligible for automatic writes. An already-matching replacement URL
is not marked as currently verified. Wrong or duplicate identity, changed
caption, missing/duplicate gallery, wrong URL or insufficient historical
evidence fail closed. There is no write, preview-file or output-path option.

Archived source fixture proof (Git blob SHA / byte length / SHA-256):

- BASYS: `541ad14e09530c2afb71b7ced9b4a647d838867f`, 4,113,488 bytes,
  `8092638e5a8577447e64395c4336bff7157131212c73e462bf211a3e3a440ea4`.
  1,460 products, 2,568 images, two hypothetical exact slot substitutions.
- MONACOR: `844d60ae153d8598c8e1d52b4515ea52c9c3703f`, 7,641,510 bytes,
  `05823eb4393f8dde64c11e93da14331839d0c3d6a31ecb0eb4c22d4643f594e2`.
  2,197 products, 5,008 images, ten hypothetical exact slot substitutions.

Offline hypothetical candidate SHA-256:
BASYS `8dd56df2798abf34e0a484d5f9ade1cab8e9cc1d4190c3da5dddf65621762cb3`,
MONACOR `9cbd764c54e9141d8c9ac713f1cf0d6e14d13991eb5f00782ce35542b1434abb`.
Exact inverse restores both archived XML strings; media counts and all bytes
outside the reviewed URL spans are unchanged. These are hypothetical in-memory
test results only, not updated feed files.

Future merge, scheduling or production integration requires separate owner
approval. A future writing implementation requires fresh independent old/new
media byte and dimensions verification, approved exact SKU/EAN/slot, no
redirects, provenance, immutable before/after record and exact rollback proof.
Do not activate a broad legacy BASYS map or change the legacy MONACOR behavior.
