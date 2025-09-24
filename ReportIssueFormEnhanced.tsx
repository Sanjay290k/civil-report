import React, { useState } from 'react';
import { Camera, MapPin, Send, AlertCircle, Image } from 'lucide-react';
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
import { routeToDepartment } from '../utils/departmentRouting';
import { checkForDuplicates, formatDuplicateResult } from '../utils/duplicateDetection';

interface ReportIssueFormProps {
  onSubmit: (report: any) => void;
  existingIssues?: any[];
}

export function ReportIssueFormEnhanced({ onSubmit, existingIssues = [] }: ReportIssueFormProps) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    urgency: '',
    location: '',
    photo: null as File | null
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<string>('');
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [duplicateCheck, setDuplicateCheck] = useState<{
    result: any;
    showWarning: boolean;
  }>({ result: null, showWarning: false });
  const [autoAssignedDepartment, setAutoAssignedDepartment] = useState<string>('');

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

  // Auto-assign department when category and urgency are selected
  React.useEffect(() => {
    if (formData.category && formData.urgency) {
      const routingResult = routeToDepartment(formData.category, formData.urgency);
      setAutoAssignedDepartment(routingResult.department.name);
    }
  }, [formData.category, formData.urgency]);

  // Check for duplicates when form data changes
  React.useEffect(() => {
    if (formData.title && formData.description && formData.category && existingIssues.length > 0) {
      const checkResult = checkForDuplicates(
        {
          title: formData.title,
          description: formData.description,
          category: formData.category,
          location: formData.location,
          coordinates: { lat: 40.7128, lng: -74.0060 } // Default coordinates, should be updated with actual location
        },
        existingIssues
      );

      setDuplicateCheck({
        result: checkResult,
        showWarning: checkResult.isDuplicate
      });
    }
  }, [formData.title, formData.description, formData.category, formData.location, existingIssues]);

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
      // Convert data URL to File object
      const response = await fetch(photo.dataUrl);
      const blob = await response.blob();
      const file = new File([blob], `photo_${Date.now()}.${photo.format}`, { type: `image/${photo.format}` });

      setFormData(prev => ({ ...prev, photo: file }));
      setPhotoPreview(photo.dataUrl);
      toast.success('Photo captured successfully');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title || !formData.description || !formData.category || !formData.urgency) {
      toast.error('Please fill in all required fields');
      return;
    }

    // Check for duplicates one more time before submission
    if (duplicateCheck.result?.isDuplicate && duplicateCheck.showWarning) {
      const duplicateInfo = formatDuplicateResult(duplicateCheck.result);
      if (duplicateInfo.type === 'error') {
        toast.error('Duplicate report detected. Please review similar issues before submitting.');
        return;
      }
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
      assignedDepartment: autoAssignedDepartment
    };

    onSubmit(newReport);

    // Reset form
    setFormData({
      title: '',
      description: '',
      category: '',
      urgency: '',
      location: '',
      photo: null
    });
    setCurrentLocation('');
    setPhotoPreview(null);
    setDuplicateCheck({ result: null, showWarning: false });
    setAutoAssignedDepartment('');

    setIsSubmitting(false);
    toast.success('Issue reported successfully!');
  };

  const dismissDuplicateWarning = () => {
    setDuplicateCheck(prev => ({ ...prev, showWarning: false }));
  };

  return (
    <div className="space-y-6">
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
              <Select value={formData.category} onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}>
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
              <Select value={formData.urgency} onValueChange={(value) => setFormData(prev => ({ ...prev, urgency: value }))}>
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

            {/* Auto-assigned department display */}
            {autoAssignedDepartment && (
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <Label className="text-sm font-medium text-blue-800">Auto-assigned Department</Label>
                </div>
                <p className="text-blue-700 mt-1">{autoAssignedDepartment}</p>
                <p className="text-xs text-blue-600 mt-1">
                  This issue will be automatically routed to the appropriate department based on category and urgency.
                </p>
              </div>
            )}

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

            {/* Duplicate warning */}
            {duplicateCheck.showWarning && duplicateCheck.result && (
              <div className={`p-4 border rounded-lg ${
                formatDuplicateResult(duplicateCheck.result).type === 'error'
                  ? 'bg-red-50 border-red-200'
                  : 'bg-yellow-50 border-yellow-200'
              }`}>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className={`font-medium ${
                      formatDuplicateResult(duplicateCheck.result).type === 'error'
                        ? 'text-red-800'
                        : 'text-yellow-800'
                    }`}>
                      {formatDuplicateResult(duplicateCheck.result).message}
                    </p>
                    {duplicateCheck.result.similarIssues.length > 0 && (
                      <div className="mt-2">
                        <p className="text-sm text-gray-600 mb-2">Similar recent reports:</p>
                        <ul className="text-sm space-y-1">
                          {duplicateCheck.result.similarIssues.slice(0, 3).map((issue: any, index: number) => (
                            <li key={index} className="text-gray-700">
                              • {issue.title} ({new Date(issue.submittedAt).toLocaleDateString()})
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={dismissDuplicateWarning}
                    className="ml-2"
                  >
                    ×
                  </Button>
                </div>
              </div>
            )}

            <div>
              <Label htmlFor="photo">Attach Photo</Label>
              <div className="space-y-3">
                {/* Native Camera Buttons (shown on mobile) */}
                {isCameraNative && (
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
                      Take Photo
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
                )}

                {/* Web File Input (fallback) */}
                <div className="flex items-center gap-2">
                  <Input
                    id="photo"
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="flex-1"
                  />
                  {!isCameraNative && (
                    <Button type="button" variant="outline" onClick={() => document.getElementById('photo')?.click()}>
                      <Camera className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>

              {/* Photo Preview */}
              {photoPreview && (
                <div className="mt-3">
                  <img
                    src={photoPreview}
                    alt="Preview"
                    className="w-full max-w-xs h-48 object-cover rounded-lg border"
                  />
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
    </div>
  );
}
