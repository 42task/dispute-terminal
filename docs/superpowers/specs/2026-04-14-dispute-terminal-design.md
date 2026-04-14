# Dispute Terminal MVP Design

**Date:** 2026-04-14

**Status:** Approved in conversation, written for implementation planning

## 1. Product Summary

`Dispute Terminal / 分歧终端机` is a Chinese-language internal web app for startup teams who waste too much time arguing. Instead of tracking what to do, it tracks what people disagree about. A dispute is created with a title, a long-form problem statement, 2-4 candidate directions, a deadline, a creator nickname, and optional image attachments. Team members submit their stance and reasoning. When the deadline arrives, the system automatically calls a real large model to make a final decision and explain why. The team agrees in advance to execute the ruling.

This MVP is intentionally theatrical. It is not framed as generic "AI decision support". The ruling engine is presented as a `裁决人格` system inspired by *The Hitchhiker's Guide to the Galaxy*: most rulings are delivered by `马文`, and a very small number are delivered by `深思`. The tone should be bright, absurd, and dryly cruel in an English black-humor way.

## 2. Goals

1. Ship a minimal but real end-to-end product that can be deployed in Docker.
2. Let a small team create disputes, collect positions, and receive automatic final rulings.
3. Support image-backed disputes for visual arguments such as design reviews, screenshots, charts, and references.
4. Give the product a memorable personality instead of feeling like ordinary project-management software.
5. Preserve resolved disputes as viewable history so the team can revisit what was decided and why.
6. Keep the architecture simple enough for one small team to build and operate quickly.

## 3. Non-Goals

1. No account system in MVP. Entry is nickname-only.
2. No multi-room or per-project segregation. There is exactly one shared public dispute pool.
3. No external notifications such as Feishu, WeCom, email, or SMS.
4. No participant image uploads in opinions for MVP.
5. No collaborative editing, mentions, reactions, moderation, audit logs, or role permissions.
6. No fourth-option generation by the ruling engine. The model must choose from existing candidate directions only.

## 4. Core Constraints Confirmed

1. Real model API is required. No mock-only judging flow.
2. Disputes are judged automatically when the deadline arrives.
3. Deadlines include in-product countdowns and status emphasis, but no out-of-product alerts.
4. SQLite is the MVP database, persisted via Docker volume.
5. The visual and copy direction explicitly references *The Hitchhiker's Guide to the Galaxy*.
6. The product uses `马文 / 深思` instead of generic `AI`.
7. Dispute submissions may contain long-form text and multiple images.

## 5. Product Personality

### 5.1 Ruling Personas

The app must never say "AI" in the primary product experience. It uses `裁决人格`.

1. `马文`
   The default ruling persona. He is gloomy, overqualified, sarcastic, and tired of being asked to resolve basic human dysfunction. Most disputes are judged by him.
2. `深思`
   A rare event persona. It appears only at ruling time and only with a low random probability. Its tone is cold, distant, computational, and faintly cosmic.

Both personas use the same business rules:

1. They receive the same dispute facts.
2. They must choose one and only one existing option.
3. They must return a reasoned explanation in Chinese.
4. They differ in persona prompt, copy style, and presentation only.

### 5.2 Tone Rules

1. Chinese UI copy with British-flavored black humor.
2. Dry, resigned, intelligent, and slightly insulting, but still readable and useful.
3. Refer to office chaos as if it were a minor cosmic embarrassment.
4. Use direct references sparingly enough that the app still feels like a product, not a fan wiki.

## 6. Reference Mapping for Copy and Visuals

The following references are inputs to the design direction. Some are direct inspirations rather than literal requirements.

1. `Don't Panic`
   Use as a recurring calming-but-ironic phrase in empty, loading, and failure states.
2. `42`
   Use as a subtle motif, easter egg, rare status number, or decorative detail. It should not become the product's primary gimmick.
3. `Marvin the Paranoid Android`
   Use for everyday ruling voice, especially the idea of enormous intelligence wasted on opening doors and solving banal problems.
