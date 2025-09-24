import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { Users, AlertTriangle, CheckCircle, Clock, TrendingUp, FileText, Settings, RefreshCw, Database } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { toast } from 'sonner';
import DatabaseClient, { DatabaseIssue } from '../utils/mysql/client';
import AutomatedRoutingService from '../utils/automatedRoutingService';
import { Issue } from '../types';

interface AdminDashboardProps {
  issues: Issue[];
  onUpdateIssueStatus: (id: number, status: string, department?: string) => void;
  userRole?: string;
  userDepartmentId?: string;
}

export function AdminDashboard({ issues, onUpdateIssueStatus, userRole, userDepartmentId }: AdminDashboardProps) {
  const [selectedDepartment, setSelectedDepartment] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(false);
  const [routingStats, setRoutingStats] = useState<any>(null);
  const [departments, setDepartments] = useState<any[]>([]);

  // Load departments and routing statistics
  useEffect(() => {
    loadDepartments();
    loadRoutingStats();
  }, []);

  const loadDepartments = async () => {
    try {
      const depts = await DatabaseClient.getDepartments();
      setDepartments(depts);
    } catch (error) {
      console.error('Error loading departments:', error);
    }
  };

  const loadRoutingStats = async () => {
    try {
      // Get stats for all departments
      const allStats: any = {};
      for (const dept of departments) {
        const stats = await AutomatedRoutingService.getDepartmentRoutingStats(dept.id);
        allStats[dept.name] = stats;
      }
      setRoutingStats(allStats);
    } catch (error) {
      console.error('Error loading routing stats:', error);
    }
  };

  // Filter issues based on user permissions
  const filteredIssues = issues.filter(issue => {
    if (userRole === 'admin') {
      return true; // Admin sees all issues
    } else if (userRole === 'department_admin' && userDepartmentId) {
      return issue.assignedDepartment && issue.assignedDepartment === userDepartmentId;
    }
    return false;
  });

  // Filter by selected department
  const departmentFilteredIssues = selectedDepartment === 'all'
    ? filteredIssues
    : filteredIssues.filter(issue => {
        const issueDept = issue.assignedDepartment?.toLowerCase().trim();
        const selectedDept = selectedDepartment.toLowerCase().trim();
        return issueDept && issueDept === selectedDept;
      });

  // Analytics data
  const totalIssues = filteredIssues.length;
  const submittedIssues = filteredIssues.filter(i => i.status === 'submitted').length;
  const inProgressIssues = filteredIssues.filter(i => i.status === 'in-progress').length;
  const resolvedIssues = filteredIssues.filter(i => i.status === 'resolved').length;

  const categoryData = filteredIssues.reduce((acc, issue) => {
    acc[issue.category] = (acc[issue.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const chartData = Object.entries(categoryData).map(([category, count]) => ({
    category: category.charAt(0).toUpperCase() + category.slice(1),
    count
  }));

  const urgencyData = filteredIssues.reduce((acc, issue) => {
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
      case 'archived': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleReassignIssue = async (issueId: number, newDepartment: string) => {
    try {
      setIsLoading(true);
      await AutomatedRoutingService.reassignIssue(issueId, newDepartment, 1); // 1 is the user ID
      toast.success(`Issue reassigned to ${newDepartment}`);
      // Refresh issues would be handled by parent component
    } catch (error) {
      console.error('Error reassigning issue:', error);
      toast.error('Failed to reassign issue');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResolveIssue = async (issueId: number) => {
    try {
      setIsLoading(true);
      await onUpdateIssueStatus(issueId, 'resolved');
      toast.success('Issue marked as resolved');
    } catch (error) {
      console.error('Error resolving issue:', error);
      toast.error('Failed to resolve issue');
    } finally {
      setIsLoading(false);
    }
  };

  const handleArchiveOldIssues = async () => {
    try {
      setIsLoading(true);
      const archivedCount = await DatabaseClient.archiveOldIssues();
      toast.success(`Archived ${archivedCount} old issues`);
      // Refresh issues would be handled by parent component
    } catch (error) {
      console.error('Error archiving issues:', error);
      toast.error('Failed to archive old issues');
    } finally {
      setIsLoading(false);
    }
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
                {userRole === 'department_admin' && userDepartmentId && (
                  <p className="text-xs text-gray-500">Your Department</p>
                )}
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
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="issues">Issue Management</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="routing">Routing Stats</TabsTrigger>
        </TabsList>

        <TabsContent value="issues" className="space-y-6">
          {/* Issue Management */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Issue Management</CardTitle>
                <div className="flex gap-2">
                  {userRole === 'admin' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleArchiveOldIssues}
                      disabled={isLoading}
                    >
                      <Database className="h-4 w-4 mr-2" />
                      Archive Old
                    </Button>
                  )}
                  <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Filter by department" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Departments</SelectItem>
                      {departments.map(dept => (
                        <SelectItem key={dept.id} value={dept.name}>{dept.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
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
                  {departmentFilteredIssues.slice(0, 10).map((issue) => (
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
                        {new Date(issue.submittedAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          {issue.status === 'submitted' && userRole === 'admin' && (
                            <Select onValueChange={(dept: string) => handleReassignIssue(issue.id, dept)}>
                              <SelectTrigger className="w-32">
                                <SelectValue placeholder="Reassign" />
                              </SelectTrigger>
                              <SelectContent>
                                {departments.map(dept => (
                                  <SelectItem key={dept.id} value={dept.name}>{dept.name}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          )}
                          {issue.status === 'in-progress' && (
                            <Button
                              size="sm"
                              onClick={() => handleResolveIssue(issue.id)}
                              disabled={isLoading}
                            >
                              Resolve
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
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
                  const deptIssues = filteredIssues.filter(i => i.assignedDepartment && i.assignedDepartment === dept.name);
                  const resolved = deptIssues.filter(i => i.status === 'resolved').length;
                  const resolutionRate = deptIssues.length > 0 ? (resolved / deptIssues.length * 100).toFixed(1) : '0';

                  return (
                    <Card key={dept.id} className="p-4">
                      <h4 className="text-sm font-medium text-gray-900">{dept.name}</h4>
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

        <TabsContent value="routing" className="space-y-6">
          {/* Routing Statistics */}
          {routingStats && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Routing Performance</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Total Assignments</span>
                      <span className="font-medium">{routingStats.totalAssignments}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Average Confidence</span>
                      <span className="font-medium">{(routingStats.averageConfidence * 100).toFixed(1)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Reassignments</span>
                      <span className="font-medium">{routingStats.reassignments}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Department Load</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {departments.map(dept => {
                      const load = routingStats.departmentLoad?.[dept.name] || 0;
                      return (
                        <div key={dept.id} className="flex justify-between items-center">
                          <span className="text-sm">{dept.name}</span>
                          <div className="flex items-center gap-2">
                            <div className="w-16 bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-blue-600 h-2 rounded-full"
                                style={{ width: `${Math.min(load * 10, 100)}%` }}
                              />
                            </div>
                            <span className="text-sm text-gray-600">{load}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
