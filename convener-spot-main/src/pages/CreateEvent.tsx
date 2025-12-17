import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ImagePlus, Loader2, Calendar, MapPin, Type } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/axios'; // ✅ Using direct API client
import { EventCategory, EventFormData } from '@/types';
import { useToast } from '@/hooks/use-toast';

const categories: { value: EventCategory; label: string }[] = [
  { value: 'workshop', label: 'Workshop' },
  { value: 'seminar', label: 'Seminar' },
  { value: 'meetup', label: 'Meetup' },
  { value: 'conference', label: 'Conference' },
  { value: 'webinar', label: 'Webinar' },
  { value: 'social', label: 'Social Event' },
  { value: 'other', label: 'Other' },
];

const defaultImages = [
  'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=400&fit=crop',
  'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=800&h=400&fit=crop',
  'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=800&h=400&fit=crop',
  'https://images.unsplash.com/photo-1591115765373-5207764f72e7?w=800&h=400&fit=crop',
];

export default function CreateEvent() {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading: authLoading } = useAuth(); // Removed unused 'user'
  const { toast } = useToast();
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Initialize form state
  const [formData, setFormData] = useState<EventFormData>({
    title: '',
    description: '',
    dateTime: '',
    location: '',
    capacity: 50,
    image: defaultImages[0],
    category: 'workshop',
  });

  const [errors, setErrors] = useState<Partial<Record<keyof EventFormData, string>>>({});

  // 1. Auth Protection: Redirect if not logged in
  useEffect(() => {
    // Only redirect once auth loading is complete
    if (!authLoading && !isAuthenticated) {
      navigate('/auth?mode=login');
    }
  }, [isAuthenticated, authLoading, navigate]);

  // 2. Validation Logic
  const validateForm = () => {
    const newErrors: Partial<Record<keyof EventFormData, string>> = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    } else if (formData.title.length > 100) {
      newErrors.title = 'Title must be less than 100 characters';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }

    if (!formData.dateTime) {
      newErrors.dateTime = 'Date and time is required';
    } else if (new Date(formData.dateTime) < new Date()) {
      newErrors.dateTime = 'Event date must be in the future';
    }

    if (!formData.location.trim()) {
      newErrors.location = 'Location is required';
    }

    if (!formData.capacity || formData.capacity < 1) {
      newErrors.capacity = 'Capacity must be at least 1';
    } else if (formData.capacity > 10000) {
      newErrors.capacity = 'Capacity cannot exceed 10,000';
    }

    if (!formData.image.trim()) {
      newErrors.image = 'Image URL is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // 3. Handle Form Submission (Links to Backend)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;
    
    // Double check auth status before API call
    if (!isAuthenticated) {
        toast({
            title: "Authentication Required",
            description: "Please login to create an event.",
            variant: "destructive"
        });
        navigate('/auth?mode=login');
        return;
    }

    setIsSubmitting(true);
    try {
      // ✅ LINK TO BACKEND: Direct API call
      const { data } = await api.post('/events', formData);

      toast({
        title: 'Event Created!',
        description: 'Your event has been successfully created.',
      });
      
      // Navigate to the new event page using the returned ID
      // MongoDB returns _id
      const eventId = data._id || data.id;
      navigate(`/events/${eventId}`);
      
    } catch (error: any) {
      console.error("Creation Error:", error);
      const errorMessage = error.response?.data?.message || 'Failed to create event. Please try again.';
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleImageSelect = (url: string) => {
    setFormData({ ...formData, image: url });
    setErrors({ ...errors, image: undefined });
  };

  // Show loading spinner while checking auth
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  // If not authenticated (and not loading), return null to prevent flash before redirect
  if (!isAuthenticated) return null;

  return (
    <Layout>
      <div className="min-h-screen gradient-hero">
        <div className="container-custom py-8">
          {/* Back Button */}
          <Button
            variant="ghost"
            className="mb-6"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl mx-auto"
          >
            <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-2">
              Create New Event
            </h1>
            <p className="text-muted-foreground mb-8">
              Fill in the details below to create your event
            </p>

            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Event Image */}
              <div className="bg-card rounded-2xl border border-border p-6">
                <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                  <ImagePlus className="w-5 h-5" />
                  Event Image
                </h2>

                {/* Image Preview */}
                <div className="mb-4 rounded-xl overflow-hidden border border-border">
                  <img
                    src={formData.image}
                    alt="Event preview"
                    className="w-full h-48 sm:h-64 object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = defaultImages[0];
                    }}
                  />
                </div>

                {/* Preset Images */}
                <p className="text-sm text-muted-foreground mb-3">Choose a preset image:</p>
                <div className="grid grid-cols-4 gap-2 mb-4">
                  {defaultImages.map((url, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => handleImageSelect(url)}
                      className={`aspect-video rounded-lg overflow-hidden border-2 transition-all ${
                        formData.image === url
                          ? 'border-primary ring-2 ring-primary/20'
                          : 'border-transparent hover:border-border'
                      }`}
                    >
                      <img src={url} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>

                {/* Custom URL */}
                <div className="space-y-2">
                  <Label htmlFor="image">Or enter a custom image URL</Label>
                  <Input
                    id="image"
                    type="url"
                    placeholder="https://example.com/image.jpg"
                    value={formData.image}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    className={errors.image ? 'border-destructive' : ''}
                  />
                  {errors.image && <p className="text-sm text-destructive">{errors.image}</p>}
                </div>
              </div>

              {/* Basic Info */}
              <div className="bg-card rounded-2xl border border-border p-6">
                <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                  <Type className="w-5 h-5" />
                  Basic Information
                </h2>

                <div className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="title">Event Title *</Label>
                    <Input
                      id="title"
                      placeholder="Give your event a catchy title"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className={errors.title ? 'border-destructive' : ''}
                    />
                    {errors.title && <p className="text-sm text-destructive">{errors.title}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="category">Category *</Label>
                    <Select
                      value={formData.category}
                      onValueChange={(v) => setFormData({ ...formData, category: v as EventCategory })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((cat) => (
                          <SelectItem key={cat.value} value={cat.value}>
                            {cat.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description *</Label>
                    <Textarea
                      id="description"
                      placeholder="Tell attendees what your event is about..."
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className={`min-h-[150px] ${errors.description ? 'border-destructive' : ''}`}
                    />
                    {errors.description && <p className="text-sm text-destructive">{errors.description}</p>}
                  </div>
                </div>
              </div>

              {/* Date & Location */}
              <div className="bg-card rounded-2xl border border-border p-6">
                <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Date & Location
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <Label htmlFor="dateTime">Date & Time *</Label>
                    <Input
                      id="dateTime"
                      type="datetime-local"
                      value={formData.dateTime}
                      onChange={(e) => setFormData({ ...formData, dateTime: e.target.value })}
                      className={errors.dateTime ? 'border-destructive' : ''}
                    />
                    {errors.dateTime && <p className="text-sm text-destructive">{errors.dateTime}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="capacity">Capacity *</Label>
                    <Input
                      id="capacity"
                      type="number"
                      min="1"
                      max="10000"
                      placeholder="50"
                      value={formData.capacity}
                      onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) || 0 })}
                      className={errors.capacity ? 'border-destructive' : ''}
                    />
                    {errors.capacity && <p className="text-sm text-destructive">{errors.capacity}</p>}
                  </div>

                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="location">Location *</Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                      <Input
                        id="location"
                        placeholder="Enter venue address or 'Online'"
                        value={formData.location}
                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                        className={`pl-10 ${errors.location ? 'border-destructive' : ''}`}
                      />
                    </div>
                    {errors.location && <p className="text-sm text-destructive">{errors.location}</p>}
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex gap-4 justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate(-1)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="lg"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin mr-2" />
                      Creating...
                    </>
                  ) : (
                    'Create Event'
                  )}
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}