// Toggle unfinished sections here. Flip blog to true once real articles replace data/posts.ts.
export const features = {
  blog: false,
}
export const nav = ['Home', 'Services', 'Approach', 'Solutions', 'About', 'Contact']
export const hero = {
  label: 'Your digital engineering partner',
  title: ['We build your', 'Digital advantage.'],
  intro:
    'Websites, applications and AI-powered solutions built by a team that works as an extension of yours.',
  consult: 'Let’s Talk',
  start: 'Start Your Project',
  see: 'Explore Our Approach',
}
export const way = {
  label: 'The WebSpaced way',
  title: ['Not an agency.', 'Your extended technology team.'],
  body: 'We work alongside your people, understand your goals and become part of your digital journey.',
  client: 'Your team',
  us: 'WebSpaced',
}
export const services = [
  {
    slug: 'web-development',
    title: 'Web Development',
    body: 'Modern websites, web applications and scalable digital platforms.',
    features: [
      'Responsive websites',
      'Content management',
      'E-commerce integrations',
      'Technical SEO',
    ],
    embed:
      'We build pages with your marketing team and teach editors how to publish independently.',
  },
  {
    slug: 'app-development',
    title: 'App Development',
    body: 'Mobile applications designed around usability, performance and growth.',
    features: ['iOS and Android', 'Interactive prototypes', 'Offline workflows', 'Store releases'],
    embed: 'Our developers join your sprint and review working builds with your product lead.',
  },
  {
    slug: 'ai-automation',
    title: 'AI Automation',
    body: 'Intelligent workflows, AI integrations and automation solutions.',
    features: [
      'Document processing',
      'Knowledge assistants',
      'Workflow integrations',
      'Human review queues',
    ],
    embed: 'We map exceptions with your operators and test against examples they select.',
  },
  {
    slug: 'custom-software',
    title: 'Custom Software',
    body: 'Purpose-built software and digital systems.',
    features: ['Internal dashboards', 'API development', 'Data migration', 'Cloud architecture'],
    embed: 'We pair with your existing engineers on architecture, reviews and releases.',
  },
]

