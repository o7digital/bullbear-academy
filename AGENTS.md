# Delivery

- Use Node.js 22. Run the relevant build and tests before delivery.
- Commit only task files and push the current branch. Do not switch to or push a protected branch without an explicit request.
- Deploy with the configured hosting CLI and verify the deployed URL and changed routes. Open previews and websites in Firefox.
- Keep website validation and CMS publication on `dev`. Follow `cms/README.md` and `INSTRUCTIONS-CODEX.md`; do not move the official domain or change its DNS for validation work.

# Verified commits required by Vercel

Vercel blocks Git deployments whose HEAD commit has an unverified signature, before running the build. A successful CLI deployment does not repair automatic Git deployments.

- Create commits with a signing key already verified by GitHub. Never push an unsigned local commit as the final revision.
- If no verified local signer is configured, use GitHub's GraphQL `createCommitOnBranch` mutation with the authenticated repository owner, the current `expectedHeadOid`, and the exact task file additions/deletions. GitHub signs these commits. Do not override author or committer identities.
- Confirm the resulting commit reports `commit.verification.verified: true` through the GitHub API, then synchronize the local branch with `git pull --ff-only`.
- Confirm the automatic Vercel Git deployment for that exact commit reaches `READY`. Preserve signature enforcement and branch protections.
