import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Calendar, Plus, Ticket, LayoutGrid, Loader2, MapPin, Users, ArrowRight } from "lucide-react";

import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { useAuth } from "@/context/AuthContext";
import api from "@/lib/axios"; // ✅ Direct Link to Backend
import { Event } from "@/types";

export default function Dashboard() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [createdEvents, setCreatedEvents] = useState<Event[]>([]);
  const [rsvpEvents, setRsvpEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"created" | "rsvps">("created");

  // 1. Redirect ONLY after auth loading is finished
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate("/auth?mode=login");
    }
  }, [authLoading, isAuthenticated, navigate]);

  // 2. Fetch dashboard data directly from Backend
  useEffect(() => {
    const loadDashboardData = async () => {
      // Don't fetch until we know who the user is
      if (authLoading || !isAuthenticated) return;

      setIsLoading(true);
      try {
        // ✅ Direct API Calls to Backend
        // Matches the backend routes: router.get("/my-events") and router.get("/my-rsvps")
        const [createdRes, rsvpRes] = await Promise.all([
          api.get('/events/my-events'),
          api.get('/events/my-rsvps'),
        ]);

        setCreatedEvents(createdRes.data);
        setRsvpEvents(rsvpRes.data);
      } catch (err) {
        console.error("Failed to load dashboard data", err);
      } finally {
        setIsLoading(false);
      }
    };

    loadDashboardData();
  }, [authLoading, isAuthenticated]);

  // 3. Show Loader while checking auth
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated || !user) return null;

  // Correct backend-driven total attendees
  const totalAttendees = createdEvents.reduce(
    (sum, event) => sum + (event.attendees?.length || 0),
    0
  );

  return (
    <Layout>
      <div className="min-h-screen gradient-hero">
        <div className="container-custom py-8">

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mb-8"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-2">
                  Welcome back, {user.name ? user.name.split(" ")[0] : "User"}!
                </h1>
                <p className="text-muted-foreground">
                  Manage your events and RSVPs from your dashboard
                </p>
              </div>

              <Button size="lg" asChild>
                <Link to="/create-event">
                  <Plus className="w-5 h-5 mr-2" />
                  Create Event
                </Link>
              </Button>
            </div>
          </motion.div>

          {/* Stats Cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8"
          >
            <StatCard
              icon={<LayoutGrid className="w-6 h-6 text-primary-foreground" />}
              label="Events Created"
              value={createdEvents.length}
              bg="gradient-primary"
            />
            <StatCard
              icon={<Ticket className="w-6 h-6 text-accent-foreground" />}
              label="Events Attending"
              value={rsvpEvents.length}
              bg="gradient-accent"
            />
            <StatCard
              icon={<Calendar className="w-6 h-6 text-success" />}
              label="Total Attendees"
              value={totalAttendees}
              bg="bg-success/20"
            />
          </motion.div>

          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
            <TabsList className="mb-6 w-full sm:w-auto grid grid-cols-2 sm:flex">
              <TabsTrigger value="created">
                My Events ({createdEvents.length})
              </TabsTrigger>
              <TabsTrigger value="rsvps">
                My RSVPs ({rsvpEvents.length})
              </TabsTrigger>
            </TabsList>

            {/* Created Events Tab */}
            <TabsContent value="created" className="mt-0">
              {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                   {[1,2,3].map(i => <div key={i} className="h-[300px] bg-muted/50 rounded-2xl animate-pulse"/>)}
                </div>
              ) : createdEvents.length === 0 ? (
                <div className="text-center py-20 bg-muted/30 rounded-3xl border border-dashed border-muted-foreground/25">
                  <LayoutGrid className="w-12 h-12 mx-auto text-muted-foreground mb-4 opacity-50" />
                  <h3 className="text-xl font-semibold mb-2">No events created yet</h3>
                  <p className="text-muted-foreground mb-6">Start hosting by creating your first event!</p>
                  <Button variant="outline" asChild><Link to="/create-event">Create Event</Link></Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {createdEvents.map((event, index) => (
                    <EventCard key={event._id || event.id} event={event} index={index} />
                  ))}
                </div>
              )}
            </TabsContent>

            {/* RSVPs Tab */}
            <TabsContent value="rsvps" className="mt-0">
              {isLoading ? (
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                   {[1,2,3].map(i => <div key={i} className="h-[300px] bg-muted/50 rounded-2xl animate-pulse"/>)}
                </div>
              ) : rsvpEvents.length === 0 ? (
                <div className="text-center py-20 bg-muted/30 rounded-3xl border border-dashed border-muted-foreground/25">
                  <Ticket className="w-12 h-12 mx-auto text-muted-foreground mb-4 opacity-50" />
                  <h3 className="text-xl font-semibold mb-2">No RSVPs yet</h3>
                  <p className="text-muted-foreground mb-6">Explore events and join the community!</p>
                  <Button variant="outline" asChild><Link to="/">Explore Events</Link></Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {rsvpEvents.map((event, index) => (
                    <EventCard key={event._id || event.id} event={event} index={index} />
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </Layout>
  );
}

/* ====================================================================
   INTERNAL COMPONENTS (Defined here because you don't have separate files)
   ==================================================================== */

// 🔹 Event Card Component
// Now includes the FIX for the "attendees undefined" crash
function EventCard({ event, index = 0 }: { event: Event; index?: number }) {
  // ✅ FIX: Safe check for attendees array
  const attendeeCount = event.attendees ? event.attendees.length : 0;

  // Safe date formatting
  const eventDate = event.dateTime 
    ? new Date(event.dateTime).toLocaleDateString(undefined, { 
        weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' 
      }) 
    : 'Date TBA';

  return (
    <Link to={`/events/${event._id || event.id}`} className="group h-full block">
      <div className="bg-card border border-border rounded-2xl overflow-hidden hover:shadow-lg transition-all duration-300 h-full flex flex-col">
        {/* Image */}
        <div className="h-48 overflow-hidden relative">
          <img 
            src={event.image || "https://images.unsplash.com/photo-1540575467063-178a50c2df87"} 
            alt={event.title || "Event"}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
          <div className="absolute top-3 right-3 bg-black/70 text-white px-3 py-1 rounded-full text-xs font-medium backdrop-blur-sm capitalize">
            {event.category || 'Event'}
          </div>
        </div>

        {/* Content */}
        <div className="p-5 flex-1 flex flex-col">
          <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors line-clamp-1">
            {event.title}
          </h3>
          
          <div className="space-y-2 text-sm text-muted-foreground mb-4 flex-1">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <span>{eventDate}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              <span className="line-clamp-1">{event.location || 'Location TBA'}</span>
            </div>
          </div>

          <div className="flex items-center justify-between mt-auto pt-4 border-t border-border/50">
            <div className="flex items-center gap-1.5 text-sm font-medium">
              <Users className="w-4 h-4 text-primary" />
              <span>{attendeeCount} / {event.capacity}</span>
            </div>
            <span className="text-primary text-sm font-semibold flex items-center gap-1">
              Details <ArrowRight className="w-4 h-4" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

// 🔹 Stat Card Component
function StatCard({
  icon,
  label,
  value,
  bg,
  textColor = "text-foreground"
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  bg: string;
  textColor?: string;
}) {
  return (
    <div className="bg-card rounded-2xl border border-border p-6 hover:shadow-md transition-shadow">
      <div className="flex items-center gap-4">
        <div className={`w-12 h-12 rounded-xl ${bg} flex items-center justify-center shrink-0`}>
          {icon}
        </div>
        <div>
          <p className={`text-2xl font-bold ${textColor}`}>{value}</p>
          <p className="text-sm text-muted-foreground font-medium">{label}</p>
        </div>
      </div>
    </div>
  );
}