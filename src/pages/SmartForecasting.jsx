import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  TrendingUp, 
  Calendar, 
  Target, 
  Lightbulb, 
  BarChart3, 
  Clock,
  ArrowRight,
  CheckCircle,
  AlertCircle,
  Info,
  LogIn
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Progress } from '../components/ui/progress';
import { Alert, AlertDescription } from '../components/ui/alert';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';

const SmartForecasting = () => {
  const [loading, setLoading] = useState(false);
  const [userProfile, setUserProfile] = useState(null);
  const [forecasts, setForecasts] = useState([]);
  const [optimalTimings, setOptimalTimings] = useState([]);
  const [improvementPaths, setImprovementPaths] = useState([]);
  const [whatIfScenarios, setWhatIfScenarios] = useState([]);
  const [activeTab, setActiveTab] = useState('forecasts');
  const navigate = useNavigate();
  
  // Use the same auth context as other pages
  const { user, isAuthenticated, loading: authLoading } = useAuth();

  // Sample user profile for demo
  const sampleProfile = {
    monthly_income: 75000,
    monthly_expenses: 35000,
    existing_emis: 15000,
    age: 32,
    credit_score: 720,
    employment_type: 'salaried'
  };

  useEffect(() => {
    const loadUserProfile = async () => {
      if (!authLoading && isAuthenticated) {
        try {
          // Fetch user profiles from API
          const apiUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';
          const token = localStorage.getItem('credwise_token');
          
          const response = await axios.get(`${apiUrl}/user/profiles`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          
          if (response.data && response.data.length > 0) {
            // Use the first (most recent) profile
            const profile = response.data[0];
            setUserProfile({
              monthly_income: profile.monthly_income || 50000,
              monthly_expenses: profile.monthly_expenses || 25000,
              existing_emis: profile.existing_emis || 0,
              age: profile.age || 30,
              credit_score: profile.credit_score || 650,
              employment_type: profile.employment_type || 'salaried',
              // Add other fields that might be needed
              annual_income: profile.annual_income || profile.monthly_income * 12,
              loan_amount: profile.loan_amount || 500000,
              loan_tenure: profile.loan_tenure || 60
            });
          } else {
            // Fallback to sample profile if no user profile found
            setUserProfile(sampleProfile);
          }
        } catch (error) {
          console.error('Error loading user profile:', error);
          // Fallback to sample profile on error
          setUserProfile(sampleProfile);
        }
      }
    };

    loadUserProfile();
  }, [authLoading, isAuthenticated]);

  // Show loading while checking authentication
  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // If not authenticated, show login prompt
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 p-3 bg-primary/10 rounded-xl w-fit">
              <LogIn className="h-8 w-8 text-primary" />
            </div>
            <CardTitle>Authentication Required</CardTitle>
            <CardDescription>
              Please log in to access Smart Eligibility Forecasting features
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                You need to be logged in to use AI-powered forecasting features.
              </AlertDescription>
            </Alert>
            <div className="flex flex-col gap-2">
              <Button onClick={() => navigate('/auth')} className="w-full">
                Go to Login
              </Button>
              <Button onClick={() => navigate('/dashboard')} variant="outline" className="w-full">
                Go to Dashboard
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const fetchForecasts = async () => {
    if (!userProfile) {
      toast.error('User profile not loaded');
      return;
    }
    
    setLoading(true);
    try {
      const token = localStorage.getItem('credwise_token'); // Use correct token key
      
      if (!token) {
        toast.error('Please log in to access forecasting features');
        return;
      }

      const apiUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

      const response = await axios.post(
        `${apiUrl}/ai/eligibility-forecast`,
        {
          user_profile: userProfile,
          loan_types: ['personal_loan', 'home_loan', 'education_loan', 'car_loan'],
          horizons: [1, 3, 6, 12]
        },
        {
          headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.success) {
        setForecasts(response.data.forecasts);
        toast.success('Forecasts updated successfully!');
      } else {
        toast.error(response.data.error || 'Failed to generate forecasts');
      }
    } catch (error) {
      console.error('Error fetching forecasts:', error);
      console.error('Error response:', error.response?.data);
      
      if (error.response?.status === 401) {
        toast.error('Authentication failed. Please log in again.');
      } else if (error.response?.status === 500) {
        toast.error('Server error. Please try again later.');
      } else {
        toast.error(error.response?.data?.detail || 'Failed to fetch forecasts');
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchOptimalTiming = async () => {
    if (!userProfile) return;
    
    setLoading(true);
    try {
      const token = localStorage.getItem('credwise_token');
      if (!token) {
        toast.error('Please log in to access forecasting features');
        return;
      }

      const response = await axios.post(
        `${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'}/ai/optimal-timing`,
        {
          user_profile: userProfile,
          loan_types: ['personal_loan', 'home_loan', 'education_loan', 'car_loan']
        },
        {
          headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.success) {
        setOptimalTimings(response.data.optimal_timings);
        toast.success('Optimal timing analysis completed!');
      } else {
        toast.error(response.data.error || 'Failed to analyze optimal timing');
      }
    } catch (error) {
      console.error('Error fetching optimal timing:', error);
      if (error.response?.status === 401) {
        toast.error('Authentication failed. Please log in again.');
      } else {
        toast.error('Failed to fetch optimal timing');
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchImprovementPaths = async () => {
    if (!userProfile) return;
    
    setLoading(true);
    try {
      const token = localStorage.getItem('credwise_token');
      if (!token) {
        toast.error('Please log in to access forecasting features');
        return;
      }

      const response = await axios.post(
        `${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'}/ai/improvement-paths`,
        {
          user_profile: userProfile,
          target_loan_type: 'personal_loan',
          target_horizon: 6
        },
        {
          headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.success) {
        console.log('Raw improvement paths response:', response.data);
        console.log('Setting improvement paths:', response.data.improvement_paths);
        setImprovementPaths(response.data.improvement_paths || []);
        toast.success('Improvement paths generated!');
      } else {
        toast.error(response.data.error || 'Failed to generate improvement paths');
      }
    } catch (error) {
      console.error('Error fetching improvement paths:', error);
      if (error.response?.status === 401) {
        toast.error('Authentication failed. Please log in again.');
      } else {
        toast.error('Failed to fetch improvement paths');
      }
    } finally {
      setLoading(false);
    }
  };

  const runWhatIfAnalysis = async () => {
    if (!userProfile) return;
    
    setLoading(true);
    try {
      const token = localStorage.getItem('credwise_token');
      if (!token) {
        toast.error('Please log in to access forecasting features');
        return;
      }

      const scenarios = [
        {
          name: 'Income Increase (20%)',
          changes: { monthly_income: userProfile.monthly_income * 1.2 }
        },
        {
          name: 'Credit Score Improvement (+50 points)',
          changes: { credit_score: Math.min(850, userProfile.credit_score + 50) }
        },
        {
          name: 'Debt Reduction (50%)',
          changes: { existing_emis: userProfile.existing_emis * 0.5 }
        }
      ];

      const response = await axios.post(
        `${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'}/ai/what-if-scenarios`,
        {
          user_profile: userProfile,
          scenarios: scenarios
        },
        {
          headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.success) {
        setWhatIfScenarios(response.data.scenarios);
        toast.success('What-if analysis completed!');
      } else {
        toast.error(response.data.error || 'Failed to run what-if analysis');
      }
    } catch (error) {
      console.error('Error running what-if analysis:', error);
      if (error.response?.status === 401) {
        toast.error('Authentication failed. Please log in again.');
      } else {
        toast.error('Failed to run what-if analysis');
      }
    } finally {
      setLoading(false);
    }
  };

  const getEligibilityColor = (status) => {
    switch (status) {
      case 'highly_eligible': return 'bg-green-100 text-green-800';
      case 'eligible': return 'bg-blue-100 text-blue-800';
      case 'moderately_eligible': return 'bg-yellow-100 text-yellow-800';
      case 'low_eligibility': return 'bg-orange-100 text-orange-800';
      case 'not_eligible': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatLoanType = (loanType) => {
    return loanType.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Prepare chart data for forecasts
  const chartData = forecasts.reduce((acc, forecast) => {
    const existing = acc.find(item => item.horizon === forecast.horizon_months);
    if (existing) {
      existing[forecast.loan_type] = forecast.eligibility_probability;
    } else {
      acc.push({
        horizon: forecast.horizon_months,
        [forecast.loan_type]: forecast.eligibility_probability
      });
    }
    return acc;
  }, []).sort((a, b) => a.horizon - b.horizon);

  return (
    <div className="min-h-screen bg-background p-3 sm:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-primary/10 rounded-xl">
              <TrendingUp className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Smart Eligibility Forecasting</h1>
              <p className="text-muted-foreground">
                AI-powered predictions for optimal loan application timing
              </p>
            </div>
          </div>

          {userProfile && (
            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                Analysis based on: ₹{userProfile.monthly_income?.toLocaleString()} monthly income, 
                {userProfile.credit_score} credit score, Age {userProfile.age}, 
                Employment: {userProfile.employment_type || 'Not specified'}
              </AlertDescription>
            </Alert>
          )}
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex flex-wrap gap-4 mb-8"
        >
          <Button onClick={fetchForecasts} disabled={loading} className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Generate Forecasts
          </Button>
          {/* <Button onClick={fetchOptimalTiming} disabled={loading} variant="outline" className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Find Optimal Timing
          </Button>
          <Button onClick={fetchImprovementPaths} disabled={loading} variant="outline" className="flex items-center gap-2">
            <Target className="h-4 w-4" />
            Get Improvement Paths
          </Button>
          <Button onClick={runWhatIfAnalysis} disabled={loading} variant="outline" className="flex items-center gap-2">
            <Lightbulb className="h-4 w-4" />
            What-If Analysis
          </Button> */}
        </motion.div>

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="flex w-full overflow-x-auto gap-1 h-auto p-1 scrollbar-hide">
            <TabsTrigger value="forecasts" className="flex-shrink-0 text-xs sm:text-sm px-3 py-2 whitespace-nowrap">
              <span className="sm:hidden">Eligibility</span>
              <span className="hidden sm:inline">Eligibility Forecasts</span>
            </TabsTrigger>
            <TabsTrigger value="timing" className="flex-shrink-0 text-xs sm:text-sm px-3 py-2 whitespace-nowrap">
              <span className="sm:hidden">Timing</span>
              <span className="hidden sm:inline">Optimal Timing</span>
            </TabsTrigger>
            <TabsTrigger value="improvement" className="flex-shrink-0 text-xs sm:text-sm px-3 py-2 whitespace-nowrap">
              <span className="sm:hidden">Improve</span>
              <span className="hidden sm:inline">Improvement Paths</span>
            </TabsTrigger>
            <TabsTrigger value="scenarios" className="flex-shrink-0 text-xs sm:text-sm px-3 py-2 whitespace-nowrap">
              <span className="sm:hidden">What-If</span>
              <span className="hidden sm:inline">What-If Scenarios</span>
            </TabsTrigger>
          </TabsList>

          {/* Eligibility Forecasts Tab */}
          <TabsContent value="forecasts" className="space-y-6">
            {forecasts.length > 0 && (
              <>
                {/* Forecast Chart */}
                <Card>
                  <CardHeader>
                    <CardTitle>Eligibility Probability Trends</CardTitle>
                    <CardDescription>
                      How your loan eligibility changes over time
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-80" style={{ minHeight: '320px', minWidth: '400px' }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={chartData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis 
                            dataKey="horizon" 
                            label={{ value: 'Months', position: 'insideBottom', offset: -5 }}
                          />
                          <YAxis 
                            label={{ value: 'Probability', angle: -90, position: 'insideLeft' }}
                            domain={[0, 1]}
                          />
                          <Tooltip 
                            formatter={(value, name) => [
                              `${(value * 100).toFixed(1)}%`, 
                              formatLoanType(name)
                            ]}
                            labelFormatter={(label) => `${label} months`}
                          />
                          <Line 
                            type="monotone" 
                            dataKey="personal_loan" 
                            stroke="#0F766E" 
                            strokeWidth={2}
                            name="Personal Loan"
                          />
                          <Line 
                            type="monotone" 
                            dataKey="home_loan" 
                            stroke="#EA580C" 
                            strokeWidth={2}
                            name="Home Loan"
                          />
                          <Line 
                            type="monotone" 
                            dataKey="education_loan" 
                            stroke="#7C3AED" 
                            strokeWidth={2}
                            name="Education Loan"
                          />
                          <Line 
                            type="monotone" 
                            dataKey="car_loan" 
                            stroke="#DC2626" 
                            strokeWidth={2}
                            name="Car Loan"
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>

                {/* Forecast Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {forecasts.map((forecast, index) => (
                    <motion.div
                      key={`${forecast.loan_type}-${forecast.horizon_months}`}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Card className="h-full">
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-lg">
                              {formatLoanType(forecast.loan_type)}
                            </CardTitle>
                            <Badge className={getEligibilityColor(forecast.eligibility_status)}>
                              {forecast.eligibility_status.replace('_', ' ')}
                            </Badge>
                          </div>
                          <CardDescription>
                            {forecast.horizon_months} month forecast
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div>
                            <div className="flex justify-between text-sm mb-2">
                              <span>Eligibility Probability</span>
                              <span className="font-medium">
                                {(forecast.eligibility_probability * 100).toFixed(1)}%
                              </span>
                            </div>
                            <Progress value={forecast.eligibility_probability * 100} />
                          </div>

                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <p className="text-muted-foreground">Max Amount</p>
                              <p className="font-medium">{formatCurrency(forecast.max_loan_amount)}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Est. Rate</p>
                              <p className="font-medium">{forecast.estimated_interest_rate.toFixed(2)}%</p>
                            </div>
                          </div>

                          <div>
                            <p className="text-sm text-muted-foreground mb-2">Key Factors</p>
                            <div className="space-y-1">
                              {forecast.key_factors.map((factor, idx) => (
                                <div key={idx} className="flex items-center gap-2 text-xs">
                                  <CheckCircle className="h-3 w-3 text-green-500" />
                                  <span>{factor}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="flex justify-between text-xs text-muted-foreground">
                            <span>Confidence: {(forecast.confidence_score * 100).toFixed(0)}%</span>
                            <span>Improvement: {(forecast.improvement_potential * 100).toFixed(0)}%</span>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </>
            )}

            {forecasts.length === 0 && (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <BarChart3 className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">No Forecasts Available</h3>
                  <p className="text-muted-foreground text-center mb-4">
                    Click "Generate Forecasts" to see your loan eligibility predictions
                  </p>
                  <Button onClick={fetchForecasts} disabled={loading}>
                    Generate Forecasts
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Optimal Timing Tab */}
          <TabsContent value="timing" className="space-y-6">
            {optimalTimings.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {optimalTimings.map((timing, index) => (
                  <motion.div
                    key={timing.loan_type}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Calendar className="h-5 w-5" />
                          {formatLoanType(timing.loan_type)}
                        </CardTitle>
                        <CardDescription>
                          Optimal application timing analysis
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="text-center p-4 bg-primary/5 rounded-lg">
                          <p className="text-2xl font-bold text-primary">
                            {timing.optimal_month} months
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(timing.optimal_date).toLocaleDateString()}
                          </p>
                        </div>

                        {timing.probability_improvement > 0 && (
                          <div className="flex items-center gap-2 text-green-600">
                            <TrendingUp className="h-4 w-4" />
                            <span className="text-sm">
                              +{(timing.probability_improvement * 100).toFixed(1)}% improvement
                            </span>
                          </div>
                        )}

                        <div>
                          <h4 className="font-medium mb-2">Reasons to Wait</h4>
                          <ul className="space-y-1">
                            {timing.reasons.map((reason, idx) => (
                              <li key={idx} className="flex items-start gap-2 text-sm">
                                <ArrowRight className="h-3 w-3 mt-1 text-primary" />
                                <span>{reason}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <h4 className="font-medium mb-2">Expected Benefits</h4>
                          <ul className="space-y-1">
                            {timing.expected_benefits.map((benefit, idx) => (
                              <li key={idx} className="flex items-start gap-2 text-sm">
                                <CheckCircle className="h-3 w-3 mt-1 text-green-500" />
                                <span>{benefit}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Clock className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">No Timing Analysis Available</h3>
                  <p className="text-muted-foreground text-center mb-4">
                    Get AI-powered recommendations for optimal loan application timing
                  </p>
                  <Button onClick={fetchOptimalTiming} disabled={loading}>
                    Analyze Optimal Timing
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Improvement Paths Tab */}
          <TabsContent value="improvement" className="space-y-6">
            {improvementPaths.length > 0 ? (
              <div className="space-y-4">
                {improvementPaths.map((path, index) => (
                  <motion.div
                    key={path.factor}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <CardTitle className="flex items-center gap-2">
                            <Target className="h-5 w-5" />
                            {path.factor}
                          </CardTitle>
                          <Badge variant="outline">
                            +{(path.impact_on_eligibility * 100).toFixed(1)}% impact
                          </Badge>
                        </div>
                        <CardDescription>
                          {path.timeline_months} month timeline
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-muted-foreground">Current</p>
                            <p className="font-medium">
                              {typeof path.current_value === 'number' 
                                ? path.current_value.toLocaleString() 
                                : path.current_value}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Target</p>
                            <p className="font-medium text-green-600">
                              {typeof path.target_value === 'number' 
                                ? path.target_value.toLocaleString() 
                                : path.target_value}
                            </p>
                          </div>
                        </div>

                        <div>
                          <h4 className="font-medium mb-2">Action Items</h4>
                          <ul className="space-y-2">
                            {path.action_items.map((action, idx) => (
                              <li key={idx} className="flex items-start gap-2 text-sm">
                                <CheckCircle className="h-4 w-4 mt-0.5 text-primary" />
                                <span>{action}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Target className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">No Improvement Paths Available</h3>
                  <p className="text-muted-foreground text-center mb-4">
                    Get personalized action plans to improve your loan eligibility
                  </p>
                  <Button onClick={fetchImprovementPaths} disabled={loading}>
                    Generate Improvement Paths
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* What-If Scenarios Tab */}
          <TabsContent value="scenarios" className="space-y-6">
            {whatIfScenarios.length > 0 ? (
              <div className="space-y-6">
                {whatIfScenarios.map((scenario, index) => (
                  <motion.div
                    key={scenario.scenario_name}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Lightbulb className="h-5 w-5" />
                          {scenario.scenario_name}
                        </CardTitle>
                        <CardDescription>
                          {scenario.improvement_summary}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                          {scenario.forecasts.slice(0, 4).map((forecast) => (
                            <div key={`${forecast.loan_type}-${forecast.horizon_months}`} 
                                 className="p-3 border rounded-lg">
                              <p className="font-medium text-sm">
                                {formatLoanType(forecast.loan_type)}
                              </p>
                              <p className="text-xs text-muted-foreground mb-2">
                                {forecast.horizon_months} months
                              </p>
                              <div className="space-y-1">
                                <div className="flex justify-between text-xs">
                                  <span>Probability</span>
                                  <span className="font-medium">
                                    {(forecast.eligibility_probability * 100).toFixed(1)}%
                                  </span>
                                </div>
                                <Progress value={forecast.eligibility_probability * 100} className="h-1" />
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Lightbulb className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">No What-If Analysis Available</h3>
                  <p className="text-muted-foreground text-center mb-4">
                    Explore how different financial changes would impact your loan eligibility
                  </p>
                  <Button onClick={runWhatIfAnalysis} disabled={loading}>
                    Run What-If Analysis
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default SmartForecasting;