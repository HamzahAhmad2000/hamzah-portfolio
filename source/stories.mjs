import { links, proposal, publication } from './catalog.mjs'
import { panel as note, aside, desc, strip, grid, paired, stack, line, numbers, flow, shot, gallery, steps, points, poster, table, onlyBook, onlySite } from './blocks.mjs'

export const pages = {}
function story(no, key, title, ...blocks) {
  pages[no] = { key, title, body: blocks.join('\n') }
}
const ref = (url,label) => `<a href="${url}">${label}</a>`

story(3,'dispatch','One workspace for a delivery',
  line('Lead architect','Three engineers','About one year',ref(links.routop,'routop.ai')),
  numbers(['35','API namespaces'],['24','Page specialists'],['6','MCP tools'],['336','Permissions'],['72','Pytest files']),
  paired(
    stack(
      note('A route is only one part of the job', 'At ShipNobel Canada, dispatchers needed to group jobs into routes, monitor drivers and show customers that a parcel arrived. I designed RoutOP to keep those steps together while each business controls its own people, settings and billing.', 'tint'),
      note('From a map to a doorstep', 'I designed the database, built the Flask backend, connected the Next.js interface and planned the Google Cloud deployment. We used geohashes to group nearby stops, then Google Maps, OSRM and GraphHopper for routing. Drivers can document delivery with a photo, signature or one-time code.'),
      note('Tools for each business', 'Fleet checks, manifests, recipient tracking, merchant portals and Stripe billing share the same permission model. Teams can customise navigation, pages and themes with GrapesJS. Audit logs record administrative changes.')
    ),
    gallery('paired-shots',
      shot('routop-route-planning','Route planning','Map and tenant check.'),
      shot('routop-dms-analytics','Operations','Job, cost and driver metrics.'))
  ,'text-first')
)

story(4,'cloud','Where a request goes',
  desc('I wanted each organisation to keep its own subdomain without losing its session when the browser switched from a page to an API call.'),
  flow('RoutOP on Google Cloud',
    ['Clients','Tenant subdomains, mobile users and Stripe webhooks'],
    ['HTTPS load balancer','Managed TLS and same-origin path routing'],
    ['Cloud Run','Next.js web and Flask with Gunicorn in us-central1'],
    ['Supabase','Postgres via a TLS session pooler in us-east-2']),
  strip(
    note('One origin', 'The load balancer sends /api/v1 and /socket.io traffic to Flask. The remaining page requests go to Next.js. Restricting ingress to the load balancer keeps the application services behind this entry point.'),
    note('A connection budget', 'Each API instance has a pool of three database connections and two overflow slots. With three instances, the configured budget is 15 connections. The IPv4 pooler avoids direct IPv6 dependencies.'),
    note('Services that scale separately','Both services use one vCPU and scale from one to three instances. The web tier has 512 MiB and a concurrency limit of 80. The API has 1 GiB and a limit of 40.')),
  aside('What sits beside the request path?', 'Cloud Build packages deployments. Secret Manager supplies credentials. Prometheus and Grafana expose service health. Separate adapters connect routing, Stripe, email and SMS services. Redis and Celery workers are available in the Docker setup.')
)

story(5,'approval','An assistant that stops at a draft',
  paired(
    stack(
      note('The API owns the decision', 'I gave external clients six Model Context Protocol (MCP) tools. They can discover specialists, read page context, prepare a preview or ask the read-only analyst about a source. The MCP server calls the API over HTTPS and imports no database models or write controllers.', 'tint'),
      note('One identity check', 'A shared resolver accepts a JWT or a tenant-bound MCP key held as a SHA-256 digest. It checks the organisation and the caller’s effective permissions before a specialist sees page context.'),
      note('Keep credentials out of the prompt', 'The gateway checks for bearer tokens, provider keys and PEM blocks before storage. A second pass removes credential fields recursively before sending context to the model.'),
      note('The last click belongs to the user', 'A specialist returns a structured JSON draft. RoutOP validates it and renders it in the original form. The user reviews the changes, can undo them, and chooses whether to save.')
    ),
    gallery('paired-shots',
      shot('routop-ai-workspace','Preview only','The assistant prepares a change without saving it.'),
      shot('routop-roles','Role management','Access levels and permission sets by organisation.'))
  ,'text-first'),
  onlySite(flow('A draft, from request to review',['Request','A dispatcher describes the change'],['Scope','The API checks the caller and tenant'],['Preview','The form displays validated fields'],['Decision','The dispatcher edits, discards or approves']))
)

