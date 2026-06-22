export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar_url: string | null;
  created_at: string;
}

export interface Client {
  id: string;
  user_id: string;
  name: string;
  email: string;
  phone: string;
  company_name: string;
  status: 'active' | 'inactive';
  created_at: string;
}

export interface Project {
  id: string;
  user_id: string;
  client_id: string;
  title: string;
  description: string;
  price: number;
  status: 'pending' | 'in_progress' | 'review' | 'done';
  due_date: string;
  created_at: string;
}

export interface Payment {
  id: string;
  project_id: string;
  user_id: string;
  amount: number;
  status: 'paid' | 'unpaid';
  payment_date: string;
}

export interface ActivityLog {
  id: string;
  user_id: string;
  type: 'project_created' | 'project_completed' | 'payment_received' | 'status_updated';
  title: string;
  description: string;
  timestamp: string;
}

export const MOCK_USER: UserProfile = {
  id: 'dodo-user-123',
  name: 'Alex Mercer',
  email: 'alex@dodostudio.com',
  avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
  created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
};

export const MOCK_CLIENTS: Client[] = [
  {
    id: 'client-1',
    user_id: 'dodo-user-123',
    name: 'Sarah Jenkins',
    email: 'sarah@apexmedia.com',
    phone: '+1 (555) 234-5678',
    company_name: 'Apex Media Corp',
    status: 'active',
    created_at: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'client-2',
    user_id: 'dodo-user-123',
    name: 'David Chen',
    email: 'david.c@vortexvlogs.tv',
    phone: '+1 (555) 876-5432',
    company_name: 'Vortex Productions',
    status: 'active',
    created_at: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'client-3',
    user_id: 'dodo-user-123',
    name: 'Elena Rostova',
    email: 'elena@novapower.fit',
    phone: '+49 172 987654',
    company_name: 'Nova Fitness Brands',
    status: 'active',
    created_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'client-4',
    user_id: 'dodo-user-123',
    name: 'Marcus Brody',
    email: 'marcus@retroventures.co',
    phone: '+1 (555) 432-1098',
    company_name: 'Retro Ventures Ltd',
    status: 'inactive',
    created_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
  }
];

export const MOCK_PROJECTS: Project[] = [
  {
    id: 'project-1',
    user_id: 'dodo-user-123',
    client_id: 'client-1',
    title: 'Q3 Product Promo Video',
    description: 'A 60-second high-energy product launch commercial for Apex Media Corp. Includes typography motion graphics and sound design.',
    price: 1500,
    status: 'done',
    due_date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    created_at: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'project-2',
    user_id: 'dodo-user-123',
    client_id: 'client-2',
    title: 'Gaming Channel Intro & Rebrand',
    description: 'Dynamic Intro/Outro templates + 3 transition graphics. Style is cyber-punk/neon theme.',
    price: 850,
    status: 'done',
    due_date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    created_at: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'project-3',
    user_id: 'dodo-user-123',
    client_id: 'client-3',
    title: '15x TikTok Fitness Ads',
    description: 'Editing a batch of 15 short-form reels/TikTok videos from raw gym footage. Captions, zoom effects, and sound design hooks needed.',
    price: 1200,
    status: 'in_progress',
    due_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    created_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'project-4',
    user_id: 'dodo-user-123',
    client_id: 'client-1',
    title: 'Founder Interview & Case Study',
    description: '10-minute cinematic case study video highlighting Apex Media client success. Multi-cam sync and audio cleanup required.',
    price: 2200,
    status: 'review',
    due_date: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'project-5',
    user_id: 'dodo-user-123',
    client_id: 'client-3',
    title: 'Summer Campaign YouTube Vlog',
    description: 'Edits for a 20-minute travel and fitness vlog. Focus on cinematic color grading and smooth transitions.',
    price: 950,
    status: 'pending',
    due_date: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'project-6',
    user_id: 'dodo-user-123',
    client_id: 'client-4',
    title: 'Vintage Documentary Edit',
    description: 'Documentary project using archival footage. Retro soundscapes and historical stock video edits.',
    price: 1800,
    status: 'pending',
    due_date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  }
];

export const MOCK_PAYMENTS: Payment[] = [
  {
    id: 'pay-1',
    project_id: 'project-1',
    user_id: 'dodo-user-123',
    amount: 1500,
    status: 'paid',
    payment_date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'pay-2',
    project_id: 'project-2',
    user_id: 'dodo-user-123',
    amount: 850,
    status: 'paid',
    payment_date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'pay-3',
    project_id: 'project-3',
    user_id: 'dodo-user-123',
    amount: 1200,
    status: 'unpaid',
    payment_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'pay-4',
    project_id: 'project-4',
    user_id: 'dodo-user-123',
    amount: 2200,
    status: 'unpaid',
    payment_date: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'pay-5',
    project_id: 'project-5',
    user_id: 'dodo-user-123',
    amount: 950,
    status: 'unpaid',
    payment_date: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'pay-6',
    project_id: 'project-6',
    user_id: 'dodo-user-123',
    amount: 1800,
    status: 'unpaid',
    payment_date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString()
  }
];

export const MOCK_ACTIVITIES: ActivityLog[] = [
  {
    id: 'act-1',
    user_id: 'dodo-user-123',
    type: 'payment_received',
    title: 'Payment Received',
    description: '$850 received from David Chen for "Gaming Channel Intro & Rebrand"',
    timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'act-2',
    user_id: 'dodo-user-123',
    type: 'project_completed',
    title: 'Project Completed',
    description: 'Alex completed the project "Gaming Channel Intro & Rebrand" for client David Chen',
    timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'act-3',
    user_id: 'dodo-user-123',
    type: 'payment_received',
    title: 'Payment Received',
    description: '$1,500 received from Sarah Jenkins for "Q3 Product Promo Video"',
    timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'act-4',
    user_id: 'dodo-user-123',
    type: 'status_updated',
    title: 'Project Moved to Review',
    description: '"Founder Interview & Case Study" moved to Review column',
    timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'act-5',
    user_id: 'dodo-user-123',
    type: 'project_created',
    title: 'New Project Created',
    description: 'Project "Summer Campaign YouTube Vlog" created for client Elena Rostova',
    timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  }
];
