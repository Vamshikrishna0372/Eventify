import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Layout } from '@/components/layout/Layout';
import { EventCard } from '@/components/events/EventCard';
import { EventFilters } from '@/components/events/EventFilters';
import { EventSkeletonGrid } from '@/components/events/EventSkeleton';
import { EmptyState } from '@/components/events/EmptyState';
import api from "@/lib/axios"; // ✅ Direct API Client
import { Event, EventFilter, AvailabilityFilter, SortOption } from '@/types';
import { useDebounce } from '@/hooks/useDebounce';

export default function Events() {
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState<EventFilter>('all');
  const [availabilityFilter, setAvailabilityFilter] = useState<AvailabilityFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('date-asc');

  const debouncedSearch = useDebounce(searchQuery, 300);

  // 1. Fetch ALL events from Backend (GET /api/events)
  useEffect(() => {
    const loadEvents = async () => {
      setIsLoading(true);
      try {
        const { data } = await api.get('/events');
        setEvents(data);
      } catch (error) {
        console.error('Failed to load events:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadEvents();
  }, []);

  // 2. Client-Side Filtering & Sorting logic
  // This ensures filters work instantly even if the backend endpoint is simple
  const filteredEvents = useMemo(() => {
    let result = [...events];

    // Search Filter
    if (debouncedSearch) {
      const lowerQuery = debouncedSearch.toLowerCase();
      result = result.filter(
        (e) =>
          e.title.toLowerCase().includes(lowerQuery) ||
          e.description.toLowerCase().includes(lowerQuery) ||
          e.location.toLowerCase().includes(lowerQuery)
      );
    }

    // Date Filter
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (dateFilter === 'today') {
      result = result.filter((e) => {
        const eventDate = new Date(e.dateTime);
        return eventDate.toDateString() === today.toDateString();
      });
    } else if (dateFilter === 'week') {
      const nextWeek = new Date(today);
      nextWeek.setDate(today.getDate() + 7);
      result = result.filter((e) => {
        const eventDate = new Date(e.dateTime);
        return eventDate >= today && eventDate <= nextWeek;
      });
    } else if (dateFilter === 'weekend') {
      // Simple logic: check if day is Sat (6) or Sun (0)
      result = result.filter((e) => {
        const day = new Date(e.dateTime).getDay();
        return day === 0 || day === 6;
      });
    }

    // Availability Filter
    if (availabilityFilter === 'available') {
      result = result.filter((e) => (e.attendees?.length || 0) < e.capacity);
    } else if (availabilityFilter === 'almost-full') {
      result = result.filter((e) => {
        const taken = e.attendees?.length || 0;
        const percent = taken / e.capacity;
        return percent >= 0.8 && percent < 1;
      });
    }

    // Sorting
    result.sort((a, b) => {
      const dateA = new Date(a.dateTime).getTime();
      const dateB = new Date(b.dateTime).getTime();

      switch (sortBy) {
        case 'date-asc':
          return dateA - dateB;
        case 'date-desc':
          return dateB - dateA;
        case 'capacity-desc':
          return b.capacity - a.capacity;
        case 'capacity-asc':
          return a.capacity - b.capacity;
        default:
          return 0;
      }
    });

    return result;
  }, [events, debouncedSearch, dateFilter, availabilityFilter, sortBy]);

  const resultCount = filteredEvents.length;

  return (
    <Layout>
      <div className="min-h-screen gradient-hero">
        <div className="container-custom py-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-8"
          >
            <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-2">
              Discover Events
            </h1>
            <p className="text-muted-foreground">
              Find events that match your interests and connect with your community
            </p>
          </motion.div>

          {/* Filters */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mb-8"
          >
            <EventFilters
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              dateFilter={dateFilter}
              onDateFilterChange={setDateFilter}
              availabilityFilter={availabilityFilter}
              onAvailabilityFilterChange={setAvailabilityFilter}
              sortBy={sortBy}
              onSortChange={setSortBy}
            />
          </motion.div>

          {/* Results Count */}
          {!isLoading && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-sm text-muted-foreground mb-6"
            >
              {resultCount} {resultCount === 1 ? 'event' : 'events'} found
            </motion.p>
          )}

          {/* Events Grid */}
          {isLoading ? (
            <EventSkeletonGrid count={6} />
          ) : filteredEvents.length === 0 ? (
            <EmptyState type={searchQuery || dateFilter !== 'all' || availabilityFilter !== 'all' ? 'no-results' : 'no-events'} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredEvents.map((event, index) => (
                <EventCard key={event._id || event.id} event={event} index={index} />
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}