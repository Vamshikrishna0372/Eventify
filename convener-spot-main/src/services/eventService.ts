import { Event, EventFormData, EventFilter, AvailabilityFilter, SortOption } from '@/types';

// Mock event data
let MOCK_EVENTS: Event[] = [
  {
    id: '1',
    title: 'React Workshop: Building Modern Web Apps',
    description: 'Join us for an intensive workshop on building modern web applications with React. Learn about hooks, state management, and best practices from industry experts. This hands-on session will cover everything from component architecture to performance optimization.',
    dateTime: new Date('2025-01-15T10:00:00'),
    location: 'Tech Hub, San Francisco, CA',
    capacity: 50,
    image: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&h=400&fit=crop',
    createdBy: '1',
    organizerName: 'John Doe',
    attendees: ['2', '3', '4', '5', '6'],
    category: 'workshop',
    createdAt: new Date('2024-12-01'),
  },
  {
    id: '2',
    title: 'AI & Machine Learning Summit 2025',
    description: 'Explore the latest advancements in artificial intelligence and machine learning. Network with leading researchers and practitioners in the field. Features keynote speakers from top tech companies and academic institutions.',
    dateTime: new Date('2025-02-20T09:00:00'),
    location: 'Convention Center, New York, NY',
    capacity: 200,
    image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&h=400&fit=crop',
    createdBy: '2',
    organizerName: 'Sarah Tech',
    attendees: Array.from({ length: 156 }, (_, i) => String(i + 10)),
    category: 'conference',
    createdAt: new Date('2024-11-15'),
  },
  {
    id: '3',
    title: 'Startup Networking Mixer',
    description: 'Connect with fellow entrepreneurs, investors, and startup enthusiasts. Share ideas, find co-founders, and explore investment opportunities in a casual, friendly environment.',
    dateTime: new Date('2025-01-25T18:00:00'),
    location: 'The Startup Lounge, Austin, TX',
    capacity: 75,
    image: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=800&h=400&fit=crop',
    createdBy: '3',
    organizerName: 'Mike Startup',
    attendees: Array.from({ length: 75 }, (_, i) => String(i + 200)),
    category: 'social',
    createdAt: new Date('2024-12-10'),
  },
  {
    id: '4',
    title: 'UX Design Masterclass',
    description: 'Master the art of user experience design with this comprehensive masterclass. Learn design thinking, prototyping, user research, and how to create products that users love.',
    dateTime: new Date('2025-01-30T14:00:00'),
    location: 'Design Studio, Seattle, WA',
    capacity: 30,
    image: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&h=400&fit=crop',
    createdBy: '1',
    organizerName: 'John Doe',
    attendees: ['2', '3', '4', '5', '6', '7', '8', '9'],
    category: 'workshop',
    createdAt: new Date('2024-12-05'),
  },
  {
    id: '5',
    title: 'Cloud Computing Webinar',
    description: 'Learn about cloud architecture, deployment strategies, and best practices for building scalable applications on AWS, Azure, and Google Cloud Platform.',
    dateTime: new Date('2025-02-05T11:00:00'),
    location: 'Online (Zoom)',
    capacity: 500,
    image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&h=400&fit=crop',
    createdBy: '4',
    organizerName: 'Cloud Expert',
    attendees: Array.from({ length: 234 }, (_, i) => String(i + 300)),
    category: 'webinar',
    createdAt: new Date('2024-12-08'),
  },
  {
    id: '6',
    title: 'JavaScript Community Meetup',
    description: 'Monthly meetup for JavaScript enthusiasts. This month we are discussing the latest ECMAScript features, Node.js updates, and framework comparisons.',
    dateTime: new Date('2024-12-10T19:00:00'),
    location: 'Code Coffee, Portland, OR',
    capacity: 40,
    image: 'https://images.unsplash.com/photo-1517180102446-f3ece451e9d8?w=800&h=400&fit=crop',
    createdBy: '5',
    organizerName: 'JS Community',
    attendees: Array.from({ length: 35 }, (_, i) => String(i + 550)),
    category: 'meetup',
    createdAt: new Date('2024-11-20'),
  },
];

