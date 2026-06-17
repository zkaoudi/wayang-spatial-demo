import React from 'react';
import { Box, Typography } from '@mui/material';
import logo from '../img/wayang.png';

function HomePage() {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '50vh', 
      }}
    >
      {/* Logo Image */}
      <Box
        component="img"
        sx={{
          height: 150, 
          width: 'auto',
          marginBottom: 4, 
        }}
        alt="Wayang Logo"
        src={logo}
      />
      {/* Paragraph of Text */}
      <Typography variant="h6" textAlign="center" sx={{ maxWidth: { xs: '100%', sm: '600px' }, mx: 'auto' }}>
        Welcome to the Apache Wayang (incubating) Demo. This GUI allows you to manage your platforms, submit jobs, analyze the plans, and monitor the execution!
      </Typography>
    </Box>
  );
}

export default HomePage;
