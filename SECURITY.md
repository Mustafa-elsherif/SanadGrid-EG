# Security

Report vulnerabilities using [private reporting](https://github.com/Mustafa-elsherif/SanadGrid-EG/security/advisories/new). Include the revision, browser and a minimal reproduction. Omit credentials and personal data.

The public application reads static JSON from its own origin. No account, tracking, uploads or API keys. Treat links as untrusted input. The browser bounds-checks filter indexes and inserts dataset text as plain text. Keep exports in a trusted spreadsheet environment.

Review source hashes and upstream permissions before refreshing any input. Run notebooks only from reviewed revisions in isolated environments. The packaged Python datasets are checked for accidental drift, which does not protect against a malicious change to both data and code.
