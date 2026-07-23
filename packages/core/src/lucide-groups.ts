// The single source of truth for the curated Lucide set: a bounded, scannable palette (not the
// whole Lucide library) organised into named sections the picker renders as headers. Names only —
// each framework adapter turns a name into its own icon component via `slugOf` (see ./lucide.ts).
// Grow a section's list to extend the palette. Every name here is the PascalCase of its Lucide
// slug, except where ./lucide.ts records an explicit override (e.g. Building → building-2).

export type LucideGroupNames = { label: string; names: string[] };

export const LUCIDE_GROUP_NAMES: LucideGroupNames[] = [
  {
    label: 'Work & structure',
    names: [
      'Folder', 'FolderOpen', 'LayoutDashboard', 'Layers', 'Boxes', 'Package', 'Archive', 'Inbox',
      'Briefcase', 'Workflow', 'Kanban', 'ListTodo', 'Clipboard', 'BookOpen', 'Target', 'Milestone',
      'Flag', 'Rocket', 'Trophy', 'Sparkles', 'Star', 'Bookmark', 'Pin', 'Tag', 'Hash',
    ],
  },
  {
    label: 'Finance & accounting',
    names: [
      'Calculator', 'Receipt', 'ReceiptText', 'Banknote', 'Coins', 'DollarSign', 'CircleDollarSign',
      'CreditCard', 'Wallet', 'PiggyBank', 'HandCoins', 'Landmark', 'Vault', 'Percent', 'Scale',
      'Gavel',
    ],
  },
  {
    label: 'Data & analytics',
    names: [
      'ChartLine', 'ChartColumn', 'ChartArea', 'ChartPie', 'TrendingUp', 'TrendingDown', 'Activity',
      'Gauge', 'Table', 'Database', 'Server', 'HardDrive', 'Network', 'Cloud',
    ],
  },
  {
    label: 'Engineering',
    names: [
      'GitBranch', 'GitMerge', 'GitPullRequest', 'Code', 'FileCode', 'Braces', 'Terminal', 'Cpu',
      'Container', 'Webhook', 'Bot', 'Bug', 'Wrench', 'Hammer', 'Puzzle', 'FlaskConical', 'Settings',
      'Cog', 'Shield', 'Lock', 'Key', 'Zap',
    ],
  },
  {
    label: 'People & comms',
    names: [
      'Users', 'User', 'UserPlus', 'Mail', 'AtSign', 'MessageSquare', 'Megaphone', 'Bell', 'Phone',
    ],
  },
  {
    label: 'Places & things',
    names: [
      'Building', 'House', 'Factory', 'Warehouse', 'Store', 'Globe', 'Map', 'MapPin', 'Compass',
      'Anchor', 'Truck', 'ShoppingCart', 'Gift', 'Coffee', 'Lightbulb',
    ],
  },
  {
    label: 'Media & time',
    names: [
      'FileText', 'Image', 'Camera', 'Video', 'Music', 'Palette', 'Calendar', 'Clock', 'Timer',
      'Link', 'CircleCheck', 'Heart',
    ],
  },
  {
    label: 'Status & signals',
    names: [
      'CircleCheckBig', 'CircleX', 'CircleAlert', 'CircleDot', 'CirclePause', 'CirclePlay',
      'CircleStop', 'BadgeCheck', 'ShieldCheck', 'ShieldAlert', 'TriangleAlert', 'OctagonAlert',
      'Siren', 'Ban', 'Hourglass', 'LoaderCircle', 'RefreshCw', 'ThumbsUp', 'ThumbsDown', 'Eye',
      'EyeOff',
    ],
  },
];