story(6,'trade-offs','What I changed after review',
  paired(
    stack(note('Three rules for changing a role', 'Reviewing the authorisation code exposed three cases that needed explicit checks.', 'tint'),
    points(
      ['Rank matters.', 'Only an actor above the target in the role hierarchy may modify it. A peer cannot alter a protected developer account.'],
      ['Delegation has a ceiling.', 'A new role or override can contain only permissions the actor already holds.'],
      ['Account state wins.', 'A disabled, deleted or banned account loses access even if a previously issued token has time left.'])),
    stack(
      note('Why I kept the preview', 'One more click is cheaper than silently changing a billing rule. I kept the draft separate from the authorised write, even when a direct update would have looked faster.'),
      note('Why I left workers optional', 'Postgres stores production sessions. Avoiding an always-on Redis and Celery tier cuts operating costs, but rate limits and socket connections remain local to each instance.'),
      note('When context goes missing', 'An assistant mistook a truncated list for a complete one. I raised the cap to 500 entries, marked partial lists and expanded nested field definitions explicitly.'),
      note('A choice of providers', 'OpenRouter, OpenAI and Anthropic run behind a common interface. User or tenant keys support cost attribution and failover without changing draft validation.')
    )
  ),
  aside('The question I took away', 'If an agent helps me find a missing permission check, how do I know the agent itself has only the access it needs? That question led to my proposed master’s work.')
)

story(7,'calling','Coaching during a live call',
  line('Next.js 16 and React 19','FastAPI and Node.js','Twilio and Deepgram',ref(links.close,'closebuddy.nl')),
  numbers(['5','Deployed services'],['120 ms','Stability window'],['24','API modules'],['6','Model providers']),
  gallery('duo',
    shot('closebuddy-dialer','Call console','Dialler, transcript and coaching panes before a call.'),
    shot('closebuddy-analytics','Analytics','Traffic, session length and engagement over time.')),
  aside('One conversation, two jobs', 'The rep needs a prompt while the customer is talking. The team needs reliable records afterwards. I separated live coaching from post-call analysis and metering, where retries must never bill the same minutes, speech or tokens twice.')
)

story(8,'streams','Two voices, three connections',
  flow('From sound to a suggestion',
    ['Twilio Voice','Inbound and outbound μ-law audio travel on separate tracks'],
    ['Deepgram Live','Two streams produce speaker-specific partial transcripts'],
    ['Coaching service','Filter filler words, wait for stable speech and stream a draft'],
    ['Rep dashboard','Show the current hint and drop superseded suggestions']),
  paired(
    stack(
      table('Who can open each connection?', ['Connection','Caller','Check'],[
        ['Voice and status webhooks','Twilio','HMAC signature validation'],
        ['Call media','Twilio','Short-lived media token'],
        ['Dashboard and training','Browser','Signed token scoped to the session and organisation'],
        ['History, transcripts and usage','Main app','Loopback and an internal secret. Nginx excludes these routes.']
      ],undefined,'policy'),
      note('Three separate WebSockets','A Node service keeps call media, dashboard messages and training audio on separate connections. OpenAI Realtime voices the simulated prospect during practice.')),
    stack(
      note('Before recording', 'The organisation chooses announcement, explicit consent or no recording. The signed call token carries that policy into the telephony service.', 'tint'),
      note('After the call', 'Organisation-specific assistants reference PDF and text playbooks when producing a summary, sentiment, action items and a compliance score.'),
      note('Data governance', 'Better Auth supports SSO and passkeys. Postgres and Redis stay private. The service maintains a breach register and a queue of data requests, with scheduled deadline and retention checks for GDPR workflows.')
    )
  )
)

