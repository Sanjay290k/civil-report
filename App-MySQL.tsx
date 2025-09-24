import React, { useState, useEffect } from 'react';
import { Toaster } from './components/ui/sonner';
import { Button } from './components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './components/ui/card';
import { Badge } from './components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import {
  MapPin,
  AlertTriangle,
  Users,
  TrendingUp,
  Plus,
  Shield,
  Eye,
  BarChart3,
  FileText,
  Settings,
  LogOut,
  Loader2,
  Menu
} from 'lucide-react';
import { ReportIssueForm } from './components/ReportIssueForm';
import { IssueMap } from './components/IssueMap';
import { IssueList } from './components/IssueList';
import { IssueDetail } from './components/IssueDetail';
import { AdminDashboard } from './components/AdminDashboard';
import { AuthFormEnhanced } from './components/AuthFormEnhanced';
import { PWAInstallPrompt } from './components/PWAInstallPrompt';
import { MobileNavigation } from './components/MobileNavigation';
import { OfflineBanner, ConnectionStatus } from './components/OfflineBanner';
import { MobileOptimizations } from './components/MobileOptimizations';
import { ImageWithFallback } from './components/figma/ImageWithFallback';
import { useAuthMySQL } from './hooks/useAuthMySQL';
import { usePWA } from './hooks/usePWA';
import { toast } from 'sonner';
import { Issue } from './types';

