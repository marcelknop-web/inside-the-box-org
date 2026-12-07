# Architecture rules
- Sea-Shield uses query-linked workspace views and phase submenus inside a viewport-height scoped shell, with versioned browser-only state and a non-commercial proposal baseline; sign-off requires every deliverable and authority, preserving traceability without Cloud transfer.
- Sea-Shield mounts its workspace only after the shared server-verified PasswordGate authorizes the sea-shield scope; project data stays browser-only while access validation uses Cloud.
- RS Diving ISMS tracker (/rs-diving) is a separate copy of the Sea-Shield tracker with its own data, storage key and gate scope, so neither project can change the other.
- The document connection policy must allow the configured Cloud origin explicitly; a regression test checks this so backend-origin changes cannot silently block access verification.
- The native app showcase is isolated in NavigatorApps with imported asset pointers and shared translation keys, so catalogue presentation does not change workflow behavior.
- Training dates use shared Berlin calendar-day expiry and per-session end dates, so future sessions never keep expired ones highlighted.
- Blind Spot sizes the desktop live exercise with a viewport-height flex shell and zero-minimum grid tracks, keeping chat input visible while history scrolls only inside panels.
- Moon Crash uses private Cloud tables behind an edge function; hashed capability tokens authorize trainer and participant actions server-side without account signup.
- Moon Crash shares validation between browser and edge function; reference ranks and scoring stay server-side until trainer release so the solution is not shipped in browser code.
- Moon Crash keeps ranking entry and result charts in focused components; per-person capabilities survive role switching, while trainer group-save/reveal uses a session-row-locked private RPC to freeze all rankings consistently.
- Moon Crash presents a shared mission briefing before equipment selection; participant and group decisions use the same ordered-item input while NASA reference data remains server-side.
- AssistantZero scores cyber insurance prospects deterministically in src/data/cyberInsurance.ts against generic market segments; no AI and no premium figures, so results stay traceable.
- AssistantZero keeps intake only in component memory and removes the legacy persisted intake on entry; this prevents recovery of confidential inputs after reload.
- AssistantZero's presentation lives at /assistantzero-info and links to the unchanged assessment at /assistantzero, keeping marketing and intake separate.
- SOC Life variants (IT, OT, RZF) share one engine via variantContext; each variant swaps only incidents, text root, storage namespace and room decor, so fixes reach all variants.

- /risk-life serves a risk-management quiz reusing the NIS-2 millionaire quiz via a variant prop; questions are generated from riskLife.ts rules, not AI, so answers stay traceable.
- Risk quiz studio imagery, show tokens and presentation are scoped to its wrapper and variant branches; other quiz routes and shared scoring/audio behavior stay unchanged.
- Risk quiz audio uses an isolated Web Audio palette with a shared limited output, persistent mute/volume and lifecycle cleanup; existing NIS-2 sound remains unchanged.- AI edge functions route client text through supabase/functions/_shared/promptSafety.ts: role check, client data fenced as untrusted user content (never system/assistant turns), only plain model text returned; blocks prompt injection.
