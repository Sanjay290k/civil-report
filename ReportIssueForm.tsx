import React, { useState } from 'react';
import { Camera, MapPin, Send, AlertCircle, Image, Upload } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { useNativeCamera } from '../hooks/useNativeCamera';
import { useNativeGeolocation } from '../hooks/useNativeGeolocation';
import { toast } from 'sonner';

interface ReportIssueFormProps {
  onSubmit: (report: any) => void;
}

export function ReportIssueForm({ onSubmit }: ReportIssueFormProps) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    urgency: '',
    location: '',
    photo: null as File | null,
    selectedDepartment: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<string>('');
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  // autoAssignedDepartment reserved for future automated routing UI
  
  const { takePicture, requestPermissions: requestCameraPermissions, isLoading: cameraLoading, isNative: isCameraNative } = useNativeCamera();
  const { getCurrentPosition, requestPermissions: requestLocationPermissions, isLoading: locationLoading, isNative: isLocationNative } = useNativeGeolocation();

  const issueCategories = [
    'Pothole',
    'Streetlight',
    'Traffic Signal',
    'Trash Collection',
    'Water Leak',
    'Graffiti',
    'Broken Sidewalk',
    'Noise Complaint',
    'Other'
  ];

  const urgencyLevels = [
    { value: 'low', label: 'Low', color: 'bg-green-500' },
    { value: 'medium', label: 'Medium', color: 'bg-yellow-500' },
    { value: 'high', label: 'High', color: 'bg-orange-500' },
    { value: 'critical', label: 'Critical', color: 'bg-red-500' }
  ];

  const departments = [
    'Public Works',
    'Sanitation',
    'Traffic and Transportation',
    'Parks and Recreation',
    'Utilities',
    'Building and Safety'
  ];

  const getCurrentLocation = async () => {
    // Request permissions first if on native platform
    if (isLocationNative) {
      const hasPermission = await requestLocationPermissions();
      if (!hasPermission) {
        toast.error('Location permission is required to auto-detect your location.');
        return;
      }
    }

    const position = await getCurrentPosition();
    if (position) {
      const locationStr = `${position.latitude.toFixed(6)}, ${position.longitude.toFixed(6)}`;
      setCurrentLocation(locationStr);
      setFormData(prev => ({ ...prev, location: locationStr }));
      toast.success('Location detected successfully');
    } else {
      toast.error('Could not get your location. Please enter manually.');
    }
  };

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setFormData(prev => ({ ...prev, photo: file }));
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setPhotoPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
      
      toast.success('Photo attached successfully');
    }
  };

  const handleNativeCamera = async (source: 'camera' | 'gallery' = 'camera') => {
    // Request permissions first if on native platform
    if (isCameraNative) {
      const hasPermission = await requestCameraPermissions();
      if (!hasPermission) {
        toast.error('Camera permission is required to take photos.');
        return;
      }
    }

    const photo = await takePicture(source);
    if (photo) {
      try {
        // Convert data URL to File object
        const response = await fetch(photo.dataUrl);
        const blob = await response.blob();
        const file = new File([blob], `photo_${Date.now()}.${photo.format}`, { type: `image/${photo.format}` });

        setFormData(prev => ({ ...prev, photo: file }));
        setPhotoPreview(photo.dataUrl);
        toast.success('Photo captured successfully');
      } catch (error) {
        console.error('Error processing photo:', error);
        toast.error('Failed to process the captured photo. Please try again.');
      }
    } else if (!isCameraNative) {
      // For web, if no photo was returned, it means the user cancelled or there was an error
      toast.info('Photo capture cancelled or failed. You can try again or select a file manually.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.description || !formData.category || !formData.urgency || !formData.selectedDepartment) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));

    const newReport = {
      id: Date.now(),
      ...formData,
      status: 'submitted',
      submittedAt: new Date().toISOString(),
      reportId: `RPT-${Date.now()}`,
      assignedDepartment: formData.selectedDepartment
    };

    onSubmit(newReport);
    // Notify listeners (e.g., admin dashboards, maps) and assigned department admins
    try {
      window.dispatchEvent(new CustomEvent('issue.created', { detail: newReport }));
    } catch {}
    
    // Reset form
    setFormData({
      title: '',
      description: '',
      category: '',
      urgency: '',
      location: '',
      photo: null,
      selectedDepartment: ''
    });
    setCurrentLocation('');
    setPhotoPreview(null);
    
    setIsSubmitting(false);
    toast.success('Issue reported successfully!');
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertCircle className="h-5 w-5" />
          Report a Civic Issue
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <Label htmlFor="title">Issue Title *</Label>
            <Input
              id="title"
              placeholder="Brief description of the issue"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              required
            />
          </div>

          <div>
            <Label htmlFor="category">Category *</Label>
            <Select value={formData.category} onValueChange={(value: string) => setFormData(prev => ({ ...prev, category: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="Select issue category" />
              </SelectTrigger>
              <SelectContent>
                {issueCategories.map((category) => (
                  <SelectItem key={category} value={category.toLowerCase()}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="urgency">Urgency Level *</Label>
            <Select value={formData.urgency} onValueChange={(value: string) => setFormData(prev => ({ ...prev, urgency: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="Select urgency level" />
              </SelectTrigger>
              <SelectContent>
                {urgencyLevels.map((level) => (
                  <SelectItem key={level.value} value={level.value}>
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${level.color}`} />
                      {level.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="department">Department *</Label>
            <Select value={formData.selectedDepartment} onValueChange={(value: string) => setFormData(prev => ({ ...prev, selectedDepartment: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="Select department" />
              </SelectTrigger>
              <SelectContent>
                {departments.map((department) => (
                  <SelectItem key={department} value={department}>
                    {department}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="location">Location</Label>
            <div className="flex gap-2">
              <Input
                id="location"
                placeholder="Enter address or coordinates"
                value={formData.location}
                onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                className="flex-1"
              />
              <Button 
                type="button" 
                variant="outline" 
                onClick={getCurrentLocation}
                disabled={locationLoading}
              >
                {locationLoading ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-blue-600" />
                ) : (
                  <MapPin className="h-4 w-4" />
                )}
              </Button>
            </div>
            {currentLocation && (
              <Badge variant="secondary" className="mt-2">
                Current Location: {currentLocation}
              </Badge>
            )}
          </div>

          <div>
            <Label htmlFor="description">Detailed Description *</Label>
            <Textarea
              id="description"
              placeholder="Provide detailed information about the issue"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              rows={4}
              required
            />
          </div>

          <div>
            <Label htmlFor="photo">Attach Photo</Label>
            <div className="space-y-3">
              {/* Camera Buttons - Always show for better UX */}
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleNativeCamera('camera')}
                  disabled={cameraLoading}
                  className="flex-1"
                >
                  {cameraLoading ? (
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-blue-600" />
                  ) : (
                    <Camera className="h-4 w-4 mr-2" />
                  )}
                  {isCameraNative ? 'Take Photo' : 'Camera'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleNativeCamera('gallery')}
                  disabled={cameraLoading}
                  className="flex-1"
                >
                  <Image className="h-4 w-4 mr-2" />
                  Gallery
                </Button>
              </div>

              {/* File Input (fallback) */}
              <div className="flex items-center gap-2">
                <Input
                  id="photo"
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => document.getElementById('photo')?.click()}
                  title="Select file"
                >
                  <Upload className="h-4 w-4" />
                </Button>
              </div>

              {/* Instructions for web users */}
              {!isCameraNative && (
                <p className="text-sm text-gray-600">
                  💡 Tip: Use the "Camera" button above to access your camera, or select a file using the file picker below.
                </p>
              )}
            </div>

            {/* Photo Preview */}
            {photoPreview && (
              <div className="mt-3">
                <div className="relative">
                  <img
                    src={photoPreview}
                    alt="Preview"
                    className="w-full max-w-xs h-48 object-cover rounded-lg border"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    className="absolute top-2 right-2"
                    onClick={() => {
                      setPhotoPreview(null);
                      setFormData(prev => ({ ...prev, photo: null }));
                    }}
                  >
                    ×
                  </Button>
                </div>
              </div>
            )}

            {formData.photo && (
              <Badge variant="secondary" className="mt-2">
                Photo attached: {formData.photo.name}
              </Badge>
            )}
          </div>

          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting ? (
              <>Submitting...</>
            ) : (
              <>
                <Send className="h-4 w-4 mr-2" />
                Submit Report
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}