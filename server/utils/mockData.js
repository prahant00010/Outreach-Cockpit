export const mockCompanies = [
  { oceanId: 'co_1', name: 'Stripe, Inc.', website: 'stripe.com', industry: 'Fintech', location: 'San Francisco, CA', employeeCount: 8500 },
  { oceanId: 'co_2', name: 'Scale AI', website: 'scale.com', industry: 'Artificial Intelligence', location: 'San Francisco, CA', employeeCount: 1200 },
  { oceanId: 'co_3', name: 'Linear', website: 'linear.app', industry: 'Software Development', location: 'Remote', employeeCount: 150 },
  { oceanId: 'co_4', name: 'Retool', website: 'retool.com', industry: 'SaaS', location: 'San Francisco, CA', employeeCount: 450 },
  { oceanId: 'co_5', name: 'Figma', website: 'figma.com', industry: 'Design software', location: 'San Francisco, CA', employeeCount: 1500 },
  { oceanId: 'co_6', name: 'Vercel', website: 'vercel.com', industry: 'Cloud Computing', location: 'New York, NY', employeeCount: 500 },
  { oceanId: 'co_7', name: 'Datadog', website: 'datadoghq.com', industry: 'Cybersecurity', location: 'New York, NY', employeeCount: 4000 },
  { oceanId: 'co_8', name: 'Webflow', website: 'webflow.com', industry: 'Design software', location: 'San Francisco, CA', employeeCount: 600 }
];

export const mockContacts = {
  'stripe.com': [
    { name: 'John Collison', designation: 'Co-Founder & President', email: 'john.collison@stripe.com', prospeoId: 'pr_1' },
    { name: 'David Singleton', designation: 'Chief Technology Officer', email: 'david.singleton@stripe.com', prospeoId: 'pr_2' }
  ],
  'scale.com': [
    { name: 'Alexandr Wang', designation: 'CEO & Founder', email: 'alex@scale.com', prospeoId: 'pr_3' },
    { name: 'Brad Lightcap', designation: 'Chief Operating Officer', email: 'brad@scale.com', prospeoId: 'pr_4' }
  ],
  'linear.app': [
    { name: 'Karri Saarinen', designation: 'CEO & Co-founder', email: 'karri@linear.app', prospeoId: 'pr_5' },
    { name: 'Tuomas Artman', designation: 'CTO & Co-founder', email: 'tuomas@linear.app', prospeoId: 'pr_6' }
  ],
  'retool.com': [
    { name: 'David Hsu', designation: 'CEO & Founder', email: 'david.hsu@retool.com', prospeoId: 'pr_7' }
  ],
  'figma.com': [
    { name: 'Dylan Field', designation: 'CEO & Co-Founder', email: 'dylan.field@figma.com', prospeoId: 'pr_8' }
  ],
  'vercel.com': [
    { name: 'Guillermo Rauch', designation: 'CEO & Founder', email: 'guillermo@vercel.com', prospeoId: 'pr_9' },
    { name: 'Lee Robinson', designation: 'VP of Developer Experience', email: 'lee.robinson@vercel.com', prospeoId: 'pr_10' }
  ]
};

export const generateMockContacts = (companyName, domain) => {
  const cleanDomain = domain ? domain.toLowerCase().replace('https://', '').replace('http://', '').split('/')[0] : 'company.com';
  if (mockContacts[cleanDomain]) {
    return mockContacts[cleanDomain];
  }
  
  return [
    {
      name: `Sarah Jenkins`,
      designation: 'VP of Engineering',
      email: `sarah.j@${cleanDomain}`,
      prospeoId: `pr_gen_1_${Date.now()}`
    },
    {
      name: `Michael Carter`,
      designation: 'Head of Growth',
      email: `m.carter@${cleanDomain}`,
      prospeoId: `pr_gen_2_${Date.now()}`
    }
  ];
};

export const mockEmailBody = (recipientName, designation, companyName, offering) => {
  return `Subject: Partnership Proposal for ${companyName} - Scaling Engineering Team

Hi ${recipientName},

I hope this email finds you well. I've been following ${companyName}'s impressive growth in the industry, particularly your work as ${designation}.

I wanted to reach out because we offer a service that helps companies like yours streamline operations: ${offering}.

Would you be open to a brief 10-minute call next Tuesday at 10 AM to see if there's a potential fit?

Best regards,
Outreach Manager
`;
};