story(9,'timing','The sentence changed halfway through',
  paired(
    stack(
      steps(
        ['The transcript arrived too late', 'Twilio’s transcription webhook delivered a completed turn. A rep could move on before the hint arrived, especially when people spoke over one another.'],
        ['The first answer went stale', 'A standard GPT request still waited for final text. When the caller added a detail, an earlier answer could linger.'],
        ['Chat competed with audio', 'Putting transcript events on the same socket server as chat and notifications introduced queuing delays under load.']
      ),
      note('How I changed the timing', 'After at least four meaningful words stay stable for 120 ms, generation starts. New speech can cancel it through AbortController. End-to-end latency also includes recognition, inference and display time.', 'tint')
    ),
    stack(
      shot('closebuddy-training','Practice console','Rehearse a call with an OpenAI Realtime prospect.'),
      note('Measure each handoff', 'I tracked speech recognition, the first model token and the render separately. TCP_NODELAY helps small messages move promptly. Usage accounting batches 16,000 bytes of audio, about two seconds, away from the 20 ms frame loop.'))
  ),
  aside('Deployment on AWS EC2', 'PM2 runs the web app, chat, scheduled jobs, FastAPI and telephony behind Nginx and TLS. Building locally reduced memory pressure on the server. The model layer supports OpenAI, Anthropic, Gemini, OpenRouter, Kimi and GLM.')
)

story(10,'drafts','From one question to a survey',
  line('React 18','Flask and SQLAlchemy','28 Flask blueprints','Postgres, Redis and Celery','AWS EC2, RDS and S3'),
  numbers(['2','AI drafting modes'],['10+','Question types'],['5','External integrations'],['32','Route package files']),
  gallery('duo',
    shot('eclipseer-home','Local build','A survey can be shared by link or QR code.'),
    shot('eclipseer-ai-builder','AI builder','Quick Start and Guided Survey Builder offer two ways in.')),
  aside('Two ways to start', 'When a researcher already knows the question, Quick Start turns a single sentence into an editable draft. The guided path asks for more context before writing questions. Both paths let the researcher change the wording, build branches and preview the result.'),
  onlySite(desc('Redis and Celery handle work that can run outside a survey request.'))
)

story(11,'governance','One survey, many organisations',
  paired(
    stack(
      note('Boundaries around each business', 'I used JWT authentication, CSRF checks, rate limits and schema validation. Access checks bind surveys and administrative actions to a business. A plan’s seat allowance limits new administrator accounts.', 'tint'),
      note('What administrators can see', 'Live responses show where people drop out, how long questions take and how results differ across groups. Reports export to PDF, CSV and Excel. Audit logs track administrative changes.'),
      note('Two editions', 'The broader product adds quests, badges, XP, rewards and live WebSockets. The enterprise version concentrates on research. Integrations span OpenAI, Stripe, Coinbase, Discord and X.'),
      note('Sensitive data', 'The stack includes AES encryption for selected fields, MFA, reCAPTCHA and usage tracking for generated questions.')
    ),
    gallery('paired-shots',
      shot('eclipseer-admin','Administration','Businesses and roles.'),
      shot('eclipseer-create-survey','Survey editor','Question types, media, participant limits and reusable items.'))
  ,'text-first'),
  aside('The bill exposed an unfinished migration', 'An ECS design added two EC2 scaling groups, a load balancer and two Redis clusters while DNS still sent traffic to the old servers. I wrote a rollback plan for the duplicate capacity that kept EC2, RDS, S3 and CloudFront in service.')
)

story(12,'commute','A 40 km trip to class',
  line('FAST-NUCES capstone','Primary developer in a team of three','29 registered screens','12 Flask blueprints'),
  paired(
    stack(
      note('An hour each way', 'My neighbourhood was outside the university bus network. Surveying fellow students helped us understand what would make sharing a ride acceptable, including identity checks and a fair split of the fare in Pakistani rupees.', 'tint'),
      note('Finding a ride', 'I connected a React Native client to Flask and MongoDB. Haversine distance estimates proximity between coordinates in 21 mapped Islamabad sectors. Students can compare pickup points, seats and fares.'),
      note('Meeting at the right spot', 'Socket.IO supports chat and location updates. Drivers apply for verification, administrators review requests and students have access to reporting and emergency flows. JWT access and refresh tokens maintain sessions.'),
      note('Sharing the cost', 'The app supports group bookings, wallet transfers and Stripe top-ups. The reservation flow checks availability before adding a passenger and updating the remaining seats.')
    ),
    gallery('phones',
      shot('ridematch-home','Home','Nearby rides and actions.'),
      shot('ridematch-rides','Discovery','Distance, seats and fares.'))
  ,'phones-first'),
  onlyBook(desc('App screens show a local build with sample accounts, locations and fares.')),
  onlySite(flow('The RideMatch stack',['React Native','Profile, map and nearby rides'],['Flask','Booking, verification and route logic'],['MongoDB','Rides, passengers and interests'],['Connected services','Socket.IO chat and Stripe wallet top-ups'])),
  onlySite(desc('App screens show a local build with sample accounts, locations and fares.'))
)