export const tech = [
  'React',
  'Next.js',
  'TypeScript',
  'Node.js',
  'Python',
  'Flutter',
  'React Native',
  'OpenAI',
  'TensorFlow',
  'AWS',
  'PostgreSQL',
  'Docker',
]
export const comparison = [
  [
    'Traditional agency',
    'Separate teams',
    'Communication gaps',
    'Slow handoffs',
    'Disconnected workflows',
  ],
  ['WebSpaced', 'Shared goals', 'Shared workflows', 'Direct collaboration', 'Shared ownership'],
]
export const benefits = [
  'Faster decisions',
  'Better collaboration',
  'Shared ownership',
  'Flexible scaling',
]
export const models = [
  ['Embedded Team', 'Our engineers integrate directly into your existing team.'],
  ['Project Partnership', 'We collaborate with you to deliver a defined digital solution.'],
  ['Dedicated Squad', 'A cross-functional team works continuously on your product.'],
]
export const steps = [
  ['Discover', 'Understand the business, users and requirements.'],
  ['Design', 'Define the experience and technical direction.'],
  ['Develop', 'Build and refine the solution.'],
  ['Deploy', 'Test and launch the product.'],
  ['Support', 'Maintain and improve the solution.'],
]
export const reasons = [
  [
    'Embedded collaboration',
    'Our designers and engineers join your planning sessions and work from your backlog.',
  ],
  ['Performance-first development', 'We set page weight and loading targets before building.'],
  ['Secure engineering', 'We validate inputs and limit access to sensitive data.'],
  ['SEO-ready websites', 'Clear page structure helps search engines understand your content.'],
  ['Mobile-first experiences', 'We test key tasks on small screens and slower networks.'],
  ['Scalable architecture', 'We plan around your busiest workflows and expected growth.'],
  ['AI-enabled workflows', 'We automate routine steps and keep a person in charge of exceptions.'],
]
export const solutions = [
  'Business websites',
  'E-commerce platforms',
  'Mobile applications',
  'SaaS products',
  'AI-powered systems',
  'Business dashboards',
]
export const story = {
  title: 'Built on collaboration. Driven by innovation.',
  body: 'WebSpaced is a focused team of developers and designers building useful digital products. We work with the people closest to the problem, test ideas early and share decisions as we build.',
  mission: 'To be the team behind your team.',
  values: ['Partnership', 'Transparency', 'Craft', 'Ownership'],
}
// PLACEHOLDER answers. Confirm service and ownership terms before launch.
export const faq = [
  [
    'How does working with WebSpaced work?',
    'We start with a conversation about your goals, agree on scope and share working versions for your feedback.',
  ],
  [
    'Do you integrate with our existing team?',
    'Yes. We can join your planning meetings and work in your existing design, chat and development tools.',
  ],
  [
    'What services do you offer?',
    'We build websites, mobile apps, AI automations and custom business software.',
  ],
  [
    'How do you determine pricing and timelines?',
    'We review features, integrations and team availability with you before proposing a timeline and cost.',
  ],
  [
    'Who owns the source code?',
    'We agree on ownership in writing before work starts. Our proposed terms transfer custom code to you after payment. Third-party licenses still apply.',
  ],
  [
    'What happens after launch?',
    'We can agree on monitoring, maintenance and improvements before your release.',
  ],
  [
    'Can you work with our existing developers?',
    'Yes. We can pair with your engineers, review pull requests and document changes directly in your repository.',
  ],
]
export const campaign = {
  status: 'Building what’s next.',
  label: 'Engagement models',
  concepts: 'Concepts for your next product',
  title: ['Your next big idea', 'starts with a conversation.'],
  subtitle: 'Let’s build something meaningful together.',
  action: 'Start a Conversation',
}
// Startup contact details. Add social profile URLs when live (blank links stay hidden).
export const contact = {
  title: ['Let’s build your', 'digital advantage.'],
  intro: 'Tell us what you’re working on. Let’s explore how we can make it happen.',
  email: 'webspaced.work@gmail.com',
  phones: ['+91 98435 82000', '+91 63826 26476'],
  location: 'Coimbatore, India',
  hours: 'Mon–Fri, 9 am–6 pm IST',
  socials: { LinkedIn: '', GitHub: '', Instagram: '', X: '' },
  fields: {
    name: 'Full name',
    email: 'Email',
    phone: 'Phone',
    company: 'Company',
    service: 'Service interested in',
    engagement: 'Preferred engagement model',
    budget: 'Budget range',
    details: 'Project details',
  },
  choose: 'Choose an option',
  busy: 'Sending…',
  optional: 'optional',
  options: {
    service: [...services.map((s) => s.title), 'Other'],
    engagement: [...models.map((m) => m[0]), 'Not sure yet'],
    budget: ['Under ₹50,000', '₹50,000–₹2 lakh', '₹2–5 lakh', 'Above ₹5 lakh', 'Let’s discuss'],
  },
  send: 'Send Enquiry',
  success: 'Thanks! Your enquiry has reached our team.',
  failure: 'We couldn’t send this right now. Please try again later.',
  subscribe: 'Join our newsletter',
  subscribed: 'Thanks for signing up.',
}
export const copy = {
  services: 'Everything you need to build what’s next.',
  serviceLabel: 'What we do',
  whyLabel: 'Why work with us',
  why: ['Good technology.', 'Thoughtfully built.'],
  processLabel: 'Our process',
  process: 'From first idea to launch.',
  solutions: 'Solutions we build',
  about: 'About WebSpaced',
  mission: 'Our mission',
  models: 'Different ways to work together.',
  faq: 'Frequently asked questions',
  more: 'Learn more',
  contact: 'Contact us',
  invite: 'Bring your idea to the table. We’ll work through the first steps with you.',
  footer: '© 2026 WebSpaced. All rights reserved.',
  privacy: 'Privacy policy',
  terms: 'Terms',
  blog: 'Engineering notes',
  missing: 'This page has moved or doesn’t exist.',
  consent: 'Allow Plausible analytics to help us understand how visitors use this site?',
  accept: 'Allow',
  decline: 'Decline',
}
// Review legal drafts with your advisor as your business entity and contracts evolve.
export const legal = {
  'privacy-policy': [
    copy.privacy,
    'Effective December 2026. WebSpaced uses the information you submit through our forms to respond to enquiries and handle newsletter requests.',
    'Submitted details are recorded in Google Sheets and delivered to our team via Google Mail (or our configured email provider, such as Resend, when enabled). Our hosting provider processes standard connection logs for site delivery, security, and abuse prevention.',
    'Your browser stores theme and analytics consent preferences locally. Optional analytics loads only after you consent, and you can change your choice in the footer.',
    'To ask about your data, request deletion, or unsubscribe from updates, email us at webspaced.work@gmail.com.',
  ],
  terms: [
    copy.terms,
    'Effective December 2026. This website describes WebSpaced’s capabilities and engagement models. A separate written agreement defines the scope, timeline, fees, intellectual property ownership, and post-launch support for each client project.',
    'Please use this site lawfully and do not submit passwords, confidential business records, or sensitive personal data through the contact form.',
    'For questions regarding these terms, contact webspaced.work@gmail.com.',
  ],
}