4. `Deep Thought`
   Use for rare-event coldness and large-scale finality.
5. `Somebody Else's Problem`
   Reserve as a future label or copy concept for neglected disputes.
6. `Infinite Improbability Drive`
   Use as a name or visual cue for the rare persona switch or an animated ruling transition.
7. `Vogon bureaucracy`
   Use in validation, delay, and form-friction jokes.
8. `Babel fish`
   Use in copy related to the system digesting everybody's opinions into a common summary.

## 7. Visual Direction

### 7.1 Core Mood

The app should look bright and playful first, then unsettling on second glance. It should not look like a dark cyberpunk dashboard and should not look like a generic SaaS admin panel.

### 7.2 Palette Direction

Primary reference colors:

1. Star-map blue
2. Creamy yellow headline accents
3. Acid green or mint for persona presence and absurdity
4. Coral red for urgency and countdown emphasis
5. Occasional purple or candy-planet accents

### 7.3 Visual Language

1. Rounded, toy-like geometry and retro-futurist space cues
2. Large, opinionated display typography
3. Cheerful color blocking with cosmic or guidebook-like decorative motifs
4. Small visual absurdities that hint the machine has too much personality

## 8. Information Architecture

The MVP consists of three main screens.

### 8.1 Home / Public Dispute Pool

The home screen is the product's stage.

It shows:

1. A shared feed of all disputes
2. Status groupings:
   - `待辩论`
   - `即将宣判`
   - `宣判中`
   - `已宣判`
3. Countdown or final ruling summary on each card
4. Persona-flavored microcopy
5. A clear entry point to create a new dispute
6. Judged disputes remain browsable as history instead of disappearing after resolution

### 8.2 Create Dispute Screen

Fields:

1. Creator nickname
2. Dispute title
3. Long-form problem statement
4. 2-4 candidate directions
5. Deadline
6. Optional image attachments

### 8.3 Dispute Detail Screen

Sections:

1. Title and status
2. Deadline and countdown
3. Long-form problem statement
4. Image gallery
5. Candidate directions
6. Timeline or list of participant opinions
7. Final ruling block after judgment:
   - chosen option
   - reasoning
   - ruling persona
8. Resolved disputes keep their full context for later review, including original options, all opinions, and the final ruling

## 9. User Flows

### 9.1 Create a Dispute

1. User opens the create screen.
2. User enters nickname, title, problem statement, options, deadline, and optional images.
3. System validates:
   - title exists
   - problem statement exists
   - 2-4 options exist
   - deadline is in the future
   - image count and file type are allowed
4. System saves the dispute and routes to detail view.

### 9.2 Submit an Opinion

1. User opens a dispute detail page before the deadline.
2. User chooses one existing direction.
3. User enters nickname and text opinion.
4. System stores the opinion.
5. The page refreshes the opinion list and participant count.

### 9.3 Automatic Ruling

1. Deadline arrives.
2. Backend scheduler finds due disputes that are still waiting.
3. System moves dispute state from `pending` to `judging`.
4. System determines persona:
   - default `马文`
   - low-probability `深思`
5. System assembles model input from:
   - dispute title
   - problem statement
   - image attachments and available metadata
   - candidate directions
   - all submitted opinions
6. System calls the model.
7. System validates that the chosen option is one of the defined options.
8. System stores the ruling and moves state to `judged`.

### 9.4 Recovery After Failure or Restart

1. On service start, backend scans for overdue disputes not yet judged.
2. It requeues or reprocesses them.
3. If a model call fails repeatedly, the dispute enters `judging_failed`.
4. UI shows a flavored delay message rather than silently hanging.

### 9.5 Review Historical Disputes

1. Users can browse previously judged disputes from the public pool.
2. A judged dispute detail page remains accessible after resolution.
3. Historical detail shows:
   - original problem statement
   - attachments
   - candidate directions
   - all submitted opinions
   - final chosen direction
   - ruling persona and reasoning
4. MVP does not need advanced search, but it must not hide or delete resolved disputes from ordinary viewing.

