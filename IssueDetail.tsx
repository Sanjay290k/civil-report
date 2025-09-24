import React, { useMemo, useEffect } from 'react';
import { Calendar, MapPin, User, ArrowLeft, MessageSquare, Clock, AlertCircle, CheckCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Separator } from './ui/separator';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Issue } from '../types';

interface IssueDetailProps {
  issue: Issue | null;
  onBack: () => void;
}

export function IssueDetail({ issue, onBack }: IssueDetailProps) {
  if (!issue) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No issue selected</h3>
          <p className="text-gray-600">Select an issue from the map or list to view details.</p>
        </CardContent>
      </Card>
    );
  }

  const photoUrl = useMemo(() => {
    if (issue.photo) {
      return issue.photo; // Photo is now a string URL
    }
    return null;
  }, [issue.photo]);

  useEffect(() => {
    return () => {
      if (photoUrl) {
        URL.revokeObjectURL(photoUrl);
      }
    };
  }, [photoUrl]);

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'low': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'critical': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'submitted': return 'bg-blue-100 text-blue-800';
      case 'in-progress': return 'bg-yellow-100 text-yellow-800';
      case 'resolved': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'submitted': return <Clock className="h-4 w-4" />;
      case 'in-progress': return <AlertCircle className="h-4 w-4" />;
      case 'resolved': return <CheckCircle className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const getDepartmentForCategory = (category: string) => {
    switch (category) {
      case 'pothole':
      case 'broken sidewalk':
        return 'Public Works Department';
      case 'streetlight':
      case 'traffic signal':
        return 'Traffic & Transportation';
      case 'trash collection':
        return 'Sanitation Department';
      case 'water leak':
        return 'Utilities Department';
      case 'graffiti':
        return 'Building & Safety';
      default:
        return 'Public Works Department';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const mockUpdates = [
    {
      date: issue.submittedAt,
      status: 'submitted',
      message: 'Issue reported and submitted for review',
      user: 'System'
    },
    {
      date: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      status: 'acknowledged',
      message: 'Issue acknowledged by department staff',
      user: getDepartmentForCategory(issue.category)
    }
  ];

  if (issue.status !== 'submitted') {
    mockUpdates.push({
      date: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
      status: 'in-progress',
      message: 'Work crew assigned and repair scheduled',
      user: getDepartmentForCategory(issue.category)
    });
  }

  if (issue.status === 'resolved') {
    mockUpdates.push({
      date: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
      status: 'resolved',
      message: 'Issue has been successfully resolved',
      user: getDepartmentForCategory(issue.category)
    });
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <h1 className="text-2xl font-bold text-gray-900">Issue Details</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Issue Details */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-xl mb-2">{issue.title}</CardTitle>
                  <div className="flex items-center gap-3 mb-4">
                    <Badge className={getUrgencyColor(issue.urgency)}>
                      {issue.urgency.toUpperCase()}
                    </Badge>
                    <Badge className={getStatusColor(issue.status)}>
                      {getStatusIcon(issue.status)}
                      <span className="ml-1">{issue.status.replace('-', ' ').toUpperCase()}</span>
                    </Badge>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">Report ID</p>
                  <p className="font-mono text-sm">{issue.reportId}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div>
                  <h4 className="font-medium mb-2">Description</h4>
                  <p className="text-gray-700">{issue.description}</p>
                </div>

                {issue.photo && (
                  <div>
                    <h4 className="font-medium mb-2">Attached Photo</h4>
                    <div className="w-full max-w-md bg-gray-100 rounded-lg p-8 text-center">
                      <ImageWithFallback
                        src={photoUrl || undefined}
                        alt="Issue photo"
                        className="w-full h-48 object-cover rounded-lg"
                      />
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-2 text-gray-600">
                    <User className="h-4 w-4" />
                    <div>
                      <p className="text-sm font-medium">Category</p>
                      <p className="capitalize">{issue.category}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <Calendar className="h-4 w-4" />
                    <div>
                      <p className="text-sm font-medium">Submitted</p>
                      <p>{formatDate(issue.submittedAt)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600 md:col-span-2">
                    <MapPin className="h-4 w-4" />
                    <div>
                      <p className="text-sm font-medium">Location</p>
                      <p>{issue.location || 'Location not provided'}</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Status Updates Timeline */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Status Updates
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockUpdates.map((update, index) => (
                  <div key={index} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className={`w-3 h-3 rounded-full ${getStatusColor(update.status).includes('blue') ? 'bg-blue-500' : 
                        getStatusColor(update.status).includes('yellow') ? 'bg-yellow-500' : 'bg-green-500'}`} />
                      {index < mockUpdates.length - 1 && <div className="w-0.5 h-8 bg-gray-200 mt-2" />}
                    </div>
                    <div className="flex-1 pb-4">
                      <div className="flex items-center justify-between mb-1">
                        <p className="font-medium capitalize">{update.status.replace('-', ' ')}</p>
                        <p className="text-sm text-gray-500">{formatDate(update.date)}</p>
                      </div>
                      <p className="text-gray-700 text-sm mb-1">{update.message}</p>
                      <p className="text-gray-500 text-xs">By {update.user}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Assignment Info */}
          <Card>
            <CardHeader>
              <CardTitle>Assignment</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Assigned Department</p>
                  <p className="font-medium">{getDepartmentForCategory(issue.category)}</p>
                </div>
                <Separator />
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Priority Level</p>
                  <Badge className={getUrgencyColor(issue.urgency)}>
                    {issue.urgency.toUpperCase()}
                  </Badge>
                </div>
                <Separator />
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Estimated Resolution</p>
                  <p className="text-sm">
                    {issue.urgency === 'critical' ? '24 hours' :
                     issue.urgency === 'high' ? '3-5 days' :
                     issue.urgency === 'medium' ? '1-2 weeks' : '2-4 weeks'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Location Map Placeholder */}
          <Card>
            <CardHeader>
              <CardTitle>Location</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-gray-100 rounded-lg p-8 text-center h-40 flex items-center justify-center">
                <div>
                  <MapPin className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">Interactive map would be here</p>
                </div>
              </div>
              <p className="text-sm text-gray-600 mt-2">{issue.location || 'Location not provided'}</p>
            </CardContent>
          </Card>

          {/* Contact Info */}
          <Card>
            <CardHeader>
              <CardTitle>Need Help?</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <p className="text-sm text-gray-600">
                  For questions about this issue, contact the assigned department:
                </p>
                <div className="text-sm">
                  <p className="font-medium">{getDepartmentForCategory(issue.category)}</p>
                  <p className="text-gray-600">Phone: (555) 123-4567</p>
                  <p className="text-gray-600">Email: help@city.gov</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}