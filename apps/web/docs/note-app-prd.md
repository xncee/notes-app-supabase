# Note-Taking App — Product Requirements Document (V1)
*Working title — rename freely. Solo portfolio project, ~10 hrs/week, V1 target: 4 weeks (~40 hours).*

## 1. Overview
An AI-native, multi-workspace note-taking app: pages and folders in a sidebar, a Lexical-based rich text editor, and a user-configurable library of AI text-transform prompts (e.g. "make it shorter," "make it formal") that can be applied to any selected text. Supports real multi-user workspaces with email invites, and public link sharing for individual pages.

**What this project is meant to prove:** real, working multi-tenant auth (email/password + Google sign-in, invites, workspaces) and a server-side third-party API integration (the AI prompt system) — full-stack engineering depth, not just a styled UI.

**What makes the product itself interesting:** the AI prompt system. Most portfolio note apps are UI exercises on top of Notion's feature set; this one has an actual product idea behind it — a personal library of reusable AI editing commands.

## 2. Non-Goals (V1)
- Native mobile app (responsive web only)
- Per-page/per-folder granular permissions (public/private only)
- Enterprise features: SSO/SAML, audit logs, billing
- Offline support
- Simultaneous real-time co-editing (one editor at a time is fine)
- Excalidraw and Google Calendar integration (see Backlog)

## 3. Scope: V1 (build now)

### 3.1 Auth & Accounts
- Email/password sign-up and login
- "Continue with Google" sign-up and login (**auth only** — this is Google Sign-In, not the Calendar integration, which is a separate, deferred feature)
- Session management, logout, password reset (email/password accounts)

### 3.2 Workspaces
- Create a workspace; switch between workspaces from the sidebar
- Invite members by email: owner enters an email → invite record created → email sent → recipient accepts (signing up first if needed) → joins the workspace
- Roles: **Owner** (full control) and **Member** (create/edit content). An Admin tier is backlog, not V1.
- Workspace Settings: rename workspace, member list, pending invites, remove member (owner), leave workspace (member), delete workspace (owner)

### 3.3 Profile Settings
- Edit display name
- Avatar: auto-generated initials avatar (real image upload is deferred — it can reuse the storage work from the Attachments backlog item instead of being built twice)
- View connected login method
- Change password (email/password accounts only)

### 3.4 Pages & Folders
- Sidebar: workspace switcher → nested folders → pages
- Create / rename / delete / move folders and pages
- Simple title filter in the sidebar

### 3.5 Editor
- Rich text editing on Lexical (headings, lists, bold/italic, etc.)
- @mention workspace members via autocomplete (renders as a rich mention)
- Autosave

### 3.6 AI Prompt System
- Settings → AI Prompts: a library of prompts (title + instruction), create/edit/delete
- Seeded defaults on account creation (e.g. "Make it shorter," "Make it more formal," "Fix grammar," "Make it more casual")
- In-editor: select text → open the prompt list → pick one → selection is transformed in place (relies on editor undo for revert — no separate preview/diff UI in V1)
- Backend: one endpoint, (selected text + prompt instruction) → server-side LLM API call → transformed text back

### 3.7 Public Sharing
- Per-page Public/Private toggle, defaults to Private
- Public → generates a shareable link
- Public route: read-only, no login required
- Status badge on the page (Public/Private), click-through to a share modal with copy-link
- Switching back to Private immediately invalidates the link

### 3.8 Responsive Layout
- Desktop: sidebar + editor
- Mobile: bottom tab navigation, same components at adapted breakpoints — not a separately designed mobile app

## 4. Backlog (prioritized, after V1)
1. **Excalidraw embed** — lowest effort of the deferred items; drop in `@excalidraw/excalidraw`, save/load the drawing JSON on a page.
2. **Voice-to-text** — cheap, mostly client-side (browser SpeechRecognition API) for dictating into the editor.
3. **Attachments** — image/PDF uploads via real object storage; also unlocks real avatar image upload.
4. **Google Calendar integration** — full OAuth (consent screen, token refresh, event fetch/render). Highest effort and most schedule risk on the whole list — last by cost, not by interest.
5. **Expanded roles/permissions** — an Admin tier and finer-grained access control beyond Owner/Member.

## 5. Key User Flows (V1)
1. Sign up (email/password or Google) → create a workspace, or accept a pending invite if one exists for that email.
2. Owner invites a teammate by email from Workspace Settings → teammate gets an email → accepts → shows up in the member list.
3. Create a folder, create a page in it, write a note in the editor.
4. Select a sentence → open the AI prompt list → apply "Make it more formal" → text updates in place.
5. Create a custom prompt ("Turn into bullet points") in Settings → it appears alongside the defaults in the same in-editor list.
6. Toggle a page to Public → copy the link → open it in a private window and confirm it renders read-only, logged out.
7. @mention a teammate in a page.

