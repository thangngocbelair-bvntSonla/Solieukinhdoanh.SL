# Vercel deployment facts checked 2026-12-11

- Vercel supports Express applications as a default-exported app and deploys the Express app as a single Vercel Function.
- Static assets should be placed under `public/**`; `express.static()` is ignored by Vercel's Express integration.
- Default Vercel Function request body limit is 4.5 MB. 20 MiB is Public Beta, requires Fluid compute, 4 GB Performance memory on Pro/Enterprise, and `VERCEL_SUPPORT_LARGE_REQUEST_BODY=1`. For larger objects, Vercel recommends direct browser uploads to Vercel Blob.

Sources:
- https://vercel.com/docs/frameworks/backend/express (checked 2026-12-11)
- https://vercel.com/docs/functions/limitations (checked 2026-12-11)