story(13,'matching','Who would I share the ride with?',
  paired(
    stack(
      flow('The interest matcher',
        ['Profile','A student describes hobbies'],
        ['Tokens','NLTK filters common words'],
        ['Overlap','Jaccard compares the keyword sets'],
        ['Suggestions','The service keeps the top 50']),
      note('The first ride has no history', 'A new student can still share interests with someone. The profile processor groups terms into ten hobby categories. The matching service compares distinct keywords and periodically refreshes the top 50 results.'),
      note('How the score works', 'Jaccard similarity divides the number of shared keywords by the number of distinct keywords across both profiles. Two shared interests out of four give a score of 0.5. A separate friends view displays similarity on a five-point scale.'),
      note('Before a campus pilot', 'The June 2025 report estimated 85% of backend functionality verified, with partial chat and friend checks. Before a campus pilot, I would test concurrent bookings and make the last-seat reservation atomic.', 'tint')
    ),
    gallery('portrait',shot('ridematch-similarity','Similarity','Sample profiles in the friends view.'))
  ,'long-left'),
  aside('Where I would take it', 'I would test road distance and departure windows, hide precise pickup points until both people agree, and compare interest matching with collaborative filtering based on shared ride history.')
)

story(14,'landmarks','What the hands reveal',
  line('IEEE ICMI 2025','Third author','DOI '+links.doi,ref(links.proceedings,'Conference listing · p. 17')),
  paired(
    stack(
      note('A kitchen scene can stay almost still', 'In first-person video, the background can look the same as someone reaches, grasps and pours. The original FACT model refines frame and action features through cross-attention. We added explicit information about where each hand moves.', 'tint'),
      shot('fact-keypoints','Hand landmark extraction','The original paper’s MediaPipe pipeline.','scientific'),
      note('The experiment I ran', 'I implemented, trained and compared four PyTorch variants on an RTX 4070. GTEA contains 28 kitchen videos and 11 classes. We held out one subject at a time across four splits and ran each setting three times.')
    ),
    stack(
      shot('fact-fusion','Multi-stage fusion','Original architecture from our paper.','architecture'),
      note('From landmarks to features', 'MediaPipe gives 21 landmarks per hand. Two hands and three coordinates yield 126 inputs. SimpleFC projects them through 256 to 512 features using ReLU and dropout of 0.25. We add them at the input and update stages.')
    )
  ,'paper-columns'),
  onlySite(`<section class="paper-record" id="publication">
    <h3>Paper &amp; citation</h3><p><strong>${publication}</strong></p>
    <p>Abdullah Bin Naeem, Eesha Khan, Hamzah Ahmad, Akhtar Jamil, Alaa Ali Hameed and Saad Bin Ahmed.</p>
    <p>2025 IEEE 4th International Conference on Computing and Machine Intelligence (ICMI), pp. 1–8.</p>
    <p class="doi">DOI ${links.doi}</p>
    <div>${ref(links.proceedings,'Conference listing · page 17')}<a href="assets/FACT-plus-plus.bib" download>Download BibTeX</a></div>
  </section>`)
)