## 10. Image Attachments

### 10.1 MVP Scope

Image upload applies to the dispute itself, not to participant opinions.

### 10.2 Supported Use Cases

1. Screenshot comparisons
2. Design mockups
3. Charts or reports
4. Product references
5. Chat or requirement captures

### 10.3 Storage Design

1. Image files are stored on disk in a persistent mounted volume.
2. SQLite stores metadata only:
   - file path
   - original name
   - mime type
   - size
   - width and height if available
   - upload time
3. Limit upload count in MVP to a conservative cap such as 6 images per dispute.

### 10.4 Ruling Input Strategy

Primary design assumption:

1. The chosen model should support multimodal input so dispute images can be included directly.

Fallback design:

1. If visual input is unavailable for a given provider, the backend still passes image order, filenames, and optional text descriptions, but the best experience assumes a multimodal model.

This is an implementation assumption and should be made configurable.

## 11. System Architecture

### 11.1 High-Level Shape

Use a simple monorepo-like single project containing:

1. `frontend` or equivalent Vue app
2. `backend` or equivalent Node API service
3. Shared types where useful

The system is one deployable web application backed by SQLite and a local file storage volume.

### 11.2 Frontend

Recommended stack:

1. Vue 3
2. TypeScript
3. Vite
4. Vue Router
5. A small state approach using Vue primitives or a minimal store

Frontend responsibilities:

1. Render the public dispute pool
2. Create disputes with multipart upload
3. Render dispute detail and opinion submission
4. Show countdowns and status presentation
5. Present ruling persona and ruling result with strong copywriting

### 11.3 Backend

Recommended stack:

1. Node.js
2. TypeScript
3. A lightweight HTTP framework
4. SQLite access layer
5. In-process scheduler for deadline polling

Backend responsibilities:

1. CRUD for disputes and options
2. Opinion submission
3. Image upload handling
4. Static serving or routed access to uploaded files
5. Deadline scanning and automatic ruling
6. Provider-based LLM integration
7. Validation and retry logic

### 11.4 Why No Separate Queue

For MVP, a dedicated job queue adds operating complexity without enough return. An in-process scheduler plus restart recovery is sufficient for a small-team internal tool.

## 12. Data Model

### 12.1 `disputes`

Stores:

1. id
2. title
3. problem_statement
4. creator_nickname
5. status
6. deadline_at
7. created_at
8. updated_at

Suggested statuses:

1. `pending`
2. `judging_soon`
3. `judging`
4. `judged`
5. `judging_failed`

`judging_soon` may be derived rather than stored. If derived in frontend or API response, keep persisted states simpler.

### 12.2 `options`

Stores:

1. id
2. dispute_id
3. label or title
4. display_order

### 12.3 `opinions`

Stores:

1. id
2. dispute_id
3. option_id
4. nickname
5. opinion_text
6. created_at

### 12.4 `attachments`

Stores:

1. id
2. dispute_id
3. original_filename
4. storage_path
5. mime_type
6. file_size
7. width
8. height
9. created_at

### 12.5 `verdicts`

Stores:

1. id
2. dispute_id
3. chosen_option_id
4. persona
5. reasoning_text
6. raw_provider_response
7. judged_at

## 13. Ruling Engine Design

### 13.1 Prompt Contract

The model request must instruct the provider to:

1. Read the dispute statement and any supplied image context
2. Consider all participant opinions
3. Choose exactly one existing option
4. Return structured output containing:
   - chosen option id
   - reasoning in Chinese
   - persona-safe copy if needed

### 13.2 Persona Split

The business logic is shared. Persona differences live in prompt templates and presentation copy:

1. `马文` prompt:
   resigned, sarcastic, too intelligent for the task, still concrete
2. `深思` prompt:
   emotionally cold, cosmic, precise, less chatty, more terminal

### 13.3 Rare Trigger

`深思` appears via low-probability random selection at ruling time. This probability should be configurable in environment settings so the team can tune the rarity later.

### 13.4 Validation

