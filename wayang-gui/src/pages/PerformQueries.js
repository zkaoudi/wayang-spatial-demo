import React, { useState } from 'react';
import {
  Container,
  Box,
  Typography,
  Grid,
  Checkbox,
  FormControlLabel,
  FormGroup,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  ListSubheader,
  Button,
  Modal,
  IconButton,
  Paper,
  Slider,
  Tabs,
  Tab,
} from '@mui/material';
import MapIcon from '@mui/icons-material/Map';
import CloseIcon from '@mui/icons-material/Close';
import mapResultPlaceholder from './map_result.png';
import { MapContainer, TileLayer, GeoJSON } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const PLATFORMS = ['Java', 'PostGIS', 'Sedona'];

const DATASETS = [
  'NYC Taxi Trips',
  'OpenStreetMap Roads',
  'US Census Boundaries',
  'World Cities',
  'Climate Sensor Data',
];

const QUERIES = [
  {
    id: 'q1',
    label: 'Filter (Bounding Box)',
    type: 'filter',
    selectivities: [
      { key: 'selectivity', label: 'Selectivity', min: 1, max: 100, default: 50, unit: '%' },
    ],
  },
  {
    id: 'q2',
    label: 'Filter (Distance)',
    type: 'filter',
    selectivities: [
      { key: 'radius', label: 'Radius', min: 1, max: 1000, default: 100, unit: 'km' },
    ],
  },
  {
    id: 'q3',
    label: 'Filter (Attribute + Spatial)',
    type: 'filter',
    selectivities: [
      { key: 'spatialSelectivity', label: 'Spatial Selectivity', min: 1, max: 100, default: 50, unit: '%' },
      { key: 'attributeSelectivity', label: 'Attribute Selectivity', min: 1, max: 100, default: 50, unit: '%' },
    ],
  },
  {
    id: 'q4',
    label: 'Join (Distance)',
    type: 'join',
    selectivities: [
      { key: 'joinDistance', label: 'Join Distance', min: 1, max: 500, default: 50, unit: 'km' },
    ],
  },
  {
    id: 'q5',
    label: 'Join (Point-in-Polygon)',
    type: 'join',
    selectivities: [
      { key: 'selectivity', label: 'Selectivity', min: 1, max: 100, default: 50, unit: '%' },
    ],
  },
  {
    id: 'q6',
    label: 'Filter + Join',
    type: 'mix',
    selectivities: [
      { key: 'filterSelectivity', label: 'Filter Selectivity', min: 1, max: 100, default: 50, unit: '%' },
      { key: 'joinDistance', label: 'Join Distance', min: 1, max: 500, default: 50, unit: 'km' },
    ],
  },
  {
    id: 'q7',
    label: 'Join + Filter',
    type: 'mix',
    selectivities: [
      { key: 'joinDistance', label: 'Join Distance', min: 1, max: 500, default: 50, unit: 'km' },
      { key: 'filterSelectivity', label: 'Filter Selectivity', min: 1, max: 100, default: 50, unit: '%' },
    ],
  },
  {
    id: 'q8',
    label: 'Filter + Join + Filter',
    type: 'mix',
    selectivities: [
      { key: 'preFilterSelectivity', label: 'Pre-filter Selectivity', min: 1, max: 100, default: 50, unit: '%' },
      { key: 'joinDistance', label: 'Join Distance', min: 1, max: 500, default: 50, unit: 'km' },
      { key: 'postFilterSelectivity', label: 'Post-filter Selectivity', min: 1, max: 100, default: 50, unit: '%' },
    ],
  },
];

const TYPE_LABELS = { filter: 'Filter Only', join: 'Join Only', mix: 'Filter + Join' };

function buildDefaultSelectivities(query) {
  if (!query) return {};
  return Object.fromEntries(query.selectivities.map((s) => [s.key, s.default]));
}

const PLATFORM_COLORS = { Java: '#4472C4', Sedona: '#E85D26', PostGIS: '#2E8B3A' };