export const metrics = ['Edit','F1@10','F1@25','F1@50','Acc. %']
export const ablation = [
  ['A · SimpleCNN','90.9','92.7','90.8','79.8','86.0'],
  ['B · Direct SimpleFC','92.2','93.3','91.6','80.3','86.3'],
  ['C · Linear projection','90.6','92.8','91.3','78.6','85.6'],
  ['D · LayerNorm','89.6','92.9','90.7','79.9','86.1']
]
export const comparison = [
  ['MS-TCN++','83.5','88.8','85.7','76.0','80.1'],
  ['ASFormer','84.6','90.1','88.8','79.2','79.7'],
  ['DiffAct','89.6','92.5','91.5','84.7','82.2'],
  ['BaFormer','88.7','92.0','91.3','83.5','83.0'],
  ['FACT','93.5','96.1','95.6','87.5','84.5'],
  ['FACT++','92.2','93.3','91.6','80.3','86.3']
]
story(15,'results','Better frames, harder boundaries',
  numbers(['86.3%','Mean accuracy'],['88.6%','Split 1 accuracy'],['87.1%','Split 2 accuracy'],['<5%','Extra parameters'],['4–6%','Inference overhead']),
  paired(
    stack(
      table('Four fusion strategies on GTEA',['Method',...metrics],ablation,i=>i===1,'scores'),
      table('Selected GTEA benchmarks',['Model',...metrics],comparison,i=>i===5,'scores')
    ),
    gallery('paired-shots charts',
      shot('fact-accuracy','Test accuracy','Four held-out subjects.','scientific'),
      shot('fact-f1','F1@10','Performance over training.','scientific'))
  ,'data-columns'),
  aside('What the average hides', 'Direct addition gave the best frame accuracy among the 16 models in our comparison, 1.8 percentage points above FACT. But F1@50 fell from 87.5 to 80.3 and Edit from 93.5 to 92.2. I would test a learned gate to decide when hand features help near an action boundary.')
)

story(16,'operations','From an alert to its cause',
  line('Southeast Business Group','Assigned to Sanwa Comtec','Three TryHackMe learning paths','130 h 02 min of coursework'),
  strip(
    note('StrikeReady', 'I trace events from a security tool through the integration that raises an alert. Recreating events in a controlled test environment helps me check which step a remediation playbook should address.'),
    note('AWS cloud security', 'I work with AWS CloudWatch, CloudTrail, Security Hub and GuardDuty to collect logs, trace API activity, review security posture findings and investigate threat alerts across cloud workloads.'),
    note('JanusCyber', 'Exposure to IoT and operational technology protection brought me back to the operating system, network and device behaviours behind each alert.')
  ),
  gallery('certificates',
    shot('thm-pre-security','Pre Security','17 Jun 2026 · 19 h 10 min<br>THM-SHOKFS57BW'),
    shot('thm-cyber-101','Cyber Security 101','21 Jul 2026 · 45 h 23 min<br>THM-KOAFLPGV47'),
    shot('thm-soc-level-1','SOC Level 1','18 Aug 2026 · 65 h 29 min<br>THM-H2QTI7BYJV')),
  desc('Coursework spans networking, Linux, Windows, cryptography, SIEM triage, threat intelligence and incident response.')
)

story(17,'verification','What should a code reviewer check?',
  desc('I keep returning to the same question across projects. If a user’s role, organisation or consent changes, which parts of the system know about it?'),
  table('Security decisions across the software lifecycle',['Concern','What I used','What a reviewer should ask'],[
    ['Identity','SSO, MFA, passkeys, hashed MCP keys and signed WebSocket tokens','Does a revoked account lose access while a token is still valid?'],
    ['Organisation and role','Tenant checks, role hierarchy, permission subsets and private internal APIs','Could one organisation affect another, or delegate a privilege it lacks?'],
    ['AI tools','Read-only sources, preview contracts, separate API checks and credential redaction','Can the assistant suggest a change without gaining the power to commit it?'],
    ['Consent and audit','Signed recording policy, encryption, audit logs and scheduled data-request reviews','Can the team show what the caller agreed to, what changed and why?']
  ],undefined,'defence'),
  paired(
    note('A gap in a small change', 'An AI-generated patch can look reasonable on its own while introducing an unsafe default, a dependency risk or a missing check between services. A reviewer needs context from the surrounding architecture.'),
    note('A limit on the reviewer', 'A code-review agent also touches sensitive information. I want to test narrow capabilities, read-only access and secret filtering, then measure how much they cost in time, tokens and missed findings.', 'tint')
  ),
  onlySite(desc('My proposed research would turn those questions into tests that run as code changes.'))
)