The backend must reject any model output that:

1. chooses a non-existent option
2. returns no reasoning
3. is malformed or unparsable

It should retry a limited number of times before marking failure.

## 14. Countdown and Reminder Behavior

The MVP includes only in-product reminders.

1. Home cards display countdowns.
2. Soon-to-expire disputes get stronger visual emphasis.
3. Detail pages show the deadline and remaining time clearly.
4. There are no push, email, or chat notifications in MVP.

## 15. Error Handling

### 15.1 Upload Errors

Examples:

1. unsupported file type
2. too many images
3. file too large

Return clear Chinese errors with flavored copy, but keep the literal cause understandable.

### 15.2 Ruling Failures

If ruling fails after retries:

1. keep the dispute visible
2. mark status as delayed or failed
3. show copy such as "宣判延迟，马文正在对基础设施表示失望。"
4. allow restart recovery to pick it up later

### 15.3 Concurrency Safety

The scheduler must avoid double-judging the same dispute. State transition to `judging` should happen transactionally or with equivalent protection.

## 16. Deployment

### 16.1 Container Shape

The MVP must be Docker-deployable.

Recommended shape:

1. One container image that serves frontend and backend together, or
2. Two coordinated services if the chosen framework setup strongly prefers it

Either is acceptable, but the deployment should remain simple enough for a small team.

### 16.2 Persistent Data

Docker volumes must persist:

1. SQLite database file
2. Uploaded image directory

### 16.3 Environment Configuration

At minimum:

1. model provider key
2. model name
3. deep-thought probability
4. upload directory
5. database path

## 17. Testing Strategy

MVP testing should cover the main trust boundary: the machine must decide once, correctly, and on time.

### 17.1 Unit Tests

1. dispute state transitions
2. deadline due detection
3. persona selection logic
4. provider response parsing and validation
5. upload metadata handling

### 17.2 API Tests

1. create dispute with options
2. create dispute with images
3. submit opinion
4. automatic ruling after deadline
5. restart recovery for overdue disputes

### 17.3 Smoke Test

One end-to-end path from:

1. create dispute
2. attach images
3. submit multiple opinions
4. wait or simulate deadline
5. verify final ruling stored and rendered

## 18. Risks

1. Explicit IP references may create commercial risk if this moves beyond internal or tolerated use.
2. Multimodal model support may vary by provider and cost level.
3. In-process scheduling is acceptable for MVP, but not for high scale or multi-instance deployments.
4. Overdoing references can damage readability and weaken product clarity.

## 19. Open Implementation Assumptions

These are assumptions, not unresolved blockers:

1. The model provider will be configurable rather than hard-coded.
2. The first implementation may use a single service process for simplicity.
3. `judging_soon` may be derived in UI rather than persisted.
4. Image descriptions may be optional in MVP, with room to add later.

## 20. Reference Links

These were consulted as creative and terminology references and should be treated as inspiration sources, not canonical product requirements:

1. Marvin the Paranoid Android: https://en.wikipedia.org/wiki/Marvin_the_Paranoid_Android
2. Phrases from The Hitchhiker's Guide to the Galaxy: https://en.wikipedia.org/wiki/Phrases_from_The_Hitchhiker%27s_Guide_to_the_Galaxy
3. Deep Thought: https://en.wikipedia.org/wiki/Deep_Thought_(The_Hitchhiker%27s_Guide_to_the_Galaxy)
4. Somebody else's problem: https://en.wikipedia.org/wiki/Somebody_else%27s_problem
5. Vogon: https://en.wikipedia.org/wiki/Vogon
6. Babel fish: https://en.wikipedia.org/wiki/Babel_fish
7. Infinite Improbability Drive: https://en.wikipedia.org/wiki/Infinite_Improbability_Drive

## 21. Self-Review Notes

Completed inline:

1. Removed unresolved placeholders.
2. Kept the scope to a single MVP system.
3. Made image support explicit without expanding to opinion-image uploads.
4. Clarified that persona is presentation and prompt logic, not separate application rules.