## 6. Success Criteria
- Deployed, publicly reachable URL
- A second real account can be invited to a workspace and actually join it (not simulated data)
- The editor + AI prompt loop works end-to-end with at least the seeded defaults
- At least one page can be shared publicly and viewed while logged out
- README covering setup, architecture, and V1-vs-backlog scope
- A short demo video/GIF for the portfolio listing

## 7. Suggested Technical Notes (adjust to your own stack preference)
- One full-stack framework (e.g. Next.js) to keep auth/session/API logic in a single codebase
- Managed auth (e.g. Supabase Auth or Auth.js) rather than hand-rolled password hashing/session logic — this is what makes the 4-week budget realistic
- Managed transactional email (e.g. Resend) for invites
- Managed Postgres (e.g. Supabase or Neon)
- Server-side call to an LLM API (Anthropic/OpenAI) for the AI prompt endpoint — API key stays server-only
- shadcn/ui components implemented against the Claude Design mockups already produced, rather than new visual design work

## 8. Risks
- **Invite email deliverability** — send a real test invite through your provider in week 1, not week 3, so DNS/domain setup issues surface early.
- **Lexical's learning curve** — it's more involved to wire up than a typical rich-text library; budget real time for it, not "an afternoon."
- **Backlog creep** — Excalidraw and Google Calendar are explicitly out of V1. Resist pulling them forward mid-build.

## 9. Build Sequence (4 weeks, approximate)
These boundaries will blend into each other — what matters is the order: prove the core note + AI-prompt loop first, then layer in the multi-tenant/invite work, so if time runs short, it's the least essential thing that slips, not the hero feature or your auth requirements.

| Week | Focus |
|---|---|
| 1 | Setup, basic auth (email/password + Google sign-in), minimal data model, sidebar + Lexical editor wired end-to-end |
| 2 | AI Prompt System: library CRUD, seeded defaults, in-editor apply flow |
| 3 | Workspace invites (email + accept flow), Workspace Settings, Profile Settings |
| 4 | Public sharing + access control, polish, README, demo recording |

## 10. Long-Term: Chat With Your Notes (RAG)
*Not scoped for V1 or the near-term backlog (Section 4) — documented here as a deliberate future direction, likely its own build phase rather than a single backlog item.*

**Concept**: extend the AI Prompt System's "AI edits one note" pattern to "AI understands your whole workspace" — a chat interface where the user asks natural-language questions and gets answers grounded in their own notes, with links back to source pages.

**Why it's worth it**: a coherent extension of the app's existing AI-native positioning, and a strong, currently relevant skill to demonstrate (embeddings, vector search, retrieval, streaming LLM orchestration) for a full-stack-depth portfolio piece — likely a stronger signal than most of the near-term backlog.

**Architecture** — two pipelines sharing a store:

```mermaid
flowchart TD
    subgraph IDX["Indexing — runs on note save"]
        A["Note created or edited"] --> B["Split into chunks"]
        B --> C["Generate embeddings"]
        C --> D[("Vector store (pgvector)")]
    end
    subgraph QRY["Chat query — runs per question"]
        E["User asks a question"] --> F["Embed the question"]
        F --> G["Similarity search"]
        D --> G
        G --> H["Top-k relevant chunks"]
        H --> I["LLM call: question + chunks"]
        I --> J["Answer with links to source notes"]
    end
```

**Scoping decisions to carry forward:**
- Storage: use the `pgvector` extension on the existing Postgres (Supabase/Neon) — no new vector-DB service needed
- Scope retrieval to a single workspace at a time
- Keep the index in sync: re-embed on note edit, remove chunks on note delete
- At this app's realistic scale (dozens of notes per workspace), a simpler "stuff everything into context" approach would technically also work — building the real retrieval pipeline anyway is justified by wanting to demonstrate the pattern, not by strict necessity
- Add basic rate limiting before shipping this — it becomes a second live surface (alongside the AI Prompt System) calling paid LLM/embedding APIs on a publicly deployed app

**Sequencing**: best built once V1 has real content in it — a RAG demo over a handful of empty notes doesn't land. Treat as its own milestone after V1 and the near-term backlog, not the very next thing after V1 ships.

**Rough shape of the work** (larger than any single near-term backlog item): chunking + embedding pipeline, retrieval logic, a streaming chat UI, citations back to source notes, and retrieval-quality tuning — often the long tail of RAG work.
