import React, { useState, useEffect } from 'react';
import { Container, FormControl, InputLabel, Select, MenuItem, Box, Button, TextField, Table, TableContainer, TableRow, TableBody, TableHead, TableCell, Paper } from '@mui/material';
import Tree from 'react-d3-tree';
import platformProperties from './platforms/PlatformProperties.json';
import PlatformLegend from './PlatformLegend';
import Editor from 'react-simple-code-editor';
import Prism from 'prismjs';
import 'prismjs/components/prism-sql';
import 'prismjs/themes/prism.css';
import { CircularProgress } from '@mui/material';

function SubmitJob() {

  const [loading, setLoading] = useState(false);
  const nameMap = {
    "PostgreSQL": "Postgres",
    "Java Streams": "Java"
  };

  const [platformsInPlan, setPlatFormsInPlan] = useState(new Set());
  const [selectedKernel, setSelectedKernel] = useState('python');
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [planData, setPlanData] = useState(null);
  const notebookUrls = {
    java: "http://localhost:8888/notebooks/notebook-java.ipynb",
    scalawordcount: "http://localhost:8888/notebooks/notebook-scala.ipynb",
    scalatpch: "http://localhost:8888/notebooks/notebook-scala-tpch-hybrid.ipynb",
    scalamulticontext: "http://localhost:8888/notebooks/notebook-scala-multicontext.ipynb",
    python: "http://localhost:8888/notebooks/notebook-python.ipynb",
    spatial: "http://localhost:8888/notebooks/notebook-java-spatial.ipynb",
    forecast: "http://localhost:8888/notebooks/notebook-forecast-pipeline-java.ipynb",
  };

  const [sqlInput, setSqlInput] = useState('SELECT * FROM postgres.nation, postgres.region WHERE r_regionkey = n_regionkey;');
  const [sqlHeaders, setSqlHeaders] = useState([]);
  const [sqlOutput, setSqlOutput] = useState([]);

  const platformLookup = platformProperties.platforms.reduce((acc, platform) => {
    // Create a normalized name map (you can extend this as needed)
    const key = Object.keys(nameMap).find(k => k === platform.name) || platform.name;
    acc[key] = { icon: platform.icon, color: platform.color, label: platform.name };
    return acc;
  }, {});


  const handleKernelChange = (e) => {
    setSelectedKernel(e.target.value);
    setShowCustomInput(e.target.value === 'None');
  };

  const handleSubmitSql = async () => {
    setLoading(true);         // Start loading
    setSqlOutput([]);         // Clear previous output

    try {
      const response = await fetch('http://localhost:4000/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command: sqlInput }),
      });
      const data = await response.json();
      setSqlHeaders(data.headers);
      setSqlOutput(data.rows);
      console.log(data)
    } catch (error) {
      console.error('Error executing SQL:', error);
      setSqlOutput([]);
    } finally {
      setLoading(false);      // Stop loading
      handleRefresh();
    }
  };





  const renderCustomNodeElement = ({ nodeDatum, toggleNode }) => {
    const mappedName = nameMap[nodeDatum.platform] || nodeDatum.platform;
    const platformData = platformLookup[mappedName] || {};
    const platformColor = platformData.color || 'grey';

    return (
      <g>
        <circle fill={platformColor} r={15} onClick={toggleNode} />
        <text fill="black" strokeWidth=".5" x={18} dy=".35em" onClick={toggleNode}>
          {nodeDatum.name}
        </text>
      </g>
    );
  };

  const collectPlatformsFromPlan = (node) => {
  const platforms = new Set();
  const traverse = (node) => {
    if (node.platform) {
      const mappedPlatform = nameMap[node.platform] || node.platform;
      platforms.add(mappedPlatform);
    }
    if (node.children) {
      node.children.forEach(traverse);
    }
  };
  traverse(node);
  return platforms;
};

