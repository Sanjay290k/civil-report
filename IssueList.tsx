3import React, { useState } from 'react';
import { Calendar, MapPin, User, Clock, AlertCircle, CheckCircle, Search, Filter } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Avatar, AvatarFallback } from './ui/avatar';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Issue } from '../types';

interface IssueListProps {
  issues: Issue[];
  onIssueSelect: (issue: Issue) => void;
}

export function IssueList({ issues, onIssueSelect }: IssueListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterDepartment, setFilterDepartment] = useState('all');
  const [filterUrgency, setFilterUrgency] = useState('all');

  const categories = ['all', 'pothole', 'streetlight', 'traffic signal', 'trash collection', 'water leak', 'graffiti', 'broken sidewalk', 'noise complaint', 'other'];
  const statuses = ['all', 'submitted', 'in-progress', 'resolved'];
  const departments = ['all', 'Public Works', 'Sanitation', 'Traffic and Transportation', 'Parks and Recreation', 'Utilities', 'Building and Safety'];
  const urgencyLevels = ['all', 'low', 'medium', 'high', 'critical'];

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

  const filteredAndSortedIssues = issues
    .filter(issue => {
      const matchesSearch = issue.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           issue.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           issue.location.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           (issue.assignedDepartment && issue.assignedDepartment.toLowerCase().includes(searchTerm.toLowerCase())) ||
                           issue.category.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = filterCategory === 'all' || issue.category === filterCategory;
      const matchesStatus = filterStatus === 'all' || issue.status === filterStatus;
      const matchesDepartment = filterDepartment === 'all' ||
        (issue.assignedDepartment && issue.assignedDepartment === filterDepartment);
      const matchesUrgency = filterUrgency === 'all' || issue.urgency === filterUrgency;

      return matchesSearch && matchesCategory && matchesStatus && matchesDepartment && matchesUrgency;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime();
        case 'oldest':
          return new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime();
        case 'urgency':
          const urgencyOrder = { critical: 4, high: 3, medium: 2, low: 1 };
          return (urgencyOrder[b.urgency as keyof typeof urgencyOrder] || 0) - 
                 (urgencyOrder[a.urgency as keyof typeof urgencyOrder] || 0);
        default:
          return 0;
      }
    });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 60) {
      return `${diffInMinutes} minutes ago`;
    } else if (diffInMinutes < 1440) {
      return `${Math.floor(diffInMinutes / 60)} hours ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Search & Filter Issues
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            <div>
              <Input
                placeholder="Search issues..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
            </div>
            <div>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger>
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest First</SelectItem>
                  <SelectItem value="oldest">Oldest First</SelectItem>
                  <SelectItem value="urgency">By Urgency</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Category" />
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
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger>
                  <SelectValue placeholder="Status" />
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
              <Select value={filterDepartment} onValueChange={setFilterDepartment}>
                <SelectTrigger>
                  <SelectValue placeholder="Department" />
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
            <div>
              <Select value={filterUrgency} onValueChange={setFilterUrgency}>
                <SelectTrigger>
                  <SelectValue placeholder="Urgency" />
                </SelectTrigger>
                <SelectContent>
                  {urgencyLevels.map(urgency => (
                    <SelectItem key={urgency} value={urgency}>
                      {urgency === 'all' ? 'All Urgencies' : urgency.charAt(0).toUpperCase() + urgency.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results Summary */}
      <div className="text-sm text-gray-600">
        Showing {filteredAndSortedIssues.length} of {issues.length} issues
      </div>

      {/* Issue Cards */}
      <div className="space-y-4">
        {filteredAndSortedIssues.map((issue) => (
          <Card key={issue.id} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => onIssueSelect(issue)}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-3">
                    <Badge className={getUrgencyColor(issue.urgency)}>
                      {issue.urgency}
                    </Badge>
                    <Badge className={getStatusColor(issue.status)}>
                      {getStatusIcon(issue.status)}
                      <span className="ml-1">{issue.status.replace('-', ' ')}</span>
                    </Badge>
                    <span className="text-sm text-gray-500 font-mono">{issue.reportId}</span>
                  </div>
                  
                  <h3 className="text-lg font-medium text-gray-900 mb-2">{issue.title}</h3>
                  <p className="text-gray-600 mb-4 line-clamp-2">{issue.description}</p>
                  
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <User className="h-4 w-4" />
                      <span className="capitalize">{issue.category}</span>
                    </div>
                    <div className="flex items-center gap-1 min-w-0 flex-1">
                      <MapPin className="h-4 w-4 flex-shrink-0" />
                      <span className="truncate">{issue.location.address || 'Location not provided'}</span>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <Calendar className="h-4 w-4" />
                      <span className="whitespace-nowrap">{formatDate(issue.submittedAt)}</span>
                    </div>
                  </div>
                </div>
                
                {issue.photo && (
                  <div className="ml-4 flex-shrink-0">
                    <div className="w-20 h-20 bg-gray-100 rounded-lg flex items-center justify-center">
                      <span className="text-xs text-gray-500">Photo attached</span>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredAndSortedIssues.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No issues found</h3>
            <p className="text-gray-600">Try adjusting your search terms or filters.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}