import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  CreditCard, 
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
  Info,
  DollarSign,
  Shield,
  Smartphone,
  Award,
  TrendingUp,
  Target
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

const CreditCardBrowser = () => {
  const [loading, setLoading] = useState(false);
  const [cards, setCards] = useState([]);
  const [aiAnalyses, setAiAnalyses] = useState([]);
  const [aiRecommendation, setAiRecommendation] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [activeTab, setActiveTab] = useState('browse');
  const [selectedCardType, setSelectedCardType] = useState('all');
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
              existing_cards: profile.existing_cards || 0,
              isFromDatabase: true
            });
          } else {
            // No profile exists, create a default one for AI analysis
            console.log('No user profile found, using default values for credit card analysis');
            setUserProfile({
              monthly_income: 50000,
              monthly_expenses: 25000,
              existing_emis: 0,
              age: 30,
              credit_score: 650,
              employment_type: 'salaried',
              existing_cards: 0,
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
            existing_cards: 0,
            isFromDatabase: false
          });
        }
      }
    };

    loadUserProfile();
  }, [authLoading, isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      loadCreditCards();
    }
  }, [isAuthenticated]);

  const loadCreditCards = async () => {
    setLoading(true);
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';
      const token = localStorage.getItem('credwise_token');
      
      const response = await axios.get(`${apiUrl}/credit-cards/browse`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setCards(response.data.cards);
        toast.success(`Loaded ${response.data.total_cards} credit card products!`);
      } else {
        toast.error(response.data.error || 'Failed to load credit card products');
      }
    } catch (error) {
      console.error('Error loading credit cards:', error);
      toast.error('Failed to load credit card products');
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
      
      console.log('Running credit card AI analysis with profile:', userProfile);
      
      const response = await axios.post(
        `${apiUrl}/credit-cards/ai-analysis`,
        { user_profile: userProfile },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setAiAnalyses(response.data.analyses);
        setAiRecommendation(response.data.recommendation);
        setActiveTab('ai-assistant');
        toast.success('Credit card AI analysis completed!');
      } else {
        console.error('Credit card AI analysis failed:', response.data);
        toast.error(response.data.error || 'Credit card AI analysis failed');
      }
    } catch (error) {
      console.error('Error running credit card AI analysis:', error);
      if (error.response?.status === 401) {
        toast.error('Authentication expired. Please log in again.');
      } else if (error.response?.status === 404) {
        toast.error('Credit card AI analysis service not available');
      } else {
        toast.error('Credit card AI analysis failed. Please try again.');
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
              <CreditCard className="h-8 w-8 text-primary" />
            </div>
            <CardTitle>Authentication Required</CardTitle>
            <CardDescription>
              Please log in to browse credit card products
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
      case 'very_high': return 'bg-green-100 text-green-800';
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
      case 'apply_soon': return <Clock className="h-4 w-4 text-blue-500" />;
      case 'improve_profile': return <TrendingUp className="h-4 w-4 text-yellow-500" />;
      case 'wait_longer': return <AlertCircle className="h-4 w-4 text-red-500" />;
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

  const getCardTypeIcon = (type) => {
    switch (type) {
      case 'cashback': return <DollarSign className="h-4 w-4" />;
      case 'rewards': return <Award className="h-4 w-4" />;
      case 'premium': return <Star className="h-4 w-4" />;
      case 'travel': return <Zap className="h-4 w-4" />;
      default: return <CreditCard className="h-4 w-4" />;
    }
  };

  const filteredCards = cards.filter(card => {
    const typeMatch = selectedCardType === 'all' || card.card_type === selectedCardType;
    const bankMatch = selectedBank === 'all' || card.bank_name === selectedBank;
    return typeMatch && bankMatch;
  });

  const uniqueBanks = [...new Set(cards.map(card => card.bank_name))];
  const uniqueCardTypes = [...new Set(cards.map(card => card.card_type))];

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
              <CreditCard className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Smart Credit Card Finder</h1>
              <p className="text-muted-foreground">
                Find the perfect credit card with AI-powered recommendations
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
          <Button onClick={loadCreditCards} disabled={loading} className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4" />
            Refresh Cards
          </Button>
          <Button onClick={runAIAnalysis} disabled={loading || !userProfile} variant="outline" className="flex items-center gap-2">
            <Bot className="h-4 w-4" />
            AI Smart Analysis
          </Button>
        </motion.div>

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="browse">Browse Credit Cards ({cards.length})</TabsTrigger>
            <TabsTrigger value="ai-assistant">AI Smart Assistant</TabsTrigger>
          </TabsList>

          {/* Credit Card Browser Tab */}
          <TabsContent value="browse" className="space-y-6">
            {/* Filters */}
            <div className="flex flex-wrap gap-4 p-4 bg-muted/50 rounded-lg">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4" />
                <span className="text-sm font-medium">Filters:</span>
              </div>
              
              <select 
                value={selectedCardType} 
                onChange={(e) => setSelectedCardType(e.target.value)}
                className="px-3 py-1 border rounded-md text-sm"
              >
                <option value="all">All Card Types</option>
                {uniqueCardTypes.map(type => (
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

            {/* Credit Card Cards */}
            {filteredCards.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCards.map((card, index) => (
                  <motion.div
                    key={card.card_id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="h-full hover:shadow-lg transition-shadow">
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            {getCardTypeIcon(card.card_type)}
                            <CardTitle className="text-lg">{card.card_name}</CardTitle>
                          </div>
                          <Badge variant="outline">{card.bank_name}</Badge>
                        </div>
                        <div className="flex items-center gap-2 mt-1.5 text-sm text-muted-foreground">
                          <Badge variant="secondary" className="text-xs">
                            {card.card_type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                          </Badge>
                          {card.annual_fee === 0 && (
                            <Badge className="bg-green-100 text-green-800 text-xs">
                              Lifetime Free
                            </Badge>
                          )}
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground">Annual Fee</p>
                            <p className="font-medium">
                              {card.annual_fee === 0 ? 'Free' : formatCurrency(card.annual_fee)}
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Cashback Rate</p>
                            <p className="font-medium">{card.cashback_rate}%</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Min Income</p>
                            <p className="font-medium">{formatCurrency(card.min_income)}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Credit Score</p>
                            <p className="font-medium">{card.credit_score_required}+</p>
                          </div>
                        </div>

                        <div>
                          <p className="text-sm text-muted-foreground mb-2">Welcome Bonus</p>
                          <p className="text-xs font-medium">{card.welcome_bonus || 'None'}</p>
                        </div>

                        <div>
                          <p className="text-sm text-muted-foreground mb-2">Key Benefits</p>
                          <div className="space-y-1">
                            {card.key_benefits.slice(0, 3).map((benefit, idx) => (
                              <div key={idx} className="flex items-start gap-2 text-xs">
                                <CheckCircle className="h-3 w-3 mt-0.5 text-green-500 flex-shrink-0" />
                                <span>{benefit}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Smartphone className="h-3 w-3" />
                            <span>App: {card.mobile_app_rating}/5</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Shield className="h-3 w-3" />
                            <span>Service: {card.customer_service_rating}/5</span>
                          </div>
                        </div>

                        <Button 
                          variant="outline" 
                          className="w-full flex items-center gap-2"
                          onClick={() => window.open(card.url, '_blank')}
                        >
                          <ExternalLink className="h-4 w-4" />
                          Apply Now
                        </Button>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <CreditCard className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">No Credit Cards Found</h3>
                  <p className="text-muted-foreground text-center mb-4">
                    {loading ? 'Loading credit card products...' : 'Try adjusting your filters or refresh the data'}
                  </p>
                  {!loading && (
                    <Button onClick={loadCreditCards}>
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Refresh Cards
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
                      AI Smart Credit Card Recommendation
                    </CardTitle>
                    <CardDescription>
                      Personalized analysis based on your financial profile and spending patterns
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="p-4 bg-primary/5 rounded-lg">
                      <h4 className="font-medium mb-2">Overall Strategy</h4>
                      <p className="text-sm">{aiRecommendation.overall_strategy}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="p-3 bg-green-50 rounded-lg">
                        <h5 className="font-medium text-green-800 mb-2">Top Recommended</h5>
                        <div className="space-y-1">
                          {aiRecommendation.top_recommended.slice(0, 3).map((cardId, idx) => {
                            const analysis = aiAnalyses.find(a => a.card_id === cardId);
                            return (
                              <div key={idx} className="text-xs text-green-700">
                                {analysis?.card_name || cardId}
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="p-3 bg-blue-50 rounded-lg">
                        <h5 className="font-medium text-blue-800 mb-2">Budget Friendly</h5>
                        <div className="space-y-1">
                          {aiRecommendation.budget_friendly.slice(0, 3).map((cardId, idx) => {
                            const analysis = aiAnalyses.find(a => a.card_id === cardId);
                            return (
                              <div key={idx} className="text-xs text-blue-700">
                                {analysis?.card_name || cardId}
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="p-3 bg-purple-50 rounded-lg">
                        <h5 className="font-medium text-purple-800 mb-2">Premium Options</h5>
                        <div className="space-y-1">
                          {aiRecommendation.premium_options.slice(0, 3).map((cardId, idx) => {
                            const analysis = aiAnalyses.find(a => a.card_id === cardId);
                            return (
                              <div key={idx} className="text-xs text-purple-700">
                                {analysis?.card_name || cardId}
                              </div>
                            );
                          })}
                        </div>
                      </div>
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
                  {aiAnalyses.slice(0, 6).map((analysis, index) => (
                    <motion.div
                      key={analysis.card_id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Card className="h-full">
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-lg">{analysis.card_name}</CardTitle>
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
                            {analysis.bank_name} • {analysis.card_type.replace('_', ' ')}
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

                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <p className="text-muted-foreground">Credit Limit</p>
                              <p className="font-medium">{formatCurrency(analysis.estimated_credit_limit)}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Annual Value</p>
                              <p className="font-medium">{formatCurrency(analysis.annual_value)}</p>
                            </div>
                          </div>

                          <div>
                            <p className="text-sm text-muted-foreground mb-2">Why It's Good</p>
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
                            <span>Spending Match: {(analysis.spending_match_score * 100).toFixed(0)}%</span>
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
                    Run AI analysis to get personalized credit card recommendations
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

export default CreditCardBrowser;