function App() {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user, isAuthenticated, isLoading, logout, setUser, setIsAuthenticated, hasPermission, isDepartmentAdmin, isSuperAdmin } = useAuthMySQL();
  const { isInstalled } = usePWA();

  // Mock initial data
  useEffect(() => {
    const mockIssues: Issue[] = [
      {
        id: 1,
        title: 'Large pothole on Main Street',
        description: 'There is a significant pothole near the intersection of Main Street and 5th Avenue. It\'s causing damage to vehicles and creating a safety hazard.',
        category: 'pothole',
        urgency: 'high',
        status: 'in-progress',
        location: '123 Main Street, Springfield',
        coordinates: { lat: 40.7128, lng: -74.0060 },
        submittedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        reportId: 'RPT-1001',
        assignedDepartment: 'Public Works'
      },
      {
        id: 2,
        title: 'Broken streetlight in parking lot',
        description: 'The streetlight in the municipal parking lot has been out for several days, creating unsafe conditions at night.',
        category: 'streetlight',
        urgency: 'medium',
        status: 'submitted',
        location: 'Municipal Parking Lot, Elm Street',
        coordinates: { lat: 40.7589, lng: -73.9851 },
        submittedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        reportId: 'RPT-1002'
      },
      {
        id: 3,
        title: 'Overflowing trash bins at park',
        description: 'Multiple trash bins at Riverside Park are overflowing. This is attracting pests and creating an unsanitary environment.',
        category: 'trash collection',
        urgency: 'medium',
        status: 'resolved',
        location: 'Riverside Park, Park Avenue',
        coordinates: { lat: 40.7831, lng: -73.9712 },
        submittedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        reportId: 'RPT-1003',
        assignedDepartment: 'Sanitation'
      },
      {
        id: 4,
        title: 'Water leak on Oak Street',
        description: 'Visible water leak from underground pipe, causing flooding on the sidewalk.',
        category: 'water leak',
        urgency: 'critical',
        status: 'in-progress',
        location: '456 Oak Street',
        coordinates: { lat: 40.7500, lng: -73.9800 },
        submittedAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
        reportId: 'RPT-1004',
        assignedDepartment: 'Utilities'
      },
      {
        id: 5,
        title: 'Graffiti on community center wall',
        description: 'Large graffiti tag appeared on the side wall of the community center building.',
        category: 'graffiti',
        urgency: 'low',
        status: 'submitted',
        location: '789 Community Drive',
        coordinates: { lat: 40.7400, lng: -73.9900 },
        submittedAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
        reportId: 'RPT-1005'
      }
    ];
    setIssues(mockIssues);
  }, []);

  const handleNewIssue = (newIssue: Omit<Issue, 'coordinates'>) => {
    const issueWithCoords: Issue = {
      ...newIssue,
      coordinates: {
        lat: 40.7128 + (Math.random() - 0.5) * 0.1,
        lng: -74.0060 + (Math.random() - 0.5) * 0.1
      }
    };
    setIssues(prev => [issueWithCoords, ...prev]);
  };

  const handleUpdateIssueStatus = (id: number, status: 'submitted' | 'in-progress' | 'resolved' | 'archived', department?: string) => {
    setIssues(prev => prev.map(issue =>
      issue.id === id
        ? { ...issue, status, assignedDepartment: department || issue.assignedDepartment }
        : issue
    ));
  };

  const handleIssueSelect = (issue: Issue) => {
    setSelectedIssue(issue);
    setActiveTab('issue-detail');
  };

  const handleBackToList = () => {
    setSelectedIssue(null);
    setActiveTab('issues');
  };

  const handleLogin = (userData: any) => {
    setUser(userData);
    setIsAuthenticated(true);

    // Enhanced login notification with role-specific message
    const roleMessage = userData.role === 'admin'
      ? 'You have access to the administrative dashboard and all management tools.'
      : userData.role === 'department_admin'
      ? `You have access to ${userData.departmentId?.replace('-', ' ')} department tools.`
      : 'You can now report issues and track their progress in your community.';

    toast.success(`Welcome back, ${userData.name}!`, {
      description: roleMessage,
      duration: 4000,
    });
  };

  const handleLogout = async () => {
    await logout();
    setActiveTab('dashboard');
    toast.info('You have been logged out successfully.');
  };

  const statsData = {
    total: issues.length,
    pending: issues.filter(i => i.status === 'submitted').length,
    inProgress: issues.filter(i => i.status === 'in-progress').length,
    resolved: issues.filter(i => i.status === 'resolved').length
  };

  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Show auth form if not authenticated
  if (!isAuthenticated) {
    return (
      <>
        <Toaster />
        <AuthFormEnhanced onLogin={handleLogin} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-0">
      <MobileOptimizations />
      <Toaster />
      <PWAInstallPrompt />
      <OfflineBanner />

      {/* Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <AlertTriangle className="h-8 w-8 text-blue-600 mr-3" />
              <div>
                <h1 className="text-xl font-bold text-gray-900">CivicReport</h1>
                <p className="text-sm text-gray-600 hidden md:block">Community Issue Reporting System</p>
              </div>
            </div>

            <div className="flex items-center gap-2 md:gap-4">
              <ConnectionStatus />
              <div className="text-right hidden md:block">
                <p className="text-sm">{user?.name}</p>
                <p className="text-xs text-gray-600">{user?.email}</p>
              </div>
              <Badge variant={user?.role === 'admin' ? 'default' : user?.role === 'department_admin' ? 'secondary' : 'outline'} className="hidden md:flex">
                {user?.role === 'admin' ? <Shield className="h-3 w-3 mr-1" /> :
                 user?.role === 'department_admin' ? <Settings className="h-3 w-3 mr-1" /> :
                 <Users className="h-3 w-3 mr-1" />}
                {user?.role === 'admin' ? 'Super Admin' :
                 user?.role === 'department_admin' ? 'Department Admin' : 'Citizen'}
              </Badge>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="hidden md:flex"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>

              {/* Mobile menu button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Mobile user info dropdown */}
          {isMobileMenuOpen && (
            <div className="md:hidden border-t bg-white p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-sm font-medium">{user?.name}</p>
                  <p className="text-xs text-gray-600">{user?.email}</p>
                </div>
                <Badge variant={user?.role === 'admin' ? 'default' : user?.role === 'department_admin' ? 'secondary' : 'outline'}>
                  {user?.role === 'admin' ? <Shield className="h-3 w-3 mr-1" /> :
                   user?.role === 'department_admin' ? <Settings className="h-3 w-3 mr-1" /> :
                   <Users className="h-3 w-3 mr-1" />}
                  {user?.role === 'admin' ? 'Super Admin' :
                   user?.role === 'department_admin' ? 'Dept Admin' : 'Citizen'}
                </Badge>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="w-full"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 md:py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          {/* Desktop Navigation */}
          <TabsList className="hidden md:grid w-full grid-cols-2 lg:grid-cols-5 mb-8">
            <TabsTrigger value="dashboard" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </TabsTrigger>
            <TabsTrigger value="report" className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Report Issue</span>
            </TabsTrigger>
            <TabsTrigger value="map" className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              <span className="hidden sm:inline">Map View</span>
            </TabsTrigger>
            <TabsTrigger value="issues" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              <span className="hidden sm:inline">All Issues</span>
            </TabsTrigger>
            {(user?.role === 'admin' || user?.role === 'department_admin') && (
              <TabsTrigger value="admin" className="flex items-center gap-2">
                <Settings className="h-4 w-4" />
                <span className="hidden sm:inline">Admin</span>
              </TabsTrigger>
            )}
          </TabsList>

          {/* Dashboard */}
          <TabsContent value="dashboard" className="space-y-6">
            {/* Welcome Section */}
            <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold mb-2">Welcome, {user?.name}!</h2>
                    <p className="opacity-90">
                      {user?.role === 'admin'
                        ? 'Manage and resolve community issues from your administrative dashboard.'
                        : user?.role === 'department_admin'
                        ? `Manage ${user?.departmentId?.replace('-', ' ')} department issues and track resolution progress.`
                        : 'Help improve your community by reporting and tracking civic issues.'}
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge variant="secondary" className="bg-white text-blue-600">
                      {user?.role === 'admin' ? 'Super Admin' :
                       user?.role === 'department_admin' ? 'Department Admin' : 'Citizen'}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <FileText className="h-8 w-8 text-blue-600" />
                    <div className="ml-4">
                      <p className="text-sm text-gray-600">Total Reports</p>
                      <p className="text-2xl">{statsData.total}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <AlertTriangle className="h-8 w-8 text-yellow-600" />
                    <div className="ml-4">
                      <p className="text-sm text-gray-600">Pending</p>
                      <p className="text-2xl">{statsData.pending}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <Settings className="h-8 w-8 text-orange-600" />
                    <div className="ml-4">
                      <p className="text-sm text-gray-600">In Progress</p>
                      <p className="text-2xl">{statsData.inProgress}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <TrendingUp className="h-8 w-8 text-green-600" />
                    <div className="ml-4">
                      <p className="text-sm text-gray-600">Resolved</p>
                      <p className="text-2xl">{statsData.resolved}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Hero Section */}
            <Card className="overflow-hidden">
              <CardContent className="p-0">
                <div className="relative">
                  <ImageWithFallback
                    src="https://images.unsplash.com/photo-1683465559086-a2675a83841a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaXR5JTIwZ292ZXJubWVudCUyMGJ1aWxkaW5nJTIwbXVuaWNpcGFsfGVufDF8fHx8MTc1NzYxNTk2M3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                    alt="City Government Building"
                    className="w-full h-64 object-cover"
                  />
                  <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                    <div className="text-center text-white">
                      <h2 className="text-3xl font-bold mb-4">Help Improve Your Community</h2>
                      <p className="text-lg mb-6">Report civic issues and track their resolution in real-time</p>
                      <Button
                        size="lg"
                        onClick={() => setActiveTab('report')}
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        <Plus className="h-5 w-5 mr-2" />
                        Report an Issue
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recent Issues */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Issues</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {issues.slice(0, 5).map((issue) => (
                    <div
                      key={issue.id}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100"
                      onClick={() => handleIssueSelect(issue)}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-3 h-3 rounded-full ${
                          issue.urgency === 'critical' ? 'bg-red-500' :
                          issue.urgency === 'high' ? 'bg-orange-500' :
                          issue.urgency === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                        }`} />
                        <div>
                          <p className="font-medium">{issue.title}</p>
                          <p className="text-sm text-gray-600 capitalize">{issue.category}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge className={
                          issue.status === 'resolved' ? 'bg-green-100 text-green-800' :
                          issue.status === 'in-progress' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-blue-100 text-blue-800'
                        }>
                          {issue.status.replace('-', ' ')}
                        </Badge>
                        <p className="text-sm text-gray-500 mt-1">
                          {new Date(issue.submittedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Report Issue */}
          <TabsContent value="report">
            <ReportIssueForm onSubmit={handleNewIssue} />
          </TabsContent>

          {/* Map View */}
          <TabsContent value="map">
            <IssueMap issues={issues} onIssueSelect={handleIssueSelect} />
          </TabsContent>

          {/* Issues List */}
          <TabsContent value="issues">
            <IssueList issues={issues} onIssueSelect={handleIssueSelect} />
          </TabsContent>

          {/* Issue Detail */}
          <TabsContent value="issue-detail">
            <IssueDetail issue={selectedIssue} onBack={handleBackToList} />
          </TabsContent>

          {/* Admin Dashboard */}
          {(user?.role === 'admin' || user?.role === 'department_admin') && (
            <TabsContent value="admin">
              <AdminDashboard issues={issues} onUpdateIssueStatus={handleUpdateIssueStatus} />
            </TabsContent>
          )}
        </Tabs>
      </main>

      {/* Mobile Navigation */}
      <MobileNavigation
        activeTab={activeTab}
        onTabChange={setActiveTab}
        userRole={user?.role}
        issueCount={issues.length}
      />
    </div>
  );
}

export default App;
