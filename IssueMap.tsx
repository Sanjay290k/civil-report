import React, { useState } from 'react';
import { MapPin, Filter, AlertCircle, Clock, CheckCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Issue } from '../types';

interface IssueMapProps {
  issues: Issue[];
  onIssueSelect: (issue: Issue) => void;
}

export function IssueMap({ issues, onIssueSelect }: IssueMapProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedUrgency, setSelectedUrgency] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedDepartment, setSelectedDepartment] = useState<string>('all');

  const categories = ['all', 'pothole', 'streetlight', 'traffic signal', 'trash collection', 'water leak', 'graffiti', 'broken sidewalk', 'noise complaint', 'other'];
  const urgencyLevels = ['all', 'low', 'medium', 'high', 'critical'];
  const statuses = ['all', 'submitted', 'in-progress', 'resolved'];
  const departments = ['all', 'Public Works', 'Sanitation', 'Traffic and Transportation', 'Parks and Recreation', 'Utilities', 'Building and Safety'];

  const filteredIssues = issues.filter(issue => {
    return (selectedCategory === 'all' || issue.category === selectedCategory) &&
           (selectedUrgency === 'all' || issue.urgency === selectedUrgency) &&
           (selectedStatus === 'all' || issue.status === selectedStatus) &&
           (selectedDepartment === 'all' || (issue.assignedDepartment && issue.assignedDepartment === selectedDepartment));
  });

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'low': return 'bg-green-500';
      case 'medium': return 'bg-yellow-500';
      case 'high': return 'bg-orange-500';
      case 'critical': return 'bg-red-500';
      default: return 'bg-gray-500';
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'submitted': return 'bg-blue-100 text-blue-800';
      case 'in-progress': return 'bg-yellow-100 text-yellow-800';
      case 'resolved': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filter Issues
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block mb-2">Category</label>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map(category => (
                    <SelectItem key={category} value={category}>
                      {category.charAt(0).toUpperCase() + category.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block mb-2">Urgency</label>
              <Select value={selectedUrgency} onValueChange={setSelectedUrgency}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {urgencyLevels.map(urgency => (
                    <SelectItem key={urgency} value={urgency}>
                      {urgency.charAt(0).toUpperCase() + urgency.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block mb-2">Status</label>
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {statuses.map(status => (
                    <SelectItem key={status} value={status}>
                      {status.charAt(0).toUpperCase() + status.slice(1).replace('-', ' ')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block mb-2">Department</label>
              <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {departments.map(department => (
                    <SelectItem key={department} value={department}>
                      {department === 'all' ? 'All Departments' : department}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Mock Map Display */}
      <Card>
        <CardHeader>
          <CardTitle>Interactive Map</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-slate-100 rounded-lg p-8 min-h-[400px] relative overflow-hidden">
            {/* Mock map background */}
            <div className="absolute inset-0 bg-gradient-to-br from-green-50 to-blue-50 opacity-50"></div>
            <div className="relative z-10 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 h-full">
              {filteredIssues.slice(0, 12).map((issue, index) => (
                <div
                  key={issue.id}
                  className={`relative bg-white p-3 rounded-lg shadow-sm border-2 cursor-pointer hover:shadow-md transition-shadow ${getUrgencyColor(issue.urgency)} border-opacity-20`}
                  style={{
                    transform: `translate(${(index % 4) * 20}px, ${Math.floor(index / 4) * 30}px)`
                  }}
                  onClick={() => onIssueSelect(issue)}
                >
                  <div className="flex items-start gap-2">
                    <div className={`w-3 h-3 rounded-full ${getUrgencyColor(issue.urgency)} mt-1`}></div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{issue.title}</p>
                      <p className="text-sm text-gray-600 capitalize">{issue.category}</p>
                      <Badge className={`text-xs ${getStatusColor(issue.status)}`}>
                        {getStatusIcon(issue.status)}
                        <span className="ml-1">{issue.status}</span>
                      </Badge>
                    </div>
                  </div>
                  <MapPin className="absolute -top-2 -right-2 h-4 w-4 text-red-500" />
                </div>
              ))}
            </div>
            
            {filteredIssues.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No issues found matching your filters</p>
                </div>
              </div>
            )}
          </div>
          
          <div className="mt-4 text-sm text-gray-600 text-center">
            <p>Showing {filteredIssues.length} of {issues.length} reported issues</p>
            <p className="mt-1">Click on any marker to view issue details</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}