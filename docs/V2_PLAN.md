# PrepAI V2

## Product direction

V1 is an interview plan generator. V2 is planned as a career preparation workspace: a user keeps a reusable profile, explores jobs, gets grounded feedback, practises interviews, and can track preparation over time. The shipped V2 foundation in this branch focuses on reliable AI provider routing, user data isolation, and resume-less onboarding.

## V1 audit

- React 19/Vite frontend; Express 5, MongoDB/Mongoose backend; Gemini report generation.
- Existing product: account login, PDF resume upload, role match score, 20 sample questions, skill gaps, seven day plan, report history and tailored PDF export.
- The upload UI claimed DOCX support while the API parsed only PDF.
- A resume was effectively mandatory in the controller even though the UI described self-description as an alternative.
- Report detail and PDF export looked up records by ID without checking that the signed-in user owned them.
- The AI client used a single provider and its configured environment variable did not match the README.
- Database connection failure was swallowed, letting the API start in a broken state.
- Report lists had no pagination; account and AI endpoints had no rate limiting; auth had no email verification or refresh flow.

## V2 foundation in this version

- Provider adapter and automatic fallback across Google Gemini, OpenAI, and Anthropic. Each provider is optional; only configured keys are used.
- One shared response validation contract, and safe failure when no provider is configured.
- Generation from a readable PDF or a self-description, with request validation and explicit PDF-only upload behavior.
- Owner-scoped report reads and PDF exports.
- Authenticated provider configuration endpoint (`GET /api/ai/providers`) that returns model names and configured status only.
- Health endpoint (`GET /api/health`), configurable server port, and database startup failure handling.

## Multi-provider setup

Set at least one server-side key in `Backend/.env`. Never put provider keys in `Frontend/.env` or return them to the browser.

```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/prepai
JWT_SECRET=replace-with-a-long-random-secret
AI_PROVIDER_ORDER=google,openai,anthropic
GOOGLE_GENAI_API_KEY=
GEMINI_MODEL=gemini-3.5-flash-lite
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini
ANTHROPIC_API_KEY=
ANTHROPIC_MODEL=claude-haiku-4-5-20251001
```

The order is a comma-separated fallback sequence. Leave a provider key blank to skip that provider. Each provider may have its own usage cost, limits, and data handling terms; configure only services appropriate for the deployment.

## Suggested V2 feature sequence

1. **Practice room:** conversational mock interviews, configurable role/seniority, timed answers, rubric feedback, retry and session history.
2. **Resume studio:** DOCX parsing, ATS checks, section editor, multiple resume versions, truthful job-specific tailoring, export.
3. **Career workspace:** reusable candidate profile, saved job descriptions, application pipeline, preparation tasks and reminders.
4. **Learning plans:** skill resources, progress tracking, spaced practice and evidence-based gap updates.
5. **Job discovery:** opt-in job-board/search integrations with source links, location, remote and seniority filters; never fabricate openings.
6. **Production readiness:** request limits and quotas, refresh-token rotation, email verification/password recovery, report pagination and deletion, audit/privacy controls, provider timeouts and usage tracking.

These are product milestones, not yet implemented screens or integrations. External job, calendar, email, and learning APIs require separate provider credentials and terms review before wiring them in.

## API surface

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Liveness/version check |
| GET | `/api/ai/providers` | Signed-in user's server-side provider availability |
| POST | `/api/interview/` | Generate and save a personalized plan |
| GET | `/api/interview/` | Signed-in user's reports |
| GET | `/api/interview/report/:interviewId` | Owner-only report detail |
| POST | `/api/interview/resume/pdf/:interviewReportId` | Owner-only tailored resume PDF |

