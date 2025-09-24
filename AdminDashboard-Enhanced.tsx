import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { Users, AlertTriangle, CheckCircle, Clock, TrendingUp, FileText, Settings, Edit3, Save, X, Plus, Calendar, User, Archive, ArchiveRestore, Trash2, Filter } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Textarea } from './ui/textarea';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Issue, ProgressEntry, IssueProgress } from '../types';
import DatabaseClient, { DatabaseProgressEntry } from '../utils/mysql/client';
import { toast } from 'sonner';
import { useArchival, ArchivedIssue, ArchivalStats } from '../hooks/useArchival';

interface AdminDashboardEnhancedProps {
  issues: Issue[];
  onUpdateIssueStatus: (id: number, status: 'submitted' | 'in-progress' | 'resolved' | 'archived', department?: string) => void;
  user: any;
}

export function AdminDashboardEnhanced({ issues, onUpdateIssueStatus, user }: AdminDashboardEnhancedProps) {
  const [selectedDepartment, setSelectedDepartment] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedUrgency, setSelectedUrgency] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);
  const [progressEntries, setProgressEntries] = useState<DatabaseProgressEntry[]>([]);
  const [isEditingProgress, setIsEditingProgress] = useState(false);
  const [editingEntry, setEditingEntry] = useState<DatabaseProgressEntry | null>(null);
  const [newProgressNote, setNewProgressNote] = useState('');
  const [newStatus, setNewStatus] = useState<'submitted' | 'in-progress' | 'resolved' | 'archived'>('submitted');
  const [estimatedCompletion, setEstimatedCompletion] = useState('');

  const departments = [
    'Public Works',
    'Sanitation',
    'Traffic & Transportation',
    'Parks & Recreation',
    'Utilities',
    'Building & Safety'
  ];

  // Analytics data
  const totalIssues = issues.length;
  const submittedIssues = issues.filter(i => i.status === 'submitted').length;
  const inProgressIssues = issues.filter(i => i.status === 'in-progress').length;
  const resolvedIssues = issues.filter(i => i.status === 'resolved').length;

  const categoryData = issues.reduce((acc, issue) => {
    acc[issue.category] = (acc[issue.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const chartData = Object.entries(categoryData).map(([category, count]) => ({
    category: category.charAt(0).toUpperCase() + category.slice(1),
    count
  }));

  const urgencyData = issues.reduce((acc, issue) => {
    acc[issue.urgency] = (acc[issue.urgency] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const pieData = Object.entries(urgencyData).map(([urgency, count]) => ({
    name: urgency.charAt(0).toUpperCase() + urgency.slice(1),
    value: count
  }));

  const COLORS = ['#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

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

  const getDepartmentForCategory = (category: string) => {
    switch (category) {
      case 'pothole':
      case 'broken sidewalk':
        return 'Public Works';
      case 'streetlight':
      case 'traffic signal':
        return 'Traffic & Transportation';
      case 'trash collection':
        return 'Sanitation';
      case 'water leak':
        return 'Utilities';
      case 'graffiti':
        return 'Building & Safety';
      default:
        return 'Public Works';
    }
  };

  // Load progress entries for selected issue
  useEffect(() => {
    if (selectedIssue) {
      loadProgressEntries(selectedIssue.id);
    }
  }, [selectedIssue]);

  const loadProgressEntries = async (issueId: number) => {
    try {
      const entries = await DatabaseClient.getProgressEntries(issueId);
      setProgressEntries(entries);
    } catch (error) {
      console.error('Error loading progress entries:', error);
      toast.error('Failed to load progress entries');
    }
  };

  const handleAddProgressEntry = async () => {
    if (!selectedIssue || !newProgressNote.trim()) {
      toast.error('Please select an issue and add a progress note');
      return;
    }

    try {
      const progressEntry: Omit<DatabaseProgressEntry, 'id' | 'createdAt' | 'updatedAt'> = {
        issueId: selectedIssue.id,
        status: newStatus,
        notes: newProgressNote,
        updatedBy: user?.id || 1,
        assignedDepartment: selectedIssue.assignedDepartment || null,
        estimatedCompletion: estimatedCompletion || null
      };

      await DatabaseClient.createProgressEntry(progressEntry);

      // Update issue status
      await onUpdateIssueStatus(selectedIssue.id, newStatus, selectedIssue.assignedDepartment || undefined);

      // Reload progress entries
      await loadProgressEntries(selectedIssue.id);

      // Reset form
      setNewProgressNote('');
      setNewStatus('submitted');
      setEstimatedCompletion('');

      toast.success('Progress entry added successfully');
    } catch (error) {
      console.error('Error adding progress entry:', error);
      toast.error('Failed to add progress entry');
    }
  };

  const handleEditProgressEntry = (entry: DatabaseProgressEntry) => {
    setEditingEntry(entry);
    setIsEditingProgress(true);
  };

  const handleSaveProgressEntry = async () => {
    if (!editingEntry) return;

    try {
      // Note: In a real implementation, you'd need an update method in DatabaseClient
      // For now, we'll create a new entry with updated information
      const updatedEntry: Omit<DatabaseProgressEntry, 'id' | 'createdAt'> = {
        ...editingEntry,
        notes: editingEntry.notes,
        status: editingEntry.status
      };

      // Create new progress entry
      await DatabaseClient.createProgressEntry(updatedEntry);

      // Reload progress entries
      if (selectedIssue) {
        await loadProgressEntries(selectedIssue.id);
      }

      setIsEditingProgress(false);
      setEditingEntry(null);
      toast.success('Progress entry updated successfully');
    } catch (error) {
      console.error('Error updating progress entry:', error);
      toast.error('Failed to update progress entry');
    }
  };

  const handleCancelEdit = () => {
    setIsEditingProgress(false);
    setEditingEntry(null);
  };

  const handleIssueSelect = (issue: Issue) => {
    setSelectedIssue(issue);
  };

  const handleBackToList = () => {
    setSelectedIssue(null);
    setProgressEntries([]);
  };

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <FileText className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm text-gray-600">Total Issues</p>
                <p className="text-2xl">{totalIssues}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Clock className="h-8 w-8 text-yellow-600" />
              <div className="ml-4">
                <p className="text-sm text-gray-600">Pending</p>
                <p className="text-2xl">{submittedIssues}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <AlertTriangle className="h-8 w-8 text-orange-600" />
              <div className="ml-4">
                <p className="text-sm text-gray-600">In Progress</p>
                <p className="text-2xl">{inProgressIssues}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <CheckCircle className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm text-gray-600">Resolved</p>
                <p className="text-2xl">{resolvedIssues}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="issues" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="issues">Issue Management</TabsTrigger>
          <TabsTrigger value="progress">Progress Tracking</TabsTrigger>
          <TabsTrigger value="archival">Archival Management</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="issues" className="space-y-6">
          {/* Issue Management */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Issue Management</CardTitle>
                <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Filter by department" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Departments</SelectItem>
                    {departments.map(dept => (
                      <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Report ID</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Urgency</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {issues.slice(0, 10).map((issue) => (
                    <TableRow key={issue.id}>
                      <TableCell className="font-mono text-sm">{issue.reportId}</TableCell>
                      <TableCell className="max-w-xs truncate">{issue.title}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="capitalize">
                          {issue.category}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={getUrgencyColor(issue.urgency)}>
                          {issue.urgency}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(issue.status)}>
                          {issue.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {issue.assignedDepartment || getDepartmentForCategory(issue.category)}
                      </TableCell>
                      <TableCell>
                        {new Date(issue.submittedAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleIssueSelect(issue)}
                        >
                          <Edit3 className="h-4 w-4 mr-1" />
                          Manage
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="progress" className="space-y-6">
          {selectedIssue ? (
            // Progress Tracking for Selected Issue
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Progress Tracking - {selectedIssue.title}</CardTitle>
                    <Button variant="outline" onClick={handleBackToList}>
                      Back to Issues
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Issue Summary */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
                    <div>
                      <Label className="text-sm text-gray-600">Report ID</Label>
                      <p className="font-mono">{selectedIssue.reportId}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-gray-600">Current Status</Label>
                      <Badge className={getStatusColor(selectedIssue.status)}>
                        {selectedIssue.status}
                      </Badge>
                    </div>
                    <div>
                      <Label className="text-sm text-gray-600">Department</Label>
                      <p>{selectedIssue.assignedDepartment || getDepartmentForCategory(selectedIssue.category)}</p>
                    </div>
                  </div>

                  {/* Add New Progress Entry */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Plus className="h-5 w-5" />
                        Add Progress Entry
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <Label htmlFor="status">Status</Label>
                        <Select value={newStatus} onValueChange={(value: any) => setNewStatus(value)}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="submitted">Submitted</SelectItem>
                            <SelectItem value="in-progress">In Progress</SelectItem>
                            <SelectItem value="resolved">Resolved</SelectItem>
                            <SelectItem value="archived">Archived</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor="estimated">Estimated Completion</Label>
                        <Input
                          id="estimated"
                          type="date"
                          value={estimatedCompletion}
                          onChange={(e) => setEstimatedCompletion(e.target.value)}
                        />
                      </div>

                      <div>
                        <Label htmlFor="notes">Progress Notes</Label>
                        <Textarea
                          id="notes"
                          placeholder="Describe the progress made on this issue..."
                          value={newProgressNote}
                          onChange={(e) => setNewProgressNote(e.target.value)}
                          rows={3}
                        />
                      </div>

                      <Button onClick={handleAddProgressEntry} className="w-full">
                        <Save className="h-4 w-4 mr-2" />
                        Add Progress Entry
                      </Button>
                    </CardContent>
                  </Card>

                  {/* Progress History */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Progress History</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {progressEntries.length === 0 ? (
                          <p className="text-gray-500 text-center py-8">No progress entries yet</p>
                        ) : (
                          progressEntries.map((entry) => (
                            <div key={entry.id} className="border rounded-lg p-4">
                              <div className="flex items-start justify-between mb-2">
                                <div className="flex items-center gap-2">
                                  <Badge className={getStatusColor(entry.status)}>
                                    {entry.status}
                                  </Badge>
                                  <span className="text-sm text-gray-500">
                                    {new Date(entry.updatedAt).toLocaleString()}
                                  </span>
                                </div>
                                <div className="flex gap-2">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleEditProgressEntry(entry)}
                                  >
                                    <Edit3 className="h-3 w-3" />
                                  </Button>
                                </div>
                              </div>
                              <p className="text-gray-700">{entry.notes}</p>
                              {entry.estimatedCompletion && (
                                <div className="mt-2 text-sm text-gray-500">
                                  <Calendar className="h-3 w-3 inline mr-1" />
                                  Estimated completion: {new Date(entry.estimatedCompletion).toLocaleDateString()}
                                </div>
                              )}
                            </div>
                          ))
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </CardContent>
              </Card>
            </div>
          ) : (
            // Issue Selection
            <Card>
              <CardHeader>
                <CardTitle>Select an Issue to Track Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {issues.slice(0, 6).map((issue) => (
                    <Card
                      key={issue.id}
                      className="cursor-pointer hover:shadow-md transition-shadow"
                      onClick={() => handleIssueSelect(issue)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <Badge className={getStatusColor(issue.status)}>
                            {issue.status}
                          </Badge>
                          <Badge className={getUrgencyColor(issue.urgency)}>
                            {issue.urgency}
                          </Badge>
                        </div>
                        <h3 className="font-medium mb-2">{issue.title}</h3>
                        <p className="text-sm text-gray-600 mb-2 capitalize">{issue.category}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(issue.submittedAt).toLocaleDateString()}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          {/* Analytics Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Issues by Category</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="category" angle={-45} textAnchor="end" height={80} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="#3B82F6" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Urgency Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Department Performance */}
          <Card>
            <CardHeader>
              <CardTitle>Department Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {departments.map(dept => {
                  const deptIssues = issues.filter(i => getDepartmentForCategory(i.category) === dept);
                  const resolved = deptIssues.filter(i => i.status === 'resolved').length;
                  const resolutionRate = deptIssues.length > 0 ? (resolved / deptIssues.length * 100).toFixed(1) : '0';

                  return (
                    <Card key={dept} className="p-4">
                      <h4 className="text-sm font-medium text-gray-900">{dept}</h4>
                      <div className="mt-2">
                        <p className="text-2xl">{resolutionRate}%</p>
                        <p className="text-sm text-gray-600">Resolution Rate</p>
                        <p className="text-sm text-gray-500">{deptIssues.length} total issues</p>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="archival" className="space-y-6">
          <ArchivalManagementTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ArchivalManagementTab() {
  const {
    archivedIssues,
    archivalStats,
    isLoading,
    isArchiving,
    isRestoring,
    loadArchivedIssues,
    loadArchivalStats,
    archiveIssue,
    restoreArchivedIssue,
    runAutomaticArchival,
    filters,
    setFilters,
    clearFilters
  } = useArchival();

  const [selectedIssue, setSelectedIssue] = useState<ArchivedIssue | null>(null);
  const [archiveReason, setArchiveReason] = useState('');
  const [showArchiveDialog, setShowArchiveDialog] = useState(false);
  const [issueToArchive, setIssueToArchive] = useState<number | null>(null);

  useEffect(() => {
    loadArchivedIssues();
    loadArchivalStats();
  }, []);

  const handleArchiveIssue = async (issueId: number) => {
    setIssueToArchive(issueId);
    setShowArchiveDialog(true);
  };

  const confirmArchive = async () => {
    if (issueToArchive) {
      const success = await archiveIssue(issueToArchive, archiveReason);
      if (success) {
        setShowArchiveDialog(false);
        setIssueToArchive(null);
        setArchiveReason('');
      }
    }
  };

  const handleRestoreIssue = async (archivedIssueId: number) => {
    await restoreArchivedIssue(archivedIssueId);
  };

  const handleRunAutomaticArchival = async () => {
    await runAutomaticArchival();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'submitted': return 'bg-blue-100 text-blue-800';
      case 'in-progress': return 'bg-yellow-100 text-yellow-800';
      case 'resolved': return 'bg-green-100 text-green-800';
      case 'archived': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'low': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'critical': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Archival Stats */}
      {archivalStats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Archive className="h-8 w-8 text-purple-600" />
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Total Archived</p>
                  <p className="text-2xl">{archivalStats.totalArchived}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Clock className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm text-gray-600">This Week</p>
                  <p className="text-2xl">{archivalStats.archivedThisWeek}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Calendar className="h-8 w-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm text-gray-600">This Month</p>
                  <p className="text-2xl">{archivalStats.archivedThisMonth}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <TrendingUp className="h-8 w-8 text-orange-600" />
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Departments</p>
                  <p className="text-2xl">{Object.keys(archivalStats.byDepartment).length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-4">
        <Button
          onClick={handleRunAutomaticArchival}
          disabled={isArchiving}
          className="flex items-center gap-2"
        >
          <Archive className="h-4 w-4" />
          {isArchiving ? 'Running...' : 'Run Automatic Archival'}
        </Button>

        <Button
          variant="outline"
          onClick={clearFilters}
          className="flex items-center gap-2"
        >
          <Filter className="h-4 w-4" />
          Clear Filters
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="department">Department</Label>
              <Select
                value={filters.department || ''}
                onValueChange={(value: string) => setFilters({ ...filters, department: value || undefined })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Departments" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Departments</SelectItem>
                  <SelectItem value="Public Works">Public Works</SelectItem>
                  <SelectItem value="Sanitation">Sanitation</SelectItem>
                  <SelectItem value="Traffic & Transportation">Traffic & Transportation</SelectItem>
                  <SelectItem value="Parks & Recreation">Parks & Recreation</SelectItem>
                  <SelectItem value="Utilities">Utilities</SelectItem>
                  <SelectItem value="Building & Safety">Building & Safety</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="category">Category</Label>
              <Select
                value={filters.category || ''}
                onValueChange={(value: string) => setFilters({ ...filters, category: value || undefined })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Categories</SelectItem>
                  <SelectItem value="pothole">Pothole</SelectItem>
                  <SelectItem value="broken sidewalk">Broken Sidewalk</SelectItem>
                  <SelectItem value="streetlight">Streetlight</SelectItem>
                  <SelectItem value="traffic signal">Traffic Signal</SelectItem>
                  <SelectItem value="trash collection">Trash Collection</SelectItem>
                  <SelectItem value="water leak">Water Leak</SelectItem>
                  <SelectItem value="graffiti">Graffiti</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="dateFrom">From Date</Label>
              <Input
                id="dateFrom"
                type="date"
                value={filters.dateFrom || ''}
                onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value || undefined })}
              />
            </div>

            <div>
              <Label htmlFor="dateTo">To Date</Label>
              <Input
                id="dateTo"
                type="date"
                value={filters.dateTo || ''}
                onChange={(e) => setFilters({ ...filters, dateTo: e.target.value || undefined })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Archived Issues Table */}
      <Card>
        <CardHeader>
          <CardTitle>Archived Issues</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">
              <p>Loading archived issues...</p>
            </div>
          ) : archivedIssues.length === 0 ? (
            <div className="text-center py-8">
              <Archive className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No archived issues found</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Report ID</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Urgency</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Archived</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {archivedIssues.map((issue) => (
                  <TableRow key={issue.id}>
                    <TableCell className="font-mono text-sm">{issue.reportId}</TableCell>
                    <TableCell className="max-w-xs truncate">{issue.title}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize">
                        {issue.category}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={getUrgencyColor(issue.urgency)}>
                        {issue.urgency}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(issue.status)}>
                        {issue.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {issue.assignedDepartment || 'Unassigned'}
                    </TableCell>
                    <TableCell>
                      {new Date(issue.archivedAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleRestoreIssue(issue.id)}
                          disabled={isRestoring}
                        >
                          <ArchiveRestore className="h-4 w-4 mr-1" />
                          Restore
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Archive Dialog */}
      {showArchiveDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Archive Issue</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="archiveReason">Reason for Archival (Optional)</Label>
                <Textarea
                  id="archiveReason"
                  placeholder="Enter reason for archiving this issue..."
                  value={archiveReason}
                  onChange={(e) => setArchiveReason(e.target.value)}
                  rows={3}
                />
              </div>

              <div className="flex gap-2 justify-end">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowArchiveDialog(false);
                    setIssueToArchive(null);
                    setArchiveReason('');
                  }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={confirmArchive}
                  disabled={isArchiving}
                >
                  {isArchiving ? 'Archiving...' : 'Archive Issue'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
