import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  Building2, 
  Bot, 
  Filter,
  RefreshCw,
  ExternalLink,
  CheckCircle,
  AlertCircle,
  Clock,
  Star,
  Zap,
  ArrowRight,
  Info
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Progress } from '../components/ui/progress';
import { Alert, AlertDescription } from '../components/ui/alert';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';

const RealLoanBrowser = () => {
  const [loading, setLoading] = useState(false);
  const [loans, setLoans] = useState([]);
  const [aiAnalyses, setAiAnalyses] = useState([]);
  const [aiRecommendation, setAiRecommendation] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [activeTab, setActiveTab] = useState('browse');
  const [selectedLoanType, setSelectedLoanType] = useState('all');
  const [selectedBank, setSelectedBank] = useState('all');
  const navigate = useNavigate();
  
  const { isAuthenticated, loading: authLoading } = useAuth();

  useEffect(() => {
    const loadUserProfile = async () => {
      if (!authLoading && isAuthenticated) {
        try {
          const apiUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';
          const token = localStorage.getItem('credwise_token');
          
          const response = await axios.get(`${apiUrl}/user/profiles`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          
          if (response.data && response.data.length > 0) {
            const profile = response.data[0];
            setUserProfile({
              monthly_income: profile.monthly_income || 50000,
              monthly_expenses: profile.monthly_expenses || 25000,
              existing_emis: profile.existing_emis || 0,
              age: profile.age || 30,
              credit_score: profile.credit_score || 650,
              employment_type: profile.employment_type || 'salaried',
              isFromDatabase: true
            });
          } else {
            // No profile exists, create a default one for AI analysis
            console.log('No user profile found, using default values for AI analysis');
            setUserProfile({
              monthly_income: 50000,
              monthly_expenses: 25000,
              existing_emis: 0,
              age: 30,
              credit_score: 650,
              employment_type: 'salaried',
              isFromDatabase: false
            });
          }
        } catch (error) {
          console.error('Error loading user profile:', error);
          // On error, also set default profile so AI analysis can work
          setUserProfile({
            monthly_income: 50000,
            monthly_expenses: 25000,
            existing_emis: 0,
            age: 30,
            credit_score: 650,
            employment_type: 'salaried',
            isFromDatabase: false
          });
        }
      }
    };

    loadUserProfile();
  }, [authLoading, isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      loadRealLoans();
    }
  }, [isAuthenticated]);

  const loadRealLoans = async () => {
    setLoading(true);
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';
      const token = localStorage.getItem('credwise_token');
      
      console.log('Fetching loans from:', `${apiUrl}/loans/browse`);
      
      const response = await axios.get(`${apiUrl}/loans/browse`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      console.log('Loans response:', response.data);

      if (response.data.success) {
        setLoans(response.data.loans || []);
        toast.success(`Loaded ${response.data.total_loans || response.data.loans?.length || 0} real loan products!`);
      } else {
        console.error('Backend returned error:', response.data);
        toast.error(response.data.error || 'Failed to load loan products');
      }
    } catch (error) {
      console.error('Error loading loans:', error);
      const errorMessage = error.response?.data?.detail || error.response?.data?.error || error.message || 'Failed to load loan products';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const runAIAnalysis = async () => {
    if (!userProfile) {
      toast.error('User profile not loaded. Please refresh the page.');
      return;
    }

    setLoading(true);
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';
      const token = localStorage.getItem('credwise_token');
      
      console.log('Running AI analysis with profile:', userProfile);
      
      const response = await axios.post(
        `${apiUrl}/loans/ai-analysis`,
        { user_profile: userProfile },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setAiAnalyses(response.data.analyses);
        setAiRecommendation(response.data.recommendation);
        setActiveTab('ai-assistant');
        toast.success('AI analysis completed!');
      } else {
        console.error('AI analysis failed:', response.data);
        toast.error(response.data.error || 'AI analysis failed');
      }
    } catch (error) {
      console.error('Error running AI analysis:', error);
      if (error.response?.status === 401) {
        toast.error('Authentication expired. Please log in again.');
      } else if (error.response?.status === 404) {
        toast.error('AI analysis service not available');
      } else {
        toast.error('AI analysis failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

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
              <Building2 className="h-8 w-8 text-primary" />
            </div>
            <CardTitle>Authentication Required</CardTitle>
            <CardDescription>
              Please log in to browse real loan products
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => navigate('/auth')} className="w-full">
              Go to Login
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const getEligibilityColor = (level) => {
    switch (level) {
      case 'high': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-blue-100 text-blue-800';
      case 'low': return 'bg-yellow-100 text-yellow-800';
      case 'very_low': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTimingIcon = (timing) => {
    switch (timing) {
      case 'apply_now': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'wait_3_months': return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'wait_6_months': return <AlertCircle className="h-4 w-4 text-orange-500" />;
      default: return <Info className="h-4 w-4 text-gray-500" />;
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const filteredLoans = loans.filter(loan => {
    const typeMatch = selectedLoanType === 'all' || loan.loan_type === selectedLoanType;
    const bankMatch = selectedBank === 'all' || loan.bank_name === selectedBank;
    return typeMatch && bankMatch;
  });

  const uniqueBanks = [...new Set(loans.map(loan => loan.bank_name))];
  const uniqueLoanTypes = [...new Set(loans.map(loan => loan.loan_type))];

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-primary/10 rounded-xl">
              <Building2 className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Real Loan Browser</h1>
              <p className="text-muted-foreground">
                Browse real loan products from major banks + AI-powered recommendations
              </p>
            </div>
          </div>

          {userProfile && (
            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                Profile: ₹{userProfile.monthly_income?.toLocaleString()} monthly income, 
                {userProfile.credit_score} credit score, Age {userProfile.age}
                {!userProfile.isFromDatabase && (
                  <span className="text-muted-foreground"> (Using default values - create profile for personalized analysis)</span>
                )}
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
          <Button onClick={loadRealLoans} disabled={loading} className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4" />
            Refresh Loans
          </Button>
          <Button onClick={runAIAnalysis} disabled={loading || !userProfile} variant="outline" className="flex items-center gap-2">
            <Bot className="h-4 w-4" />
            AI Smart Analysis
          </Button>
        </motion.div>

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="browse">Browse Real Loans ({loans.length})</TabsTrigger>
            <TabsTrigger value="ai-assistant">AI Smart Assistant</TabsTrigger>
          </TabsList>

          {/* Real Loan Browser Tab */}
          <TabsContent value="browse" className="space-y-6">
            {/* Filters */}
            <div className="flex flex-wrap gap-4 p-4 bg-muted/50 rounded-lg">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4" />
                <span className="text-sm font-medium">Filters:</span>
              </div>
              
              <select 
                value={selectedLoanType} 
                onChange={(e) => setSelectedLoanType(e.target.value)}
                className="px-3 py-1 border rounded-md text-sm"
              >
                <option value="all">All Loan Types</option>
                {uniqueLoanTypes.map(type => (
                  <option key={type} value={type}>
                    {type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </option>
                ))}
              </select>

              <select 
                value={selectedBank} 
                onChange={(e) => setSelectedBank(e.target.value)}
                className="px-3 py-1 border rounded-md text-sm"
              >
                <option value="all">All Banks</option>
                {uniqueBanks.map(bank => (
                  <option key={bank} value={bank}>{bank}</option>
                ))}
              </select>
            </div>

            {/* Loan Cards */}
            {filteredLoans.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredLoans.map((loan, index) => (
                  <motion.div
                    key={`${loan.bank_name}-${loan.loan_type}`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="h-full hover:shadow-lg transition-shadow">
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg">{loan.product_name}</CardTitle>
                          <Badge variant="outline">{loan.bank_name}</Badge>
                        </div>
                        <CardDescription>
                          {loan.loan_type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground">Interest Rate</p>
                            <p className="font-medium">{loan.min_rate}% - {loan.max_rate}%</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Loan Amount</p>
                            <p className="font-medium">{formatCurrency(loan.min_amount)} - {formatCurrency(loan.max_amount)}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Tenure</p>
                            <p className="font-medium">{loan.min_tenure} - {loan.max_tenure} months</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Min Income</p>
                            <p className="font-medium">{formatCurrency(loan.min_income)}</p>
                          </div>
                        </div>

                        <div>
                          <p className="text-sm text-muted-foreground mb-2">Processing Fee</p>
                          <p className="text-xs">{loan.processing_fee}</p>
                        </div>

                        <div>
                          <p className="text-sm text-muted-foreground mb-2">Special Features</p>
                          <div className="flex flex-wrap gap-1">
                            {loan.special_features.slice(0, 2).map((feature, idx) => (
                              <Badge key={idx} variant="secondary" className="text-xs">
                                {feature}
                              </Badge>
                            ))}
                          </div>
                        </div>

                        <Button 
                          variant="outline" 
                          className="w-full flex items-center gap-2"
                          onClick={() => window.open(loan.url, '_blank')}
                        >
                          <ExternalLink className="h-4 w-4" />
                          View Details
                        </Button>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Building2 className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">No Loans Found</h3>
                  <p className="text-muted-foreground text-center mb-4">
                    {loading ? 'Loading loan products...' : 'Try adjusting your filters or refresh the data'}
                  </p>
                  {!loading && (
                    <Button onClick={loadRealLoans}>
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Refresh Loans
                    </Button>
                  )}
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* AI Smart Assistant Tab */}
          <TabsContent value="ai-assistant" className="space-y-6">
            {aiRecommendation ? (
              <>
                {/* Overall Recommendation */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Bot className="h-5 w-5" />
                      AI Smart Recommendation
                    </CardTitle>
                    <CardDescription>
                      Personalized analysis based on your financial profile
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="p-4 bg-primary/5 rounded-lg">
                      <h4 className="font-medium mb-2">Overall Strategy</h4>
                      <p className="text-sm">{aiRecommendation.overall_strategy}</p>
                    </div>

                    <div>
                      <h4 className="font-medium mb-2">Key Insights</h4>
                      <ul className="space-y-1">
                        {aiRecommendation.key_insights.map((insight, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-sm">
                            <Zap className="h-3 w-3 mt-1 text-primary" />
                            <span>{insight}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="font-medium mb-2">Next Steps</h4>
                      <ul className="space-y-1">
                        {aiRecommendation.next_steps.map((step, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-sm">
                            <ArrowRight className="h-3 w-3 mt-1 text-green-500" />
                            <span>{step}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>
                </Card>

                {/* AI Analysis Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {aiAnalyses.map((analysis, index) => (
                    <motion.div
                      key={analysis.loan_id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Card className="h-full">
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-lg">{analysis.product_name}</CardTitle>
                            <div className="flex items-center gap-2">
                              <Badge className={getEligibilityColor(analysis.eligibility_level)}>
                                {analysis.eligibility_level.replace('_', ' ')}
                              </Badge>
                              <div className="flex items-center gap-1">
                                <Star className="h-4 w-4 text-yellow-500" />
                                <span className="text-sm font-medium">{analysis.recommendation_score}/100</span>
                              </div>
                            </div>
                          </div>
                          <CardDescription>
                            {analysis.bank_name} • {analysis.loan_type.replace('_', ' ')}
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div>
                            <div className="flex justify-between text-sm mb-2">
                              <span>Eligibility Probability</span>
                              <span className="font-medium">
                                {(analysis.eligibility_probability * 100).toFixed(1)}%
                              </span>
                            </div>
                            <Progress value={analysis.eligibility_probability * 100} />
                          </div>

                          <div className="flex items-center gap-2">
                            {getTimingIcon(analysis.optimal_timing)}
                            <span className="text-sm font-medium">
                              {analysis.optimal_timing.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                            </span>
                          </div>

                          <div>
                            <p className="text-sm text-muted-foreground mb-2">Estimated Approval Amount</p>
                            <p className="font-medium">{formatCurrency(analysis.estimated_approval_amount)}</p>
                          </div>

                          <div>
                            <p className="text-sm text-muted-foreground mb-2">Pros</p>
                            <ul className="space-y-1">
                              {analysis.pros.slice(0, 2).map((pro, idx) => (
                                <li key={idx} className="flex items-start gap-2 text-xs">
                                  <CheckCircle className="h-3 w-3 mt-0.5 text-green-500" />
                                  <span>{pro}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          {analysis.cons.length > 0 && (
                            <div>
                              <p className="text-sm text-muted-foreground mb-2">Considerations</p>
                              <ul className="space-y-1">
                                {analysis.cons.slice(0, 2).map((con, idx) => (
                                  <li key={idx} className="flex items-start gap-2 text-xs">
                                    <AlertCircle className="h-3 w-3 mt-0.5 text-orange-500" />
                                    <span>{con}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          <div className="flex justify-between text-xs text-muted-foreground">
                            <span>Confidence: {(analysis.confidence_score * 100).toFixed(0)}%</span>
                            <span>6M Forecast: {(analysis.probability_in_6_months * 100).toFixed(0)}%</span>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </>
            ) : (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Bot className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">AI Analysis Not Run</h3>
                  <p className="text-muted-foreground text-center mb-4">
                    Run AI analysis to get personalized loan recommendations
                  </p>
                  <Button onClick={runAIAnalysis} disabled={loading || !userProfile}>
                    <Bot className="h-4 w-4 mr-2" />
                    Run AI Analysis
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

export default RealLoanBrowser;