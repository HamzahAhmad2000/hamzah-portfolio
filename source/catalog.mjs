export const pdf = 'Hamzah_Ahmad_Graduate_Portfolio_2027.pdf'
export const links = {
  email: 'hamzahahmad2000@gmail.com',
  phone: '+92 324 2999595',
  github: 'https://github.com/HamzahAhmad2000',
  linkedin: 'https://www.linkedin.com/in/hamzah-ahmad-46a553247/',
  doi: '10.1109/ICMI65310.2025.11141070',
  proceedings: 'https://www.proceedings.com/content/082/082173webtoc.pdf#page=17',
  routop: 'https://routop.ai',
  close: 'https://closebuddy.nl'
}

export const chapters = [
  {
    id: 'routop', name: 'RoutOP', section: 'projects', art: 'routop', group: 'Web',
    topic: 'Logistics & AI', pages: [3, 4, 5, 6], tint: '#69d2f3', caption: 'Logistics, AI agents and access control',
    lead: 'I built a delivery platform where dispatchers can ask an AI assistant to plan a change and see it before anything moves.',
    summary: 'Route planning, fleet operations and an AI assistant that previews changes before dispatch.',
    tags: ['Next.js', 'Flask', 'Postgres', 'MCP', 'Cloud Run'], url: links.routop, link: 'Visit RoutOP',
  },
  {
    id: 'close-buddy', name: 'Close Buddy', section: 'projects', art: 'close-buddy', group: 'Web',
    topic: 'Real-time voice AI', pages: [7, 8, 9], tint: '#ff8375', caption: 'Live speech, coaching and consent',
    lead: 'A good coaching hint can still be useless if it arrives a sentence too late. I worked on getting the right suggestion to a salesperson while the conversation was still moving.',
    summary: 'Live call transcription, in-the-moment coaching and a place to rehearse with an AI customer.',
    tags: ['Next.js', 'FastAPI', 'Node.js', 'Twilio', 'Deepgram'], url: links.close, link: 'Visit Close Buddy',
  },
  {
    id: 'eclipseer', name: 'Eclipseer', section: 'projects', art: 'eclipseer', group: 'Web',
    topic: 'Surveys & analytics', pages: [10, 11], tint: '#c2a2fa', caption: 'Survey design, analytics and cloud costs',
    lead: 'Eclipseer turns a research question into an editable survey. I worked on both the enterprise product and a version with quests and rewards.',
    summary: 'A survey builder that takes a question from a first AI draft to a live response dashboard.',
    tags: ['React', 'Flask', 'Celery', 'Redis', 'AWS'],
  },
  {
    id: 'ridematch', name: 'RideMatch', section: 'projects', art: 'ridematch', group: 'Mobile',
    topic: 'Campus carpooling', pages: [12, 13], tint: '#6cdcb6', caption: 'University carpooling and social matching',
    lead: 'My daily trip to university began 40 km away, with no campus bus serving my area. For our final-year project, I wanted a better way to find someone going the same way.',
    summary: 'My 40 km commute inspired a carpooling app that pairs students by route and shared interests.',
    tags: ['React Native', 'Flask', 'MongoDB', 'Socket.IO', 'NLTK'],
  },
  {
    id: 'fitness', name: 'Fitness Redefined', section: 'projects', art: 'fitness-soccer', group: 'Mobile', hobby: true,
    topic: 'Training & nutrition', pages: [19], tint: '#ffcc3e', caption: 'Offline training and nutrition',
    lead: 'After a decade of soccer and strength training, I wanted a training plan that understood match days, missed workouts and a family kitchen.',
    summary: 'An offline training and nutrition app for soccer match days, recovery days and family meals.',
    tags: ['Expo', 'React Native', 'USDA SR28', 'OpenRouter'],
  },
  {
    id: 'arduino', name: 'Arduino builds', section: 'projects', art: 'arduino', group: 'Hardware', hobby: true,
    topic: 'Physical computing', pages: [18], tint: '#57deb1', caption: 'Sensors, lights and computer vision',
    lead: 'Digital Logic Design was the first class where I could hold the result of my code. I kept building after class, often with a soldering iron in one hand.',
    summary: 'A camera that plays music, a light-up board game and an attendance device built from sensors.',
    tags: ['Arduino', 'C++', 'Computer vision', 'Sensors'],
  },
  {
    id: 'fact', name: 'FACT++', section: 'research', art: 'fact', topic: 'IEEE ICMI 2025',
    pages: [14, 15], tint: '#76cffe', caption: 'Egocentric action segmentation',
    lead: 'What can the position of a hand tell us that a video frame misses? In FACT++, we added hand landmarks to a model that identifies where one action ends and the next begins.',
    summary: 'I trained four versions of a video model to see what hand movements reveal about actions in first-person footage.',
    tags: ['PyTorch', 'MediaPipe', 'GTEA', 'Third author'], url: '#publication', link: 'Paper & citation',
  },
  {
    id: 'security', name: 'Security engineering', section: 'research', art: 'security',
    topic: 'Practice & proposed research', pages: [16, 17, 20], tint: '#fe8b75', caption: 'Security operations and verification',
    lead: 'An assistant that reviews code needs access to the systems it checks. My proposed master’s research asks how to give it enough access to help and how to test that limit.',
    summary: 'From alert investigations and AWS cloud security to a proposed master’s project on permission limits for AI code reviewers.',
    tags: ['Sanwa Comtec', 'AWS Security', 'TryHackMe', 'Secure SDLC'],
  },
]

export const timeline = [
  ['2020 & 2022–23', 'Teaching and tutoring', 'I taught A-level maths, physics and CS at Sir Zaheer’s Academy (Feb–Mar 2020) and Virtual Pathways (Sep 2022–Aug 2023). I also tutored privately for two years.'],
  ['2021–25', 'BS in Artificial Intelligence', 'At FAST-NUCES Islamabad, I built RideMatch and researched computer vision. I graduated with a CGPA of 3.21/4.00.'],
  ['April 2025', 'Publishing FACT++', 'I co-authored FACT++ at IEEE ICMI 2025. I trained and compared models that identify actions in first-person video.'],
  ['Jan 2025–26', 'Galvan AI Solutions', 'I led full-stack and AI development on RoutOP, Close Buddy and Eclipseer, from interfaces to cloud deployment.'],
  ['Present', 'Southeast Business Group', 'Assigned to Sanwa Comtec as a software engineer, I work on security integrations, incident analysis and AWS cloud security.'],
]

export const stacks = [
  ['Software', 'Python, TypeScript, C++, Flask, FastAPI, Next.js 16, React 19, React Native, Expo and Node.js'],
  ['AI and vision', 'PyTorch, MediaPipe, transformers, MCP, multi-agent systems, OpenAI Realtime, Deepgram and OpenRouter'],
  ['Infrastructure', 'Google Cloud Run, AWS EC2, RDS, S3, Supabase, Postgres, Redis, Celery, Docker, WebSockets, Prometheus and Grafana'],
  ['Security', 'AWS CloudWatch, CloudTrail, Security Hub, GuardDuty, RBAC, SSO, MFA and audit logs'],
]
export const proposal = 'AI-assisted software security verification via secure multi-agent architectures'
export const publication = 'FACT++: Multi-Stage Hand Keypoint Fusion for Enhanced Egocentric Action Segmentation'
export const byPage = no => chapters.find(c => c.pages.includes(no))
export const pad = n => String(n).padStart(2, '0')
