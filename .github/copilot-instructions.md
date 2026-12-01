# Copilot Instructions — inkbird-app

## Documentation conventions

- **[PLAN.md](../PLAN.md)** (repo root) is the single place that tracks **project progress and status** — phase checklists, live findings, open risks, and "what we did this session" notes. Keep it updated as work happens.
- **[docs/](../docs)** files are **reference material only** — stable technical knowledge (protocol details, research findings, official manuals, how-tos) that doesn't change as the project progresses. Do not use files under `docs/` to track live status, in-progress narration, or session-by-session progress logs; that belongs in `PLAN.md` (and the project status checklist in `README.md`). When documenting a procedure in `docs/` or in a skill under `.github/skills/`, describe only the approach that is confirmed to work — don't leave in speculative alternatives that were tried and failed, or options that were considered but never validated.
- Never commit secrets (Tuya `local_key`, Access ID/Secret, `devices.json`, etc.) to any file in this repository — see `.gitignore` and [.github/skills/tuya-device-credentials/SKILL.md](../.github/skills/tuya-device-credentials/SKILL.md) for how these are handled locally instead.
