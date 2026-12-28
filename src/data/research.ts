export const RESEARCH_OVERVIEW = {
  team: 'Team_IdeoVant',
  members: [
    'Ronak Bairagi',
    'Tania Mondal',
    'Anganna Mondal',
    'Anushka Prasad',
    'Debrup Panigrahi',
  ],
  course: 'ESD Design Thinking',
  institution: 'Techno India University',
  organiser: 'TalentFarm / IdeaLabs',
  originalProblem:
    'People in low-income households need to understand which government welfare schemes may apply to them and what to do next, because finding scheme information alone may not resolve uncertainty about eligibility, required documents, verification, or the application process.',
  refinedProblem:
    'Low-income urban residents in Kolkata who hear about welfare schemes through neighbours and local intermediaries need to know early whether a scheme fits their household, whether their documents match, and which office to approach, because uncertainty about eligibility and document or bank-record mismatches often surfaces only after paperwork, fees or a rejection.',
  hmwQuestion:
    'How might we help low-income urban residents in Kolkata find out early whether a scheme fits their household, and know exactly what to fix and where to go next?',
  participants: [
    {
      code: 'Participant A',
      role: 'Primary Persona',
      profile: 'Daily-wage household earner',
      evidence:
        'Heard about a state welfare benefit via neighbours and a forwarded voice note; took a folder of photocopies to a local cyber shop because portal rules in English were hard to verify alone; learned fit only when the form was rejected.',
      notRecorded: 'Age, gender, education, income, household size, exact costs/time.',
    },
    {
      code: 'Participant B',
      role: 'Supporting Evidence',
      profile: 'Homemaker managing household papers',
      evidence:
        'Asked neighbours and queued at a local outreach camp; learned weeks later that an unlinked bank account had stalled the transfer, with no clear office identified to fix the mismatch.',
      notRecorded: 'Kept separate from Participant A; not merged into the primary persona.',
    },
    {
      code: 'Participant C',
      role: 'Supporting Evidence',
      profile: 'Shop worker assisting elderly parents',
      evidence:
        'Searched scheme names on an Android phone after seeing a local camp notice; visited two counters to confirm which papers applied to senior citizens.',
      notRecorded: 'Kept separate from Participant A; post-submission SMS/slip uncertainty was noted across field observations.',
    },
  ],
  painPoints: [
    { id: 'P1', title: 'Eligibility uncertainty', scope: 'Multiple (A & B)', stage: '3 Eligibility; 5 Outcome' },
    { id: 'P2', title: 'Language and information barriers', scope: 'A only', stage: '2 Info search' },
    { id: 'P3', title: 'Document mismatches (name, ration category, bank link)', scope: 'Multiple', stage: '4 Documents & applying' },
    { id: 'P4', title: 'Dependence on intermediaries', scope: 'Multiple (A, B, C)', stage: '1 Awareness; 4 Applying' },
    { id: 'P5', title: 'Unclear application procedure', scope: 'Multiple (B, C)', stage: '4 Applying; 5 Outcome' },
    { id: 'P6', title: 'Uncertain status & correct office', scope: 'Multiple', stage: '5 Outcome' },
    { id: 'P7', title: 'Effort and cost spent early', scope: 'Multiple (A, B)', stage: '4 Documents & applying' },
  ],
  weightedConceptScores: [
    { name: 'Concept A — Guided Digital Discovery', d: 4, f: 3, v: 3, total: 3.45, selected: false },
    { name: 'Concept B — Community-Assisted Guide', d: 4, f: 4, v: 4, total: 4.0, selected: false },
    { name: 'Concept C — Step-by-Step Action Checklist (Sahayata Path)', d: 5, f: 4, v: 4, total: 4.45, selected: true },
  ],
  eightIdeas: [
    { id: 3, name: 'Step-by-Step Action Checklist', origin: 'Early Concept C', total: 25, rank: '1 (Selected)' },
    { id: 1, name: 'Guided Digital Discovery', origin: 'Early Concept A', total: 22, rank: '2=' },
    { id: 2, name: 'Community-Assisted Guide', origin: 'Early Concept B', total: 22, rank: '2=' },
    { id: 4, name: 'Bengali Voice-Note Checker', origin: 'New Idea', total: 20, rank: '4=' },
    { id: 6, name: 'Camp Pre-Check Desk', origin: 'New Idea', total: 20, rank: '4=' },
    { id: 8, name: 'Scheme-Ready Folder', origin: 'New Idea', total: 20, rank: '4=' },
    { id: 7, name: 'SMS and Slip Decoder', origin: 'New Idea', total: 19, rank: '7' },
    { id: 5, name: 'Document Match Photo Check', origin: 'New Idea', total: 17, rank: '8' },
  ],
  sixStages: [
    { step: 1, title: 'Identify', desc: 'Pick a scheme heard from a notice, camp, or voice note and verify its official source.' },
    { step: 2, title: 'Fit check', desc: 'Answer a few plain-language questions to see MAY FIT, CHECK ONE MORE CONDITION, or NOT ENOUGH INFORMATION.' },
    { step: 3, title: 'Documents', desc: 'Compare name spellings, ration categories, and Aadhaar–bank seeding before paying for photocopies.' },
    { step: 4, title: 'Place', desc: 'Check the verified official portal/helpline and prepare questions to ask at the office.' },
    { step: 5, title: 'Apply', desc: 'Apply only via official channels and retain your acknowledgement slip and SMS alerts.' },
    { step: 6, title: 'Follow up', desc: 'Record your date and status privately, and know the official route if stalled.' },
  ],
  limitations: [
    'Based on 3 permission-based interviews in limited Kolkata settings — not statistically representative.',
    'Quotations in the source reports carry [confirm: original or translated] and are not presented here as verified verbatim quotes.',
    'Emotions beyond documented confusion/uncertainty are hypotheses awaiting validation.',
    'Concept scores (25/30 and 4.45/5) are team preliminary judgements, not measured user outcomes.',
    'Demo dataset records are curated from public official portals — not live government API feeds.',
    'Translations in Bengali and Hindi are explanatory guides and must be confirmed against official government wording.',
  ],
  validationPlan: [
    'Conduct short task sessions with residents who recently explored schemes and local helpers / cyber-shop operators.',
    'Use informed permission with zero sensitive identifiers (no Aadhaar, bank details, or photos).',
    'Observe where users pause, which words confuse, and whether they distinguish "may fit" from official approval.',
    'Test both the digital interactive flow and the one-page printed checklist (including Community Helper Mode).',
  ],
};