function ExecutionBarChart({ times }) {
  const entries = Object.entries(times);
  if (entries.length === 0) return null;

  const chartW = 500, chartH = 240;
  const marginL = 60, marginB = 50, marginT = 20, marginR = 20;
  const plotW = chartW - marginL - marginR;
  const plotH = chartH - marginT - marginB;

  const maxTime = Math.max(...entries.map(([, v]) => v)) * 1.2;
  const barWidth = Math.min(60, (plotW / entries.length) * 0.5);
  const gap = plotW / entries.length;

  return (
    <svg width="100%" viewBox={`0 0 ${chartW} ${chartH}`} xmlns="http://www.w3.org/2000/svg">
      {/* Y gridlines + labels */}
      {[0, 0.25, 0.5, 0.75, 1].map((t) => {
        const y = marginT + plotH * (1 - t);
        const val = (maxTime * t).toFixed(1);
        return (
          <g key={t}>
            <line x1={marginL} y1={y} x2={marginL + plotW} y2={y} stroke="#e0e0e0" strokeWidth="1" />
            <text x={marginL - 8} y={y + 4} textAnchor="end" fontSize="11" fill="#666">{val}</text>
          </g>
        );
      })}

      {/* Y axis label */}
      <text transform={`translate(14, ${marginT + plotH / 2}) rotate(-90)`} textAnchor="middle" fontSize="12" fill="#444">
        Execution time (s)
      </text>

      {/* Bars */}
      {entries.map(([platform, time], i) => {
        const barH = (time / maxTime) * plotH;
        const x = marginL + gap * i + gap / 2 - barWidth / 2;
        const y = marginT + plotH - barH;
        const color = PLATFORM_COLORS[platform] || '#888';
        return (
          <g key={platform}>
            <rect x={x} y={y} width={barWidth} height={barH} fill={color} rx="3" />
            {/* Value label */}
            <text x={x + barWidth / 2} y={y - 6} textAnchor="middle" fontSize="12" fontWeight="bold" fill={color}>
              {time}s
            </text>
            {/* X label */}
            <text x={x + barWidth / 2} y={marginT + plotH + 20} textAnchor="middle" fontSize="12" fill="#444">
              {platform}
            </text>
          </g>
        );
      })}

      {/* Axes */}
      <line x1={marginL} y1={marginT} x2={marginL} y2={marginT + plotH} stroke="#aaa" strokeWidth="1.5" />
      <line x1={marginL} y1={marginT + plotH} x2={marginL + plotW} y2={marginT + plotH} stroke="#aaa" strokeWidth="1.5" />
    </svg>
  );
}

