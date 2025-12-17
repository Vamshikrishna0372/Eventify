export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  createdAt: Date;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  dateTime: Date;
  location: string;
  capacity: number;
  image: string;
  createdBy: string;
  organizerName: string;
  attendees: string[];
  category: EventCategory;
  createdAt: Date;
}

export type EventCategory = 
  | 'workshop'
  | 'seminar'
  | 'meetup'
  | 'conference'
  | 'webinar'
  | 'social'
  | 'other';

export interface EventFormData {
  title: string;
  description: string;
  dateTime: string;
  location: string;
  capacity: number;
  image: string;
  category: EventCategory;
}

export type EventFilter = 'all' | 'upcoming' | 'past';
export type AvailabilityFilter = 'all' | 'available' | 'full';
export type SortOption = 'date-asc' | 'date-desc' | 'popularity';
