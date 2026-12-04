import {
  Activity,
  Baby,
  BookOpen,
  ClipboardList,
  HeartPulse,
  Pill,
  Wind,
} from 'lucide-react';

interface TopicIconProps {
  icon: string;
  className?: string;
}

export function TopicIcon({ icon, className = 'h-5 w-5' }: TopicIconProps) {
  switch (icon) {
    case 'heart-pulse':
      return <HeartPulse className={className} aria-hidden="true" />;
    case 'pill':
      return <Pill className={className} aria-hidden="true" />;
    case 'clipboard-list':
      return <ClipboardList className={className} aria-hidden="true" />;
    case 'wind':
      return <Wind className={className} aria-hidden="true" />;
    case 'activity':
      return <Activity className={className} aria-hidden="true" />;
    case 'baby':
      return <Baby className={className} aria-hidden="true" />;
    default:
      return <BookOpen className={className} aria-hidden="true" />;
  }
}
