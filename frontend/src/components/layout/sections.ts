import { CalendarCheck, CheckSquare, Sprout, Wallet, Gift } from 'lucide-react';

// The five areas of the app. `tabs` are the screens inside an area.
export const sections = [
  { label: 'Today', icon: CalendarCheck, tabs: [{ to: '/today', label: 'Today' }] },
  { label: 'Quests', icon: CheckSquare, tabs: [{ to: '/tasks', label: 'Tasks' }, { to: '/habits', label: 'Habits' }, { to: '/projects', label: 'Projects' }, { to: '/more/calendar', label: 'Calendar' }] },
  { label: 'Grow', icon: Sprout, tabs: [{ to: '/goals', label: 'Goals' }, { to: '/health', label: 'Health' }, { to: '/education', label: 'Learning' }, { to: '/reviews', label: 'Reviews' }, { to: '/more/insights', label: 'Insights' }] },
  { label: 'Money', icon: Wallet, tabs: [{ to: '/finance', label: 'Finance' }] },
  { label: 'Rewards', icon: Gift, tabs: [{ to: '/rewards', label: 'Wallet' }, { to: '/more/bucket-list', label: 'Bucket List' }] },
];

export const sectionFor = (pathname: string) =>
  sections.find((s) => s.tabs.some((t) => pathname.startsWith(t.to)));