story(18,'workbench','On my workbench',
  line('Three of my four undergraduate builds','Arduino C++','Computer vision','Infrared and optical sensors'),
  paired(
    gallery('prototypes',
      shot('arduino-camera-ml','Camera and controller','Hand-soldered prototype.'),
      shot('arduino-board-game','Reaction board','Proximity sensors and LEDs.')),
    stack(
      note('A camera that plays music', 'I wired a camera module to an Arduino Mega Pro Mini and sent the images to a classifier running on my laptop. A recognised object selected a music file. Keeping inference off the board let the controller handle the physical inputs.', 'tint'),
      note('A game you can reach into', 'For a toddler’s reaction game, I alternated infrared sensors with strips of addressable LEDs. When a spot lit up, a child could reach for it and trigger the next light without pressing a switch.'),
      note('A fingerprint attendance logger', 'A third build paired an optical reader with a microcontroller. It enrolled fingerprints, checked later scans and gave immediate feedback while logging attendance.'),
      note('What stayed with me', 'Digital Logic Design at FAST got me building hardware. Timing a sensor loop and moving data over a serial connection taught me to ask what a device can do locally. I use that question again in IoT and operational security work.')
    )
  ,'hardware-layout')
)

story(19,'training','Training that fits a changing week',
  line('Fitness Redefined / Athletic90','Android and web','Expo and React Native','In development'),
  paired(
    stack(
      note('An interrupted week still counts', 'One soccer match can change my week. Active Athlete shifts workouts around fixtures and carries missed sessions forward. I can build plans from 136 exercises.', 'tint'),
      note('Different starting points', 'Programs include 52 weeks of athlete development, 13 weeks of strength and nutrition, and seated or supported band training for older adults.'),
      note('The family kitchen', 'An offline database covers 250 USDA SR28 foods and 110 dishes. The 91-day household planner tracks pantry reservations without applying the same update twice. FatSecret and USDA extend search. OpenRouter can interpret a meal photo or a spoken description.'),
      note('Built and tested', 'I recorded four architecture decisions. All 191 tests passed. An EC2 proxy behind Nginx keeps provider credentials off the device.')
    ),
    gallery('phones',
      shot('fit-today','Today','Match-aware plans.'),
      shot('fit-plan','Schedule','Workouts for the week.'),
      shot('fit-programs','Programs','Band training.'),
      shot('fit-nutrition','Nutrition','Meals and pantry.'))
  ,'training-layout'),
  aside('Still on my list', 'I plan to add parent–child movement games and link training progression rules and nutrition targets to the research behind them.')
)

export const questions = [
  ['Finding missed checks','Can specialised reviewers find missing authorisation checks, cross-tenant data exposure and unsafe defaults that ordinary static analysis misses?'],
  ['Limiting the reviewers','How effectively do scoped capabilities, read-only access and preview contracts restrict a reviewer when untrusted text tries to change its instructions?'],
  ['Measuring the cost','Can model routing and structured findings reduce false positives, response time and token costs enough to fit continuous integration?']
]
export const phases = [
  ['Foundations','Study formal verification, distributed systems, secure development and empirical methods.'],
  ['Literature review','Compare work on AI-written code, prompt injection, verification and agent permissions.'],
  ['Prototype','Build a scoped review team and measure precision, recall, isolation, latency and cost.'],
  ['Validation','Test on open-source projects, write the thesis, seek peer review and release reproducible tools.']
]
story(20,'proposal','Who checks the reviewers?',
  desc(`<strong>${proposal}</strong>. This is my proposed master’s direction for Fall 2027, subject to supervisor guidance.`),
  paired(
    stack(
      note('The questions I would test', 'The study starts with the permission checks I encountered in production software.', 'tint'),
      steps(...questions)
    ),
    stack(
      note('My research plan', 'I would compare the prototype with existing review tools using the same code changes.'),
      points(...phases)
    )
  ,'proposal-layout'),
  onlyBook(`<div class="book-contact"><div><strong>Hamzah Ahmad</strong><span>Islamabad, Pakistan · BS Artificial Intelligence, FAST-NUCES</span>
    <a href="mailto:${links.email}">${links.email}</a> · <a href="tel:+923242999595">${links.phone}</a>
    <nav>${[ref(links.github,'GitHub'),ref(links.linkedin,'LinkedIn'),ref(links.proceedings,'ICMI listing'),ref(links.routop,'RoutOP'),ref(links.close,'Close Buddy')].join(' ')}</nav>
  </div><span class="continued">To be continued…</span></div>`)
)
