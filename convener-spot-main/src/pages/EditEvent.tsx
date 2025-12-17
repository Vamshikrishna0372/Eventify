import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ImagePlus, Loader2, Calendar, MapPin, Type } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAuth } from '@/context/AuthContext';
import api from "@/lib/axios"; // ✅ Direct API Client Import
import { EventCategory, EventFormData, Event } from '@/types';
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

export default function EditEvent() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  
  const [event, setEvent] = useState<Event | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState<EventFormData>({
    title: '',
    description: '',
    dateTime: '',
    location: '',
    capacity: 50,
    image: '',
    category: 'workshop',
  });

  const [errors, setErrors] = useState<Partial<Record<keyof EventFormData, string>>>({});

  // 1. Auth Protection
  useEffect(() => {
    if (!isAuthenticated && !localStorage.getItem('token')) {
      navigate('/auth?mode=login');
    }
  }, [isAuthenticated, navigate]);

  // 2. Load Event Data
  useEffect(() => {
    const loadEvent = async () => {
      if (!id) return;

      setIsLoading(true);
      try {
        // ✅ Direct API Call: GET /events/:id
        const { data } = await api.get(`/events/${id}`);
        
        if (data) {
          // Check ownership (simple client-side check)
          // Note: Backend should also enforce this
          const creatorId = typeof data.createdBy === 'object' ? data.createdBy._id : data.createdBy;
          if (user && creatorId !== user.id) {
            toast({
              title: 'Unauthorized',
              description: 'You can only edit events you created.',
              variant: 'destructive',
            });
            navigate('/dashboard');
            return;
          }

          setEvent(data);
          
          // Format date for datetime-local input
          const dateStr = new Date(data.dateTime).toISOString().slice(0, 16);

          setFormData({
            title: data.title,
            description: data.description,
            dateTime: dateStr,
            location: data.location,
            capacity: data.capacity,
            image: data.image,
            category: data.category as EventCategory,
          });
        }
      } catch (error) {
        console.error('Failed to load event:', error);
        toast({
          title: 'Error',
          description: 'Failed to load event details.',
          variant: 'destructive',
        });
        navigate('/dashboard');
      } finally {
        setIsLoading(false);
      }
    };

    if (isAuthenticated) {
      loadEvent();
    }
  }, [id, isAuthenticated, user, navigate, toast]);

  const validateForm = () => {
    const newErrors: Partial<Record<keyof EventFormData, string>> = {};

    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (!formData.dateTime) newErrors.dateTime = 'Date and time is required';
    if (!formData.location.trim()) newErrors.location = 'Location is required';
    if (!formData.capacity || formData.capacity < 1) newErrors.capacity = 'Capacity must be at least 1';
    if (!formData.image.trim()) newErrors.image = 'Image URL is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm() || !event) return;

    setIsSubmitting(true);
    try {
      // ✅ Direct API Call: PUT /events/:id
      await api.put(`/events/${id}`, formData);
      
      toast({
        title: 'Event Updated!',
        description: 'Your event has been successfully updated.',
      });
      navigate(`/events/${id}`);
    } catch (error: any) {
      console.error(error);
      const msg = error.response?.data?.message || 'Failed to update event. Please try again.';
      toast({
        title: 'Error',
        description: msg,
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="min-h-screen gradient-hero">
          <div className="container-custom py-8">
            <Skeleton className="h-10 w-24 mb-6" />
            <Skeleton className="h-12 w-1/2 mb-2" />
            <Skeleton className="h-6 w-1/3 mb-8" />
            <Skeleton className="h-[400px] w-full rounded-2xl" />
          </div>
        </div>
      </Layout>
    );
  }

  if (!event) return null;

  return (
    <Layout>
      <div className="min-h-screen gradient-hero">
        <div className="container-custom py-8">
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
              Edit Event
            </h1>
            <p className="text-muted-foreground mb-8">
              Update the details of your event
            </p>

            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Event Image */}
              <div className="bg-card rounded-2xl border border-border p-6">
                <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                  <ImagePlus className="w-5 h-5" />
                  Event Image
                </h2>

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

                <p className="text-sm text-muted-foreground mb-3">Choose a preset image:</p>
                <div className="grid grid-cols-4 gap-2 mb-4">
                  {defaultImages.map((url, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setFormData({ ...formData, image: url })}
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

                <div className="space-y-2">
                  <Label htmlFor="image">Or enter a custom image URL</Label>
                  <Input
                    id="image"
                    type="url"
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
                        <SelectValue />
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
                        value={formData.location}
                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                        className={`pl-10 ${errors.location ? 'border-destructive' : ''}`}
                      />
                    </div>
                    {errors.location && <p className="text-sm text-destructive">{errors.location}</p>}
                  </div>
                </div>
              </div>

              {/* Submit */}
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
                      Saving...
                    </>
                  ) : (
                    'Save Changes'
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