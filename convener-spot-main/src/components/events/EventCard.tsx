import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, MapPin, Users, Clock } from 'lucide-react';
import { Event } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

interface EventCardProps {
  event: Event;
  index?: number;
}

export function EventCard({ event, index = 0 }: EventCardProps) {
  // ✅ FIX: Calculate safely to prevent crash if attendees is undefined
  const attendeeCount = event.attendees ? event.attendees.length : 0;
  
  const isFull = attendeeCount >= event.capacity;
  const fillPercentage = (attendeeCount / event.capacity) * 100;
  
  // Safe date check
  const isPast = event.dateTime ? new Date(event.dateTime) < new Date() : false;

  const formatDate = (date: Date | string) => {
    if (!date) return 'TBA';
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  const formatTime = (date: Date | string) => {
    if (!date) return 'TBA';
    return new Date(date).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const categoryColors: Record<string, string> = {
    workshop: 'bg-primary/10 text-primary border-primary/20',
    seminar: 'bg-success/10 text-success border-success/20',
    meetup: 'bg-accent/10 text-accent border-accent/20',
    conference: 'bg-warning/10 text-warning border-warning/20',
    webinar: 'bg-destructive/10 text-destructive border-destructive/20',
    social: 'bg-muted-foreground/10 text-muted-foreground border-muted-foreground/20',
    other: 'bg-muted text-muted-foreground border-border',
  };

  // Safe category access
  const categoryColor = event.category ? categoryColors[event.category] : categoryColors['other'];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
    >
      {/* Use _id because MongoDB uses _id, but frontend type might expect id */}
      <Link to={`/events/${event._id || event.id}`}>
        <article className="group bg-card rounded-2xl overflow-hidden border border-border card-hover h-full flex flex-col">
          {/* Image */}
          <div className="relative h-48 overflow-hidden shrink-0">
            <img
              src={event.image || "https://images.unsplash.com/photo-1540575467063-178a50c2df87"}
              alt={event.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 to-transparent" />
            
            {/* Date Badge */}
            {event.dateTime && (
              <div className="absolute top-4 left-4 bg-card/90 backdrop-blur-sm rounded-lg px-3 py-2 text-center">
                <span className="text-xs font-semibold text-primary block uppercase">
                  {new Date(event.dateTime).toLocaleDateString('en-US', { month: 'short' })}
                </span>
                <span className="text-xl font-bold text-foreground">
                  {new Date(event.dateTime).getDate()}
                </span>
              </div>
            )}

            {/* Status Badges */}
            <div className="absolute top-4 right-4 flex flex-col gap-2">
              {isPast && (
                <Badge variant="secondary" className="text-xs">Past Event</Badge>
              )}
              {isFull && !isPast && (
                <Badge variant="destructive" className="text-xs">Sold Out</Badge>
              )}
            </div>

            {/* Category */}
            <div className="absolute bottom-4 left-4">
              <Badge className={`text-xs capitalize ${categoryColor}`}>
                {event.category || 'Event'}
              </Badge>
            </div>
          </div>

          {/* Content */}
          <div className="p-5 flex-1 flex flex-col">
            <h3 className="text-lg font-semibold text-foreground mb-2 line-clamp-2 group-hover:text-primary transition-colors">
              {event.title}
            </h3>

            <div className="space-y-2 mb-4 flex-1">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="w-4 h-4 flex-shrink-0" />
                <span>{formatDate(event.dateTime)} at {formatTime(event.dateTime)}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="w-4 h-4 flex-shrink-0" />
                <span className="truncate line-clamp-1">{event.location}</span>
              </div>
            </div>

            {/* Capacity Bar */}
            <div className="space-y-2 mt-auto">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Users className="w-4 h-4" />
                  {/* ✅ FIX: Use the safe variable here */}
                  <span>{attendeeCount} / {event.capacity}</span>
                </div>
                <span className={`text-xs font-medium ${isFull ? 'text-destructive' : 'text-success'}`}>
                  {isFull ? 'Full' : `${event.capacity - attendeeCount} spots left`}
                </span>
              </div>
              <Progress 
                value={isNaN(fillPercentage) ? 0 : fillPercentage} 
                className="h-2" 
              />
            </div>
          </div>
        </article>
      </Link>
    </motion.div>
  );
}