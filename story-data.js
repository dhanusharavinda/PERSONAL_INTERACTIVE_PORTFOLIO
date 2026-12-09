// Storytelling data for Dhanush Aravind's portfolio.
// Preserves live overrides from now.js so the final chapter and projects remain easy to edit.

const nowData = globalThis.portfolioNow || {
  title: 'Back at the desk',
  place: 'What I am working on now',
  copy: 'I work as an AI engineer and keep learning through projects of my own. If you are building AI agents, automating a workflow, or putting business data to work, I would like to hear what you are working on.',
  projects: [
    {
      title: 'Tailorly AI',
      description: 'Job search automation for the community that helped me find my role.',
      url: 'https://tailorlyai.pro/',
    },
  ],
};

export const portfolioData = {
  person: {
    name: 'Dhanush Aravind',
    role: 'AI Engineer in Ireland',
    email: 'dhanusharavind.a.997@gmail.com',
    phone: '+353 89 944 6938',
    phoneHref: 'tel:+353899446938',
    github: 'https://github.com/dhanusharavinda',
    linkedin: 'https://www.linkedin.com/in/dhanush-aravind/',
    detailedPortfolio: 'https://portlyfolio.site/dhanusharavinda',
    tailorly: 'https://tailorlyai.pro/',
    portraitArt: 'media/art/dhanush-portrait.jpg',
    portraitReal: 'media/portrait.webp',
  },

  storyChapters: [
    { id: 'opening', label: 'The first desk', theme: 'dark' },
    { id: 'dublin', label: 'Flight to Dublin', theme: 'dark' },
    { id: 'serving', label: 'One more shift', theme: 'parchment' },
    { id: 'room', label: 'Behind the door', theme: 'parchment' },
    { id: 'events', label: 'Out of the room', theme: 'parchment' },
    { id: 'google', label: 'Google HQ Dublin', theme: 'dark' },
    { id: 'planet', label: 'Joining Planet', theme: 'dark' },
    { id: 'projects', label: 'Flagship builds', theme: 'dark' },
    { id: 'milestones', label: 'Milestones archive', theme: 'parchment' },
    { id: 'hobbies', label: 'Away from the screen', theme: 'parchment' },
  ],

  monitorPanels: {
    applications: {
      title: 'Application tracker',
      subtitle: '2,500+ applications sent from one Dublin desk',
      body: 'Every day followed the same rhythm: six to seven hours of deep study in AI systems, followed by tailoring resumes, shipping client proofs of concept, and tracking applications until the door opened.',
    },
    workflow: {
      title: 'Multi-agent app orchestrator',
      subtitle: 'Routing tasks across Codex, Hermes, and Claude',
      body: 'Pick a real project brief below to step through how my orchestrator breaks down a specification, routes each build step to the right model, verifies behavior, and iterates on failures.',
    },
    voice: {
      title: 'Local AI voice assistant',
      subtitle: 'Running privately on my Dublin desk',
      body: 'When working solo for months behind one door, I built a local voice assistant to announce completed runs and trigger demos aloud. Listen to the actual voice clip recorded from my build.',
    },
  },

  sampleBriefs: [
    {
      label: 'Build a CRM pipeline',
      plan: 'Decompose the brief into contacts, deal stages, activity notes, and an analytics view.',
      route: 'Assign schema generation to Codex, UI scaffolding to Claude, and tool-calling glue to Hermes.',
      verify: 'Run automated checks from creating a contact to moving a deal across pipeline stages.',
      improve: 'Feed any failed assertions back into the orchestrator loop, patch the build, and re-verify.',
    },
    {
      label: 'Build an application tracker',
      plan: 'Break the brief into saved roles, tailored resume versions, interview stages, and follow-up reminders.',
      route: 'Route data modeling to Codex, state transitions to Hermes, and clean interface flows to Claude.',
      verify: 'Test saving a new AI engineering role, updating stage status, and scheduling a follow-up.',
      improve: 'Inspect edge-case failures, refine validation logic, and re-run the end-to-end check.',
    },
    {
      label: 'Build a support dashboard',
      plan: 'Structure the brief into an incoming ticket queue, semantic search filters, and resolution logs.',
      route: 'Pair retrieval indexing via Codex with summarization prompts in Claude and routing hooks in Hermes.',
      verify: 'Verify semantic filtering across open tickets and clean closure through to resolution history.',
      improve: 'Tighten latency on retrieval queries, repair failing filters, and validate every route.',
    },
  ],

  flagshipProjects: [
    {
      id: 'tailorly',
      name: 'Tailorly AI',
      shortLeft: 'TAILORLY',
      shortRight: 'FREE TOOL',
      summary: 'I built Tailorly to automate the repetitive grind of tailoring resumes and tracking applications. The day I landed my AI engineering role at Planet, I made it completely free for the community that stood beside me through the search.',
      impact: '100+ job seekers actively using it for free',
      stack: 'AI Agents, Document Tailoring, Workflow Automation',
      ctaLabel: 'Open Tailorly AI',
      ctaUrl: 'https://tailorlyai.pro/',
      canCelebrate: true,
    },
    {
      id: 'orchestrator',
      name: 'Multi-Agent App Orchestrator',
      shortLeft: 'AGENT',
      shortRight: 'ORCHESTRATOR',
      summary: 'An end-to-end build orchestrator that takes a plain-English brief for an app like a CRM, splits the architecture into tasks, routes across Codex, Hermes, and Claude, tests its own output, and loops until checks pass.',
      impact: 'Presented live at Tech in a Circle, Google HQ Dublin',
      stack: 'Multi-Agent Routing, Codex, Hermes, Claude, Automated Testing',
      ctaLabel: 'Try the workflow demo above',
      ctaUrl: '#room',
      canCelebrate: false,
    },
    {
      id: 'global-rag',
      name: 'Global Client AI & RAG Systems',
      shortLeft: 'CLIENT AI',
      shortRight: 'SYSTEMS',
      summary: 'While searching for my first full-time role in Ireland, I refused to stop shipping. I engineered retrieval-augmented generation pipelines and autonomous AI agents for real business clients across Brazil, Canada, and India.',
      impact: 'Delivered production AI systems across 3 continents',
      stack: 'RAG Pipelines, Vector Retrieval, Custom AI Agents, Python',
      ctaLabel: 'View full portfolio archive',
      ctaUrl: 'https://portlyfolio.site/dhanusharavinda',
      canCelebrate: false,
    },
    {
      id: 'local-voice',
      name: 'Local Voice AI Assistant',
      shortLeft: 'LOCAL',
      shortRight: 'VOICE AI',
      summary: 'A privacy-first local voice assistant running right on my desk setup in Dublin, designed to monitor long agent workflows and prompt demo runs verbally without depending on cloud audio pipelines.',
      impact: 'Zero-cloud local inference with real-time voice triggers',
      stack: 'Local LLMs, Speech Synthesis, Voice Triggering',
      ctaLabel: 'Hear the voice clip in Chapter 4',
      ctaUrl: '#room',
      canCelebrate: false,
    },
  ],

  milestones: [
    {
      title: 'Planet, Galway',
      detail: 'Joined as an AI Engineer, sharing the journey with 55,271 LinkedIn readers',
      meta: 'AI Engineer',
    },
    {
      title: 'Tailorly AI',
      detail: 'Made my job search automation platform free for 100+ community members',
      meta: 'Founder & Builder',
    },
    {
      title: 'Google HQ Dublin',
      detail: 'Presented my multi-agent automation demo live at Tech in a Circle',
      meta: 'Featured Demo',
    },
    {
      title: 'ISAI Ireland & Career Connect',
      detail: 'Brought live client AI demos out of my room into Dublin meetups',
      meta: 'Community Speaker',
    },
    {
      title: 'Global Freelance AI Engineering',
      detail: 'Shipped AI agents and RAG systems for clients in Brazil, Canada, and India',
      meta: '3 Continents',
    },
    {
      title: 'Dublin City University',
      detail: 'Completed M.Sc. in Computing (Data Analytics) in Dublin, Ireland',
      meta: 'M.Sc. Graduate',
    },
  ],

  hobbies: [
    {
      title: 'Gym',
      caption: 'Heavy sets clear the noise after hours of debugging. Progress you can feel in your hands.',
      art: 'media/art/hobby-gym.jpg',
      alt: 'Copperplate woodcut etching of an iron dumbbell with crimson chalk dust',
    },
    {
      title: 'Guitar',
      caption: 'Slowing down to get a chord progression clean teaches the same patience as tuning a model.',
      art: 'media/art/hobby-guitar.jpg',
      alt: 'Copperplate woodcut etching of an acoustic guitar headstock with crimson soundwaves',
    },
    {
      title: 'Dance',
      caption: 'Rhythm, timing, and finally landing a step after ten tries. Energy away from the glow of monitors.',
      art: 'media/art/hobby-dance.jpg',
      alt: 'Copperplate woodcut etching of a dancer mid-spin with flowing crimson ink ribbons',
    },
  ],

  now: nowData,
};