function PerformQueries() {
  const [selectedPlatforms, setSelectedPlatforms] = useState([]);
  const [selectedDataset, setSelectedDataset] = useState('');
  const [selectedDataset2, setSelectedDataset2] = useState('');
  const [selectedQueryId, setSelectedQueryId] = useState('');
  const [selectivityValues, setSelectivityValues] = useState({});
  const [openResultsModal, setOpenResultsModal] = useState(false);
  const [resultsTab, setResultsTab] = useState(0);
  const [queryResults, setQueryResults] = useState(null);
  const [executionTimes, setExecutionTimes] = useState({});
  const [loading, setLoading] = useState(false);

  const selectedQuery = QUERIES.find((q) => q.id === selectedQueryId) || null;

  const handlePlatformChange = (platform) => {
    setSelectedPlatforms((prev) =>
      prev.includes(platform) ? prev.filter((p) => p !== platform) : [...prev, platform]
    );
  };

  const handleQueryChange = (e) => {
    const id = e.target.value;
    const query = QUERIES.find((q) => q.id === id) || null;
    setSelectedQueryId(id);
    setSelectivityValues(buildDefaultSelectivities(query));
    setSelectedDataset2('');
  };

  const needsTwoDatasets = selectedQuery && (selectedQuery.type === 'join' || selectedQuery.type === 'mix');

  const handleSelectivityChange = (key, value) => {
    setSelectivityValues((prev) => ({ ...prev, [key]: value }));
  };

  const canRun = selectedPlatforms.length > 0 && selectedDataset && selectedQueryId && !loading
    && (!needsTwoDatasets || selectedDataset2);

  // Mock base times (s) per platform per query type — replace with real API response later
  const mockBaseTimes = {
    Java:    { filter: 12, join: 45, mix: 30 },
    PostGIS: { filter: 3,  join: 22, mix: 14 },
    Sedona:  { filter: 5,  join: 15, mix: 10 },
  };

  const generateMockTimes = (platforms, queryType) =>
    Object.fromEntries(
      platforms.map((p) => {
        const base = mockBaseTimes[p]?.[queryType] ?? 10;
        return [p, +(base * (0.85 + Math.random() * 0.3)).toFixed(1)];
      })
    );

  const handleRunQuery = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        platforms: selectedPlatforms.join(','),
        dataset: selectedDataset,
        ...(needsTwoDatasets && { dataset2: selectedDataset2 }),
        query: selectedQueryId,
        ...selectivityValues,
      });
      const res = await fetch(`http://localhost:4000/query?${params}`);
      const data = await res.json();
      setQueryResults(data);
      // Use real times from response if available, otherwise fall back to mock
      setExecutionTimes(data.executionTimes ?? generateMockTimes(selectedPlatforms, selectedQuery?.type));
    } catch (err) {
      console.error('Failed to run query:', err);
      setQueryResults(null);
      setExecutionTimes(generateMockTimes(selectedPlatforms, selectedQuery?.type));
    } finally {
      setLoading(false);
      setOpenResultsModal(true);
    }
  };

  // Group queries by type for the dropdown
  const groupedQueries = ['filter', 'join', 'mix'].map((type) => ({
    type,
    queries: QUERIES.filter((q) => q.type === type),
  }));

  return (
    <Container maxWidth="md">
      <Box sx={{ my: 4 }}>
        <Typography variant="h4" component="h1" sx={{ mb: 2, textAlign: 'left' }}>
          Run Queries
        </Typography>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12}>

            {/* Platform Selection */}
            <Paper elevation={3} sx={{ borderRadius: '15px', marginTop: '20px', p: 3 }}>
              <Typography variant="subtitle1" sx={{ mb: 2 }}>
                Select Platform(s)
              </Typography>
              <FormGroup row>
                {PLATFORMS.map((platform) => (
                  <FormControlLabel
                    key={platform}
                    control={
                      <Checkbox
                        checked={selectedPlatforms.includes(platform)}
                        onChange={() => handlePlatformChange(platform)}
                        color="primary"
                      />
                    }
                    label={platform}
                  />
                ))}
              </FormGroup>
            </Paper>

            {/* Dataset Selection */}
            <Paper elevation={3} sx={{ borderRadius: '15px', marginTop: '20px', p: 3 }}>
              <Typography variant="subtitle1" sx={{ mb: 2 }}>
                Select Dataset{needsTwoDatasets ? 's' : ''}
              </Typography>
              <FormControl fullWidth>
                <InputLabel>{needsTwoDatasets ? 'Dataset A' : 'Dataset'}</InputLabel>
                <Select
                  value={selectedDataset}
                  label={needsTwoDatasets ? 'Dataset A' : 'Dataset'}
                  onChange={(e) => setSelectedDataset(e.target.value)}
                >
                  {DATASETS.map((ds) => (
                    <MenuItem key={ds} value={ds}>{ds}</MenuItem>
                  ))}
                </Select>
              </FormControl>
              {needsTwoDatasets && (
                <FormControl fullWidth sx={{ mt: 2 }}>
                  <InputLabel>Dataset B</InputLabel>
                  <Select
                    value={selectedDataset2}
                    label="Dataset B"
                    onChange={(e) => setSelectedDataset2(e.target.value)}
                  >
                    {DATASETS.map((ds) => (
                      <MenuItem key={ds} value={ds}>{ds}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
            </Paper>

            {/* Query Selection */}
            <Paper elevation={3} sx={{ borderRadius: '15px', marginTop: '20px', p: 3 }}>
              <Typography variant="subtitle1" sx={{ mb: 2 }}>
                Select Query
              </Typography>
              <FormControl fullWidth>
                <InputLabel>Query</InputLabel>
                <Select
                  value={selectedQueryId}
                  label="Query"
                  onChange={handleQueryChange}
                >
                  {groupedQueries.map(({ type, queries }) => [
                    <ListSubheader key={type} sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                      {TYPE_LABELS[type]}
                    </ListSubheader>,
                    ...queries.map((q) => (
                      <MenuItem key={q.id} value={q.id} sx={{ pl: 3 }}>
                        {q.label}
                      </MenuItem>
                    )),
                  ])}
                </Select>
              </FormControl>

              {/* Selectivity sliders */}
              {selectedQuery && (
                <Box sx={{ mt: 3 }}>
                  <Typography variant="subtitle1" sx={{ mb: 1 }}>
                    Selectivity Parameters
                  </Typography>
                  {selectedQuery.selectivities.map((s) => (
                    <Box key={s.key} sx={{ mb: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography variant="body2">{s.label}</Typography>
                        <Typography variant="body2" color="primary">
                          {selectivityValues[s.key]} {s.unit}
                        </Typography>
                      </Box>
                      <Slider
                        value={selectivityValues[s.key] ?? s.default}
                        min={s.min}
                        max={s.max}
                        onChange={(_, value) => handleSelectivityChange(s.key, value)}
                        color="primary"
                        size="small"
                      />
                    </Box>
                  ))}
                </Box>
              )}
            </Paper>

            {/* Run + Visualize Buttons */}
            <Box sx={{ marginTop: '20px', display: 'flex', gap: 2 }}>
              <Button
                variant="contained"
                color="primary"
                size="large"
                onClick={handleRunQuery}
                disabled={!canRun}
                sx={{ borderRadius: '10px', px: 4, py: 1.5 }}
              >
                {loading ? 'Running...' : 'Run'}
              </Button>
            </Box>

          </Grid>
        </Grid>
      </Box>

      {/* Results Modal — chart + map tabs */}
      <Modal
        open={openResultsModal}
        onClose={() => setOpenResultsModal(false)}
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        <Box
          sx={{
            outline: 'none',
            position: 'relative',
            width: '600px',
            bgcolor: 'background.paper',
            borderRadius: '15px',
            p: 3,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          <IconButton
            aria-label="close"
            onClick={() => setOpenResultsModal(false)}
            sx={{ position: 'absolute', right: 8, top: 8, color: 'primary.main' }}
          >
            <CloseIcon />
          </IconButton>
          <Typography variant="h6" align="center" sx={{ mb: 1 }}>
            Query Results
          </Typography>
          <Tabs value={resultsTab} onChange={(_, v) => setResultsTab(v)} centered sx={{ mb: 2 }}>
            <Tab label="Execution Time" />
            <Tab label="Results on Map" />
          </Tabs>
          {resultsTab === 0 && (
            <Box sx={{ flex: 1, overflow: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ExecutionBarChart times={executionTimes} />
            </Box>
          )}
          {resultsTab === 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center' }}>
              <Box component="img" src={mapResultPlaceholder} alt="Query result map"
                sx={{ width: '100%', borderRadius: '8px' }}
              />
            </Box>
          )}
        </Box>
      </Modal>
    </Container>
  );
}

export default PerformQueries;
