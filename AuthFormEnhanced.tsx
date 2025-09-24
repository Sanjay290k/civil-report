import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Separator } from './ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { AlertTriangle, Shield, Users, Eye, EyeOff, Building2, Crown, UserCheck } from 'lucide-react';
import { toast } from 'sonner';
import { useAuthMySQL } from '../hooks/useAuthMySQL';
import { GoogleSignIn } from './GoogleSignIn';

interface AuthFormEnhancedProps {
  onLogin: (user: any) => void;
}

export function AuthFormEnhanced({ onLogin }: AuthFormEnhancedProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [userType, setUserType] = useState<'citizen' | 'admin' | 'department_admin'>('citizen');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    name: '',
    adminCode: ''
  });
  const [isLoading, setIsLoading] = useState(false);

  const { login } = useAuthMySQL();

  const departments = [
    { id: 'public-works', name: 'Public Works', org: 'GCC' },
    { id: 'sanitation', name: 'Sanitation', org: 'GCC' },
    { id: 'traffic-transportation', name: 'Traffic & Transportation', org: 'GCC' },
    { id: 'utilities', name: 'Utilities', org: 'GCC' },
    { id: 'building-safety', name: 'Building & Safety', org: 'GCC' },
    { id: 'parks-recreation', name: 'Parks & Recreation', org: 'GCC' },
    { id: 'chennai-health', name: 'Health Services', org: 'Chennai Corporation' },
    { id: 'chennai-emergency', name: 'Emergency Management', org: 'Chennai Corporation' }
  ];

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (isSignUp) {
        // Validation for sign up
        if (formData.password !== formData.confirmPassword) {
          toast.error('Passwords do not match');
          setIsLoading(false);
          return;
        }

        if (userType === 'admin' && formData.adminCode !== 'ADMIN2024') {
          toast.error('Invalid administrator code');
          setIsLoading(false);
          return;
        }

        if (!formData.name || !formData.email || !formData.password) {
          toast.error('Please fill in all required fields');
          setIsLoading(false);
          return;
        }

        // For demo purposes, create account logic would go here
        toast.success(`Account created successfully! Welcome ${formData.name}`);

        // After successful signup, sign them in
        const success = await login(formData.email, formData.password);
        if (success) {
          onLogin({
            email: formData.email,
            role: userType,
            name: formData.name,
            departmentId: userType === 'department_admin' ? selectedDepartment : undefined
          });
        }
      } else {
        // Sign in with the new authentication system
        const success = await login(formData.email, formData.password);
        if (success) {
          onLogin({
            email: formData.email,
            role: userType,
            name: 'User', // This would come from the auth system
            departmentId: userType === 'department_admin' ? selectedDepartment : undefined
          });
        }
      }
    } catch (error) {
      console.error('Auth error:', error);
      toast.error('Authentication failed. Please try again.');
    }

    setIsLoading(false);
  };

  const fillDemoCredentials = (type: 'citizen' | 'admin' | 'department_admin', departmentId?: string) => {
    const demoAccounts = {
      citizen: { email: 'citizen@demo.com', password: 'demo123' },
      admin: { email: 'admin@gcc.gov', password: 'admin123' },
      department_admin: { email: 'publicworks@gcc.gov', password: 'admin123' }
    };

    const account = demoAccounts[type];
    setFormData(prev => ({ ...prev, email: account.email, password: account.password }));
    setUserType(type);
    setSelectedDepartment(departmentId || 'public-works');
    setIsSignUp(false);
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'admin': return <Crown className="h-4 w-4" />;
      case 'department_admin': return <Building2 className="h-4 w-4" />;
      default: return <Users className="h-4 w-4" />;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return 'text-yellow-600';
      case 'department_admin': return 'text-blue-600';
      default: return 'text-green-600';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full space-y-6">
        {/* Header */}
        <div className="text-center">
          <div className="flex items-center justify-center mb-4">
            <AlertTriangle className="h-10 w-10 text-blue-600 mr-3" />
            <div>
              <h1 className="text-2xl text-gray-900">CivicReport</h1>
              <p className="text-sm text-gray-600">Community Issue Reporting</p>
            </div>
          </div>
        </div>

        {/* Demo Credentials Cards */}
        <div className="grid grid-cols-1 gap-3">
          <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => fillDemoCredentials('citizen')}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Users className="h-8 w-8 text-green-600" />
                <div>
                  <h3 className="font-medium">Citizen Demo</h3>
                  <p className="text-sm text-gray-600">citizen@demo.com / demo123</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => fillDemoCredentials('admin')}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Crown className="h-8 w-8 text-yellow-600" />
                <div>
                  <h3 className="font-medium">Super Admin Demo</h3>
                  <p className="text-sm text-gray-600">admin@gcc.gov / admin123</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => fillDemoCredentials('department_admin')}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Building2 className="h-8 w-8 text-blue-600" />
                <div>
                  <h3 className="font-medium">Department Admin Demo</h3>
                  <p className="text-sm text-gray-600">publicworks@gcc.gov / admin123</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="text-center">
          <Separator />
          <p className="text-sm text-gray-500 mt-4 mb-4">Sign in with Google</p>
        </div>

        {/* Google Sign-In Section */}
        <div className="mb-6">
          <GoogleSignIn onSignIn={onLogin} />
        </div>

        <div className="text-center">
          <Separator />
          <p className="text-sm text-gray-500 mt-4 mb-4">Or create your own account</p>
        </div>

        {/* Main Auth Form */}
        <Card>
          <CardHeader>
            <CardTitle className="text-center">
              {isSignUp ? 'Create Account' : 'Sign In'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs value={userType} onValueChange={(value: string) => setUserType(value as 'citizen' | 'admin' | 'department_admin')}>
              <TabsList className="grid w-full grid-cols-3 mb-6">
                <TabsTrigger value="citizen" className="flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Citizen
                </TabsTrigger>
                <TabsTrigger value="department_admin" className="flex items-center gap-2">
                  <Building2 className="h-4 w-4" />
                  Dept Admin
                </TabsTrigger>
                <TabsTrigger value="admin" className="flex items-center gap-2">
                  <Crown className="h-4 w-4" />
                  Super Admin
                </TabsTrigger>
              </TabsList>

              <form onSubmit={handleSubmit} className="space-y-4">
                {isSignUp && (
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      type="text"
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      placeholder="Enter your full name"
                      required
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="Enter your email"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={(e) => handleInputChange('password', e.target.value)}
                      placeholder="Enter your password"
                      required
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>

                {isSignUp && (
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirm Password</Label>
                    <Input
                      id="confirmPassword"
                      type="password"
                      value={formData.confirmPassword}
                      onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                      placeholder="Confirm your password"
                      required
                    />
                  </div>
                )}

                {userType === 'department_admin' && (
                  <div className="space-y-2">
                    <Label htmlFor="department">Department</Label>
                    <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select your department" />
                      </SelectTrigger>
                      <SelectContent>
                        <div className="p-2">
                          <p className="text-sm font-medium text-gray-700 mb-2">GCC Departments</p>
                          {departments.filter(d => d.org === 'GCC').map((dept) => (
                            <SelectItem key={dept.id} value={dept.id}>
                              <div className="flex items-center gap-2">
                                <Building2 className="h-4 w-4" />
                                {dept.name}
                              </div>
                            </SelectItem>
                          ))}
                        </div>
                        <div className="p-2 border-t">
                          <p className="text-sm font-medium text-gray-700 mb-2">Chennai Corporation Departments</p>
                          {departments.filter(d => d.org === 'CCMC').map((dept) => (
                            <SelectItem key={dept.id} value={dept.id}>
                              <div className="flex items-center gap-2">
                                <Building2 className="h-4 w-4" />
                                {dept.name}
                              </div>
                            </SelectItem>
                          ))}
                        </div>
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {isSignUp && userType === 'admin' && (
                  <div className="space-y-2">
                    <Label htmlFor="adminCode">Administrator Code</Label>
                    <Input
                      id="adminCode"
                      type="password"
                      value={formData.adminCode}
                      onChange={(e) => handleInputChange('adminCode', e.target.value)}
                      placeholder="Enter administrator verification code"
                      required
                    />
                    <p className="text-xs text-gray-500">Demo code: ADMIN2024</p>
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full"
                  disabled={isLoading}
                >
                  {isLoading ? 'Please wait...' : (isSignUp ? 'Create Account' : 'Sign In')}
                </Button>
              </form>

              <div className="mt-4 text-center">
                <Button
                  variant="ghost"
                  onClick={() => {
                    setIsSignUp(!isSignUp);
                    setFormData({ email: '', password: '', confirmPassword: '', name: '', adminCode: '' });
                  }}
                >
                  {isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
                </Button>
              </div>
            </Tabs>
          </CardContent>
        </Card>

        <div className="text-center text-xs text-gray-500">
          <p>Demo app - Use demo credentials above for quick access</p>
          <p className="mt-1">Department-specific features enabled</p>
        </div>
      </div>
    </div>
  );
}
