import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AppBar, Toolbar, Typography, Button } from '@mui/material';

function Menu() {
  const location = useLocation();

  const navButton = (label, to) => {
    const active = location.pathname === to;
    return (
      <Button
        color="inherit"
        component={Link}
        to={to}
        sx={{
          textTransform: 'none',
          fontSize: '0.9rem',
          letterSpacing: '0.5px',
          opacity: active ? 1 : 0.6,
          fontWeight: active ? 'bold' : 'normal',
          borderRadius: 0,
          mx: 0.5,
          '&:hover': { bgcolor: 'transparent', opacity: 1 },
        }}
      >
        {label}
      </Button>
    );
  };

  const Logo = () => (
    <svg width="42" height="42" viewBox="0 0 42 42" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="21" cy="21" r="14" stroke="white" strokeWidth="1.8" opacity="0.9" />
      <ellipse cx="21" cy="21" rx="7" ry="14" stroke="white" strokeWidth="1.2" opacity="0.4" />
      <line x1="7" y1="21" x2="35" y2="21" stroke="white" strokeWidth="1.2" opacity="0.4" />
      <line x1="9" y1="15" x2="33" y2="15" stroke="white" strokeWidth="1" opacity="0.3" />
      <line x1="9" y1="27" x2="33" y2="27" stroke="white" strokeWidth="1" opacity="0.3" />
      <path d="M 10 30 Q 21 8 34 18" stroke="#1ABC9C" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <polygon points="34,18 28,16 31,22" fill="#1ABC9C" />
    </svg>
  );

  return (
    <AppBar position="static">
      <Toolbar>
        <Typography variant="h6" sx={{ flexGrow: 1 }}>
          <Button
            color="inherit"
            component={Link}
            to="/"
            sx={{
              textTransform: 'uppercase',
              fontWeight: 'bold',
              fontSize: '1.2rem',
              letterSpacing: '2px',
              gap: 1.5,
              '&:hover': { bgcolor: 'transparent' },
            }}
          >
            <Logo />
            Apache Wayang Spatial
          </Button>
        </Typography>
        {navButton('Platform Independence', '/submit-job')}
        {navButton('Performance Exploration', '/perform-queries')}
        {navButton('Cross-platform Execution', '/show-jobs')}
      </Toolbar>
    </AppBar>
  );
}

export default Menu;