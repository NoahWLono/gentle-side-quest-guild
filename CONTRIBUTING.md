# Contributing

Small, reviewable improvements are welcome.

## Before opening a pull request

1. Keep the application dependency-free unless a concrete requirement cannot be met otherwise.
2. Do not add analytics, accounts, remote assets, persistence, streaks, timers, or shame mechanics.
3. Keep visitor text out of instructions, URLs, storage, logs, and exports.
4. Add catalog entries only when they are ordinary, low-risk, reversible, capacity-bounded, and accessible.
5. Run the full verification sequence:

```sh
node scripts/build-archive.mjs --check
node --test
node scripts/validate-static.mjs
```

Changes to transcript submissions or archive generation must be regenerated with `node scripts/build-archive.mjs`, reviewed for publication safety, and committed together with every derived file.
