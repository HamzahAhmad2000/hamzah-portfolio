# Content checks for Issue 01

This edition follows the 20-page graduate portfolio and keeps its chapter order in the printed and web comic versions. On the responsive homepage the projects and research have separate sections. The security story includes the proposed master’s work at the end.

## Evidence and wording

| Pages | Decision | Basis |
| --- | --- | --- |
| 3–6 | Count 24 registered page specialists. Describe the 72 test files as files. | The local RoutOP registry in `backend/services/page_specialists/registry.py` has 24 entries. The previous figure of 39 was higher. The server exposes six MCP tools. |
| 7–9 | Describe 120 ms as the speech stability interval. | Recognition, inference and rendering add time to a complete response. The example conversation is illustrative. |
| 10–11 | Distinguish 28 registered blueprints from 32 route files. Describe the cost work as a rollback plan. | The Eclipseer Flask application registers the blueprints in `app/__init__.py`. The AWS documents describe a proposed change. |
| 12–13 | Count 29 registered screens, including the integration screen. Identify the sample accounts and the limits of the testing. | RideMatch’s `frontend/navigation/StackNavigator.tsx` lists the screens. The June 2025 backend report estimates 85% of functionality verified. It supplies no measured code coverage. The booking model performs separate writes. Atomic last-seat reservations and a comparison with collaborative filtering are follow-up work. |
| 14–15 | Report a 1.8 percentage point gain in mean frame accuracy alongside the F1 and Edit trade-offs. | The supplied FACT++ manuscript, architecture figures and experimental tables show 86.3% versus 84.5% frame accuracy and 80.3 versus 87.5 on F1@50. The [conference listing](https://www.proceedings.com/content/082/082173webtoc.pdf#page=17) is linked in both editions. The publication details and DOI are available offline. The website also includes a downloadable BibTeX citation. |
| 16–17 | Preserve certificate dates, identifiers and individual durations; cover StrikeReady, AWS cloud security (CloudWatch, CloudTrail, Security Hub, GuardDuty) and JanusCyber. | The three supplied TryHackMe certificates add up to 130 hours and 2 minutes. AWS cloud security covers CloudWatch, CloudTrail, Security Hub and GuardDuty. |
| 18 | Describe three of the four builds mentioned in the original portfolio. | The supplied material describes those three devices and contains original photos of the camera project and the board game. |
| 19 | Report the current 191 passing tests. | The local Fitness Redefined test run completed with 191 passes and no failures. The previous PDF listed 306 tests. The website includes an extra scheduling screen. |
| 20 | Keep the research direction provisional. | The application describes a proposal for Fall 2027, subject to supervisor guidance. |

## Assets

The galleries use the supplied interfaces, photographs, research diagrams, charts and certificate images. The ten additional comic illustrations are separate from the evidence. The [artwork notes](ARTWORK.md) record their origin.

The sample conversations, score comparisons, interest matcher, reaction board and meal calculation run inside the portfolio. They do not contact production accounts.
