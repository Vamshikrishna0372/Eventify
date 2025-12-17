import { Calendar, Search, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

interface EmptyStateProps {
  type: 'no-events' | 'no-results' | 'no-rsvps' | 'no-created';
}

export function EmptyState({ type }: EmptyStateProps) {
  const content = {
    'no-events': {
      icon: Calendar,
      title: 'No events yet',
      description: 'Be the first to create an event and bring your community together!',
      action: {
        label: 'Create Event',
        href: '/create-event',
      },
    },
    'no-results': {
      icon: Search,
      title: 'No events found',
      description: 'Try adjusting your search or filters to find what you\'re looking for.',
      action: null,
    },
    'no-rsvps': {
      icon: Calendar,
      title: 'No RSVPs yet',
      description: 'Browse events and join ones that interest you!',
      action: {
        label: 'Browse Events',
        href: '/events',
      },
    },
    'no-created': {
      icon: Plus,
      title: 'No events created',
      description: 'Start hosting your own events and build your community.',
      action: {
        label: 'Create Your First Event',
        href: '/create-event',
      },
    },
  };

  const { icon: Icon, title, description, action } = content[type];

  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-6">
        <Icon className="w-10 h-10 text-muted-foreground" />
      </div>
      <h3 className="text-xl font-semibold text-foreground mb-2">{title}</h3>
      <p className="text-muted-foreground max-w-sm mb-6">{description}</p>
      {action && (
        <Button asChild>
          <Link to={action.href}>{action.label}</Link>
        </Button>
      )}
    </div>
  );
}
