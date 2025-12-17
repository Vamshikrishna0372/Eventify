import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Calendar, MapPin, Users, Clock, User, ArrowLeft, 
  Edit, Trash2, Share2, CheckCircle, XCircle, Loader2 
} from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { useAuth } from '@/context/AuthContext';
import api from "@/lib/axios"; 
import { Event } from '@/types';
import { useToast } from '@/hooks/use-toast';

export default function EventDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  
  const [event, setEvent] = useState<Event | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRSVPLoading, setIsRSVPLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  /* -------------------------------------------------------------------------- */
  /* ✅ HELPER VARIABLES & LOGIC                                                */
  /* -------------------------------------------------------------------------- */
  
  // Check if the current user is the creator
  const isCreator = (() => {
    if (!event || !user) return false;
    const eventCreatorId = typeof event.createdBy === 'object' && event.createdBy !== null
      ? (event.createdBy as any)._id || (event.createdBy as any).id
      : event.createdBy;
    const currentUserId = user.id || (user as any)._id;
    return String(eventCreatorId) === String(currentUserId);
  })();

  // 
  // ✅ FIX: Robust Logic to check if User is in Attendees list
  // Handles both populated objects ({_id: '...', name: '...'}) and simple strings ('...')
  const hasRSVPd = (() => {
    if (!event || !user || !event.attendees) return false;
    
    return event.attendees.some((a: any) => {
      const attendeeId = typeof a === 'object' ? a._id || a.id : a;
      const currentUserId = user.id || (user as any)._id;
      return String(attendeeId) === String(currentUserId);
    });
  })();

  const isFull = event ? (event.attendees?.length || 0) >= event.capacity : false;
  const isPast = event ? new Date(event.dateTime) < new Date() : false;
  
  const fillPercentage = event && event.capacity > 0 
    ? ((event.attendees?.length || 0) / event.capacity) * 100 
    : 0;

  // 1. Fetch Event Data (Re-used for updates)
  const fetchEventData = async () => {
    if (!id) return;
    try {
      const { data } = await api.get(`/events/${id}`);
      if (data) setEvent(data);
    } catch (error) {
      console.error('Failed to load event:', error);
    }
  };

  // Initial Load
  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      await fetchEventData();
      setIsLoading(false);
    };
    init();
  }, [id]);

  /* -------------------------------------------------------------------------- */
  /* ✅ FIXED RSVP HANDLER (Reloads Data for Accuracy)                          */
  /* -------------------------------------------------------------------------- */
  const handleRSVP = async () => {
    if (!isAuthenticated) {
      navigate('/auth?mode=login');
      return;
    }
    if (!event || !user) return;

    setIsRSVPLoading(true);
    try {
      if (hasRSVPd) {
        // Cancel RSVP
        await api.delete(`/rsvps/${event._id || event.id}`);
        toast({ title: 'RSVP Cancelled', description: 'You have cancelled your RSVP.' });
      } else {
        // Join Event
        await api.post(`/rsvps/${event._id || event.id}`);
        toast({ title: 'RSVP Confirmed!', description: 'You have joined the event.' });
      }
      
      // ✅ VITAL FIX: Re-fetch event data to get the updated attendees list from server
      // This ensures the count and "hasRSVPd" status are 100% correct.
      await fetchEventData();

    } catch (error: any) {
      const msg = error.response?.data?.message || 'Something went wrong.';
      toast({ title: 'Error', description: msg, variant: 'destructive' });
    } finally {
      setIsRSVPLoading(false);
    }
  };

  // 3. Handle Delete
  const handleDelete = async () => {
    if (!event) return;
    setIsDeleting(true);
    try {
      await api.delete(`/events/${event._id || event.id}`);
      toast({ title: 'Event Deleted', description: 'Your event has been deleted.' });
      navigate('/dashboard');
    } catch (error: any) {
      toast({ title: 'Error', description: 'Failed to delete event.', variant: 'destructive' });
    } finally {
      setIsDeleting(false);
    }
  };

  /* -------------------------------------------------------------------------- */
  /* FORMATTERS                                                                 */
  /* -------------------------------------------------------------------------- */
  const formatDate = (date: Date | string) => {
    if (!date) return 'TBA';
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    });
  };

  const formatTime = (date: Date | string) => {
    if (!date) return 'TBA';
    return new Date(date).toLocaleTimeString('en-US', {
      hour: 'numeric', minute: '2-digit', hour12: true,
    });
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="min-h-screen gradient-hero">
          <div className="container-custom py-8">
            <Skeleton className="h-[400px] w-full rounded-2xl mb-8" />
            <Skeleton className="h-12 w-2/3 mb-4" />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
              <div className="lg:col-span-2 space-y-4">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
              </div>
              <Skeleton className="h-[300px] rounded-2xl" />
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!event) return null;

  return (
    <Layout>
      <div className="min-h-screen gradient-hero">
        {/* Hero Section */}
        <div className="relative h-[400px] sm:h-[500px] overflow-hidden">
          <img
            src={event.image || "https://images.unsplash.com/photo-1540575467063-178a50c2df87"}
            alt={event.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
          
          <Button
            variant="ghost"
            size="sm"
            className="absolute top-24 left-4 sm:left-8 bg-black/20 hover:bg-black/40 text-white backdrop-blur-md border-none"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>

          <div className="absolute top-24 right-4 sm:right-8 flex gap-2">
            {isPast && <Badge variant="secondary" className="text-sm">Past Event</Badge>}
            {isFull && !isPast && <Badge variant="destructive" className="text-sm">Sold Out</Badge>}
          </div>
        </div>

        <div className="container-custom -mt-32 relative z-10 pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* LEFT COLUMN: Details */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-2"
            >
              <div className="mb-6">
                <Badge className="mb-4 capitalize">{event.category}</Badge>
                <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
                  {event.title}
                </h1>
                <p className="flex items-center gap-2 text-muted-foreground">
                  <User className="w-4 h-4" />
                  Organized by <span className="font-medium text-foreground">
                    {typeof event.createdBy === 'object' && event.createdBy !== null 
                      ? (event.createdBy as any).name 
                      : 'Organizer'}
                  </span>
                </p>
              </div>

              <div className="bg-card rounded-2xl border border-border p-6 mb-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Calendar className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Date</p>
                      <p className="font-medium text-foreground">{formatDate(event.dateTime)}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Clock className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Time</p>
                      <p className="font-medium text-foreground">{formatTime(event.dateTime)}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 sm:col-span-2">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <MapPin className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Location</p>
                      <p className="font-medium text-foreground">{event.location}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-card rounded-2xl border border-border p-6">
                <h2 className="text-xl font-semibold text-foreground mb-4">About This Event</h2>
                <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                  {event.description}
                </p>
              </div>

              {/* ACTION BUTTONS: Only show if isCreator is TRUE */}
              {isCreator && (
                <div className="flex gap-4 mt-6">
                  <Button variant="outline" asChild>
                    <Link to={`/edit-event/${event._id || event.id}`}>
                      <Edit className="w-4 h-4 mr-2" />
                      Edit Event
                    </Link>
                  </Button>
                  
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive" disabled={isDeleting}>
                        {isDeleting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Trash2 className="w-4 h-4 mr-2" />}
                        Delete Event
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Event</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to delete this event? This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              )}
            </motion.div>

            {/* RIGHT COLUMN: RSVP Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <div className="bg-card rounded-2xl border border-border p-6 sticky top-24 shadow-lg">
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2 text-foreground">
                      <Users className="w-5 h-5" />
                      <span className="font-medium">
                        {event.attendees ? event.attendees.length : 0} / {event.capacity}
                      </span>
                    </div>
                    <span className={`text-sm font-medium ${isFull ? 'text-destructive' : 'text-success'}`}>
                      {isFull ? 'Full' : `${event.capacity - (event.attendees?.length || 0)} spots left`}
                    </span>
                  </div>
                  <Progress value={fillPercentage} className="h-3" />
                </div>

                {/* RSVP BUTTON: Show for everyone if event is active */}
                {!isPast && (
                  <Button
                    className="w-full mb-4"
                    size="lg"
                    variant={hasRSVPd ? 'outline' : isFull ? 'secondary' : 'default'}
                    disabled={isRSVPLoading || (isFull && !hasRSVPd)} 
                    onClick={handleRSVP}
                  >
                    {isRSVPLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 
                     hasRSVPd ? <><XCircle className="w-5 h-5 mr-2" /> Cancel RSVP</> :
                     isFull ? 'Event Full' : <><CheckCircle className="w-5 h-5 mr-2" /> Join Event</>}
                  </Button>
                )}

                {isPast && <p className="text-center text-muted-foreground text-sm mb-4">Event has ended</p>}
                
                {isCreator && (
                  <p className="text-center text-muted-foreground text-sm mb-4 italic">
                    You are the organizer of this event
                  </p>
                )}

                {hasRSVPd && !isPast && (
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-green-500/10 text-green-600 mb-4">
                    <CheckCircle className="w-5 h-5" />
                    <span className="text-sm font-medium">You're attending!</span>
                  </div>
                )}

                <Button
                  variant="ghost"
                  className="w-full"
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.href);
                    toast({ title: 'Link Copied', description: 'Event link copied.' });
                  }}
                >
                  <Share2 className="w-4 h-4 mr-2" />
                  Share Event
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </Layout>
  );
}