// Simulate API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const eventService = {
  async fetchEvents(
    filters?: {
      search?: string;
      dateFilter?: EventFilter;
      availabilityFilter?: AvailabilityFilter;
      sortBy?: SortOption;
    }
  ): Promise<Event[]> {
    await delay(500);
    
    let events = [...MOCK_EVENTS];
    
    // Search filter
    if (filters?.search) {
      const searchLower = filters.search.toLowerCase();
      events = events.filter(
        e => e.title.toLowerCase().includes(searchLower) ||
             e.description.toLowerCase().includes(searchLower) ||
             e.location.toLowerCase().includes(searchLower)
      );
    }
    
    // Date filter
    const now = new Date();
    if (filters?.dateFilter === 'upcoming') {
      events = events.filter(e => new Date(e.dateTime) > now);
    } else if (filters?.dateFilter === 'past') {
      events = events.filter(e => new Date(e.dateTime) <= now);
    }
    
    // Availability filter
    if (filters?.availabilityFilter === 'available') {
      events = events.filter(e => e.attendees.length < e.capacity);
    } else if (filters?.availabilityFilter === 'full') {
      events = events.filter(e => e.attendees.length >= e.capacity);
    }
    
    // Sorting
    if (filters?.sortBy === 'date-asc') {
      events.sort((a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime());
    } else if (filters?.sortBy === 'date-desc') {
      events.sort((a, b) => new Date(b.dateTime).getTime() - new Date(a.dateTime).getTime());
    } else if (filters?.sortBy === 'popularity') {
      events.sort((a, b) => b.attendees.length - a.attendees.length);
    }
    
    return events;
  },

  async fetchEventById(id: string): Promise<Event | null> {
    await delay(300);
    return MOCK_EVENTS.find(e => e.id === id) || null;
  },

  async fetchUserEvents(userId: string): Promise<Event[]> {
    await delay(400);
    return MOCK_EVENTS.filter(e => e.createdBy === userId);
  },

  async fetchUserRSVPs(userId: string): Promise<Event[]> {
    await delay(400);
    return MOCK_EVENTS.filter(e => e.attendees.includes(userId));
  },

  async createEvent(data: EventFormData, userId: string, organizerName: string): Promise<Event> {
    await delay(600);
    
    const newEvent: Event = {
      id: String(Date.now()),
      ...data,
      dateTime: new Date(data.dateTime),
      createdBy: userId,
      organizerName,
      attendees: [],
      createdAt: new Date(),
    };
    
    MOCK_EVENTS.push(newEvent);
    return newEvent;
  },

  async updateEvent(id: string, data: Partial<EventFormData>): Promise<Event | null> {
    await delay(500);
    
    const index = MOCK_EVENTS.findIndex(e => e.id === id);
    if (index === -1) return null;
    
    MOCK_EVENTS[index] = {
      ...MOCK_EVENTS[index],
      ...data,
      dateTime: data.dateTime ? new Date(data.dateTime) : MOCK_EVENTS[index].dateTime,
    };
    
    return MOCK_EVENTS[index];
  },

  async deleteEvent(id: string): Promise<boolean> {
    await delay(400);
    
    const index = MOCK_EVENTS.findIndex(e => e.id === id);
    if (index === -1) return false;
    
    MOCK_EVENTS.splice(index, 1);
    return true;
  },

  async joinEvent(eventId: string, userId: string): Promise<{ success: boolean; error?: string }> {
    await delay(400);
    
    const event = MOCK_EVENTS.find(e => e.id === eventId);
    if (!event) return { success: false, error: 'Event not found' };
    
    if (event.attendees.includes(userId)) {
      return { success: false, error: 'Already registered for this event' };
    }
    
    if (event.attendees.length >= event.capacity) {
      return { success: false, error: 'Event is full' };
    }
    
    event.attendees.push(userId);
    return { success: true };
  },

  async cancelRSVP(eventId: string, userId: string): Promise<{ success: boolean; error?: string }> {
    await delay(400);
    
    const event = MOCK_EVENTS.find(e => e.id === eventId);
    if (!event) return { success: false, error: 'Event not found' };
    
    const attendeeIndex = event.attendees.indexOf(userId);
    if (attendeeIndex === -1) {
      return { success: false, error: 'Not registered for this event' };
    }
    
    event.attendees.splice(attendeeIndex, 1);
    return { success: true };
  },
};
