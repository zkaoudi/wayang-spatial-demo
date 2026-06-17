import React from 'react';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { orange } from '@mui/material/colors';
import CssBaseline from '@mui/material/CssBaseline'; // For baseline styles

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Menu from './Menu';
import HomePage from './pages/HomePage';
import ManagePlatforms from './pages/ManagePlatforms';
import SubmitJob from './pages/SubmitJob';
import MonitorExecution from './pages/MonitorExecution';
import ShowJobs from './pages/ShowJobs';
import PerformQueries from './pages/PerformQueries';

// Create a theme instance.
const theme = createTheme({
  palette: {
    primary: {
      main: '#1ABC9C', // Use turquoise as the primary color
    },
    secondary: {
      main: '#ffffff', // Use white as the secondary color
    },
    // The rest of the colors will default to the base theme's colors
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
    <CssBaseline/>
    <Router>
      <div>
        <Menu />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/manage-platforms" element={<ManagePlatforms />} />
          <Route path="/submit-job" element={<SubmitJob />} />
          <Route path="/show-jobs" element={<ShowJobs />} />
          <Route path="/monitor-execution" element={<MonitorExecution />} />
          <Route path="/perform-queries" element={<PerformQueries />} />
        </Routes>
      </div>
    </Router>
    </ThemeProvider>
  );
}

export default App;