import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Typography, 
  Button, 
  Container, 
  Grid, 
  Card, 
  CardContent,
  CardActions,
  Chip,
  IconButton,
  TextField,
  InputAdornment
} from '@mui/material';
import { 
  Explore,
  VoiceChat,
  Map,
  CultureOutlined,
  FlightTakeoff,
  LocationOn,
  Mic,
  MicOff,
  Search
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import axios from 'axios';

const Home = () => {
  const [isListening, setIsListening] = useState(false);
  const [currentLocation, setCurrentLocation] = useState('India');
  const [news, setNews] = useState([]);
  const [newsLoading, setNewsLoading] = useState(false);
  const [newsError, setNewsError] = useState(null);
  const [cityQuery, setCityQuery] = useState('');
  const [searchedCity, setSearchedCity] = useState('');

  const fetchCityNews = async (city) => {
    if (!city) return;
    setNewsLoading(true);
    setNewsError(null);
    try {
      const response = await axios.get('https://newsapi.org/v2/everything', {
        params: {
          q: city,
          language: 'en',
          sortBy: 'publishedAt',
          pageSize: 5,
          apiKey: '592662cf68de43d1a2d61e4b47257fe8',
        },
      });
      setNews(response.data.articles || []);
    } catch (error) {
      setNewsError('Unable to fetch news for this city right now.');
    } finally {
      setNewsLoading(false);
    }
  };

  const handleSearchSubmit = () => {
    const city = cityQuery.trim();
    if (!city) return;
    setSearchedCity(city);
    fetchCityNews(city);
  };

  // Trigger search on Enter key
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSearchSubmit();
    }
  };

  useEffect(() => {
    const fetchNews = async () => {
      setNewsLoading(true);
      setNewsError(null);
      try {
        const response = await axios.get('https://newsapi.org/v2/top-headlines', {
          params: {
            country: 'in',
            pageSize: 5,
            apiKey: '592662cf68de43d1a2d61e4b47257fe8',
          },
        });
        setNews(response.data.articles);
      } catch (error) {
        setNewsError('Unable to fetch news at this time.');
      } finally {
        setNewsLoading(false);
      }
    };
    fetchNews();
  }, []);

  const features = [
    {
      icon: <VoiceChat sx={{ fontSize: 40, color: '#FF6B35' }} />,
      title: 'Voice Assistant',
      description: 'Hindi & English voice commands for hands-free navigation',
      action: 'Try Voice',
      path: '/voice'
    },
    {
      icon: <Map sx={{ fontSize: 40, color: '#FF6B35' }} />,
      title: 'Trip Planner',
      description: 'AI-powered personalized itineraries for your perfect trip',
      action: 'Plan Trip',
      path: '/plan'
    },
    {
      icon: <Explore sx={{ fontSize: 40, color: '#FF6B35' }} />,
      title: 'Explore India',
      description: 'Discover hidden gems and cultural experiences across Bharat',
      action: 'Explore',
      path: '/explore'
    }
  ];

  const quickActions = [
    { label: 'Rajasthan Heritage', color: 'primary', value: 'Rajasthan' },
    { label: 'Kerala Backwaters', color: 'secondary', value: 'Kerala' },
    { label: 'Goa Beaches', color: 'primary', value: 'Goa' },
    { label: 'Himachal Hills', color: 'secondary', value: 'Himachal Pradesh' }
  ];

  const handleVoiceToggle = () => {
    setIsListening(!isListening);
    // Voice functionality would be implemented here
  };

  return (
    <Box sx={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)' }}>
      {/* Hero Section */}
      <Container maxWidth="lg" sx={{ pt: 4, pb: 8 }}>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <Box textAlign="center" mb={6}>
            <Typography 
              variant="h1" 
              sx={{ 
                fontSize: { xs: '2.5rem', md: '4rem' },
                fontWeight: 700,
                background: 'linear-gradient(135deg, #FF6B35 0%, #F7931E 100%)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                mb: 2
              }}
            >
              Tripify-AI 🇮🇳
            </Typography>
            <Typography 
              variant="h5" 
              color="text.secondary" 
              sx={{ mb: 4, maxWidth: '600px', mx: 'auto' }}
            >
              Your intelligent offline travel companion for exploring the incredible diversity of Bharat
            </Typography>
            
            {/* Voice Button */}
            <Box sx={{ mb: 4 }}>
              <IconButton
                onClick={handleVoiceToggle}
                sx={{
                  width: 80,
                  height: 80,
                  background: isListening 
                    ? 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'
                    : 'linear-gradient(135deg, #FF6B35 0%, #F7931E 100%)',
                  color: 'white',
                  '&:hover': {
                    transform: 'scale(1.1)',
                  },
                  animation: isListening ? 'pulse 1.5s infinite' : 'none',
                  '@keyframes pulse': {
                    '0%': {
                      boxShadow: '0 0 0 0 rgba(255, 107, 53, 0.7)',
                    },
                    '70%': {
                      boxShadow: '0 0 0 10px rgba(255, 107, 53, 0)',
                    },
                    '100%': {
                      boxShadow: '0 0 0 0 rgba(255, 107, 53, 0)',
                    },
                  }
                }}
              >
                {isListening ? <MicOff sx={{ fontSize: 32 }} /> : <Mic sx={{ fontSize: 32 }} />}
              </IconButton>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                {isListening ? 'Listening... Say "Take me to Goa"' : 'Tap to use voice commands'}
              </Typography>
            </Box>

            {/* City Search */}
            <Box sx={{ mb: 4 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>Search City News & Alerts</Typography>
              <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                <TextField
                  placeholder="Enter a city (e.g., Goa, Jaipur, Kochi)"
                  value={cityQuery}
                  onChange={(e) => setCityQuery(e.target.value)}
                  onKeyDown={handleKeyDown}
                  size="small"
                  sx={{ width: { xs: '100%', sm: 400 } }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search />
                      </InputAdornment>
                    ),
                  }}
                />
                <Button 
                  variant="contained" 
                  onClick={handleSearchSubmit}
                  sx={{
                    background: 'linear-gradient(135deg, #FF6B35 0%, #F7931E 100%)',
                    '&:hover': { background: 'linear-gradient(135deg, #E64A19 0%, #F57C00 100%)' }
                  }}
                >
                  Search
                </Button>
              </Box>
            </Box>

            {/* Quick Actions */}
            <Box sx={{ mb: 4 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>Popular Destinations</Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, justifyContent: 'center' }}>
                {quickActions.map((action, index) => (
                  <Chip
                    key={index}
                    label={action.label}
                    color={action.color}
                    variant="outlined"
                    clickable
                    onClick={() => { setCityQuery(action.value); setSearchedCity(action.value); fetchCityNews(action.value); }}
                    sx={{ 
                      '&:hover': { 
                        transform: 'translateY(-2px)',
                        boxShadow: 2
                      },
                      transition: 'all 0.3s ease'
                    }}
                  />
                ))}
              </Box>
            </Box>

            {/* News & Real-Time Alerts Section */}
            <Box sx={{ mb: 4 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>
                📰 News & Real-Time Alerts{searchedCity ? ` — ${searchedCity}` : ''}
              </Typography>
              {!searchedCity ? (
                <Typography color="text.secondary">Search for a city to see the latest local travel news and alerts.</Typography>
              ) : newsLoading ? (
                <Typography color="text.secondary">Loading news...</Typography>
              ) : newsError ? (
                <Typography color="error.main">{newsError}</Typography>
              ) : news.length === 0 ? (
                <Typography color="text.secondary">No recent articles found. Try another city.</Typography>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {news.map((article, idx) => (
                    <Card key={idx} sx={{ background: '#fffbe6', borderLeft: '4px solid #FF6B35', boxShadow: 1 }}>
                      <CardContent>
                        <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                          {article.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                          {article.description}
                        </Typography>
                        <Button href={article.url} target="_blank" rel="noopener" size="small" sx={{ color: '#FF6B35', textTransform: 'none' }}>
                          Read more
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </Box>
              )}
            </Box>
          </Box>
        </motion.div>

        {/* Features Grid */}
        <Grid container spacing={4}>
          {features.map((feature, index) => (
            <Grid item xs={12} md={4} key={index}>
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: index * 0.2 }}
              >
                <Card 
                  sx={{ 
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-8px)',
                      boxShadow: '0 20px 40px rgba(0,0,0,0.1)'
                    }
                  }}
                >
                  <CardContent sx={{ flexGrow: 1, textAlign: 'center', p: 3 }}>
                    <Box sx={{ mb: 2 }}>
                      {feature.icon}
                    </Box>
                    <Typography variant="h5" component="h2" gutterBottom fontWeight={600}>
                      {feature.title}
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                      {feature.description}
                    </Typography>
                  </CardContent>
                  <CardActions sx={{ justifyContent: 'center', pb: 3 }}>
                    <Button 
                      variant="contained" 
                      size="large"
                      sx={{
                        background: 'linear-gradient(135deg, #FF6B35 0%, #F7931E 100%)',
                        px: 4,
                        '&:hover': {
                          background: 'linear-gradient(135deg, #E64A19 0%, #F57C00 100%)',
                        }
                      }}
                    >
                      {feature.action}
                    </Button>
                  </CardActions>
                </Card>
              </motion.div>
            </Grid>
          ))}
        </Grid>

        {/* Offline Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1 }}
        >
          <Box 
            sx={{ 
              mt: 6, 
              p: 3, 
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              borderRadius: 3,
              color: 'white',
              textAlign: 'center'
            }}
          >
            <Typography variant="h6" gutterBottom>
              🔋 Works Offline
            </Typography>
            <Typography variant="body1">
              Tripify-AI works perfectly even in low-connectivity areas across rural India. 
              Your travel companion is always ready!
            </Typography>
          </Box>
        </motion.div>

        {/* Current Location */}
        <Box sx={{ mt: 4, textAlign: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
            <LocationOn color="primary" />
            <Typography variant="body1" color="text.secondary">
              Current Location: {currentLocation}
            </Typography>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default Home;