const fetchPlanData = async () => {
  try {
    // Step 1: Fetch all jobs
    const jobsResponse = await fetch('http://localhost:4000/jobs');

    if (!jobsResponse.ok) {
      throw new Error('Failed to fetch jobs list');
    }

    const jobs = await jobsResponse.json();

    if (!Array.isArray(jobs) || jobs.length === 0) {
      throw new Error('No jobs found');
    }

    // Step 2: Find the latest job by timestamp (or use your preferred sorting logic)
    const latestJob = jobs.sort((a, b) => b.timestamp - a.timestamp)[0];

    // Step 3: Fetch the execution plan for the latest job
    const planResponse = await fetch(`http://localhost:4000/jobs/${latestJob.id}/execution`);
    
    if (!planResponse.ok) {
      throw new Error(`Failed to fetch execution plan for job ${latestJob.id}`);
    }

    const data = await planResponse.json();

    // Step 4: Update state
    setPlanData(data);
    const newPlatformsInPlan = collectPlatformsFromPlan(data);
    setPlatFormsInPlan(newPlatformsInPlan);

  } catch (error) {
    console.error('Error fetching plan data:', error);
    setPlanData(null);
    setPlatFormsInPlan(new Set());
  }
};


  // Function to handle manual data refresh
  const handleRefresh = () => {
    fetchPlanData(); // Fetch updated plan data
  };

  const displayNotebook = (url) => (
    <Box sx={{ width: '100%', height: '70vh' }}>
      <iframe
        src={url}
        width="100%"
        height="100%"
        title="Notebook"
        style={{ border: '1px solid #ccc' }}
      ></iframe>
    </Box>
  )

  const displaySqlTab = () => (
    <Box>
      <Editor
        value={sqlInput}
        onValueChange={setSqlInput}
        highlight={code => Prism.highlight(code, Prism.languages.sql, 'sql')}
        padding={10}
        style={{
          fontFamily: 'monospace',
          fontSize: 14,
          border: '1px solid #ccc',
          borderRadius: 4,
          minHeight: '120px',
          backgroundColor: '#f9f9f9'
        }}
      />

      <Button variant="contained" onClick={handleSubmitSql} sx={{ marginBottom: 2 }}>
        Run SQL
      </Button>
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', my: 2 }}>
          <CircularProgress />
        </Box>
      ) : (
        sqlOutput.length > 0 && (
          <TableContainer component={Paper}>
            <Table>
            <TableHead>
              <TableRow>
                {sqlHeaders.map((key) => (
                  <TableCell key={key}>{key}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {sqlOutput.map((row, index) => (
                <TableRow key={index}>
                  {sqlHeaders.map((key) => (
                    <TableCell key={key}>{row[key]}</TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>

            </Table>
          </TableContainer>
        )
      )}

    </Box>
  );


  return (
    <Container maxWidth="lg" sx={{ display: 'flex', height: '100vh' }}>
      {/* Left side: Kernel select and notebook */}
      <Box sx={{ paddingTop: '20px', width: '70%', display: 'flex', flexDirection: 'column' }}>
        <FormControl fullWidth sx={{ marginBottom: 2 }}>
          <InputLabel id="kernel-select-label">Notebooks</InputLabel>
          <Select
            labelId="kernel-select-label"
            value={selectedKernel}
            label="Notebooks"
            onChange={handleKernelChange}
          >
            {/*<MenuItem value="java">Java</MenuItem--> */}
            <MenuItem value="scalawordcount">Scala WordCount</MenuItem>
            <MenuItem value="python">Python WordCount</MenuItem>
            <MenuItem value="scalatpch">Scala TPC-H</MenuItem>
            {/*<MenuItem value="scalamulticontext">Federated-Processing-Scala</MenuItem> */}
            <MenuItem value="None">SQL Custom Input</MenuItem>
            <MenuItem value="spatial">Spatial Java</MenuItem>
            <MenuItem value="forecast">Forecast Pipeline</MenuItem>
          </Select>
        </FormControl>
        {showCustomInput ? displaySqlTab({}) : displayNotebook(notebookUrls[selectedKernel])}
      </Box>
     
    </Container>
  );
}

export default SubmitJob;
