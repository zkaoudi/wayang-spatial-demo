import React, { useState, useEffect, useRef } from 'react';
import {
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Paper,
  IconButton,
  Modal,
  Box,
  Typography,
  Grid,
  Container,
  Button
} from '@mui/material';

import AccountTreeIcon from '@mui/icons-material/AccountTree';
import AccountTreeOutlined from '@mui/icons-material/AccountTreeOutlined';
import AccountTreeTwoTone from '@mui/icons-material/AccountTreeTwoTone';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import ZoomOutIcon from '@mui/icons-material/ZoomOut';
import MapIcon from '@mui/icons-material/Map';
import CloseIcon from '@mui/icons-material/Close';
import Tree from 'react-d3-tree';

import platformProperties from './platforms/PlatformProperties.json';
import datacenterLocations from './platforms/locations.json';

import PlatformLegend from './PlatformLegend';
import ExecutionPlanMap from './platforms/ExecutionPlanMap.js';

const nameMap = {
  "PostgreSQL": "Postgres",
  "Java Streams": "Java"
};

const platformLookup = platformProperties.platforms.reduce((acc, platform) => {
  const key = Object.keys(nameMap).find(k => k === platform.name) || platform.name;
  acc[key] = { icon: platform.icon, color: platform.color };
  return acc;
}, {});

const regionCoordinates = datacenterLocations.datacenters.reduce((acc, dc) => {
  acc[dc.name] = [dc.latitude, dc.longitude];
  return acc;
}, {});



function ShowJobs() {

  const [jobs, setJobs] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(false);
  const [fetchedPlans, setFetchedPlans] = useState({}); // { jobId: { logical, execution } }

  const [openMapModal, setOpenMapModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null); // State to store the selected job
  const [modalTitle, setModalTitle] = useState('');
  const [openModal, setOpenModal] = useState(false);
  const [selectedTree, setSelectedTree] = useState(null);
  const [scale, setScale] = useState(0.5);
  const [translate, setTranslate] = useState({ x: 0, y: 0 });
  const [planType, setPlanType] = useState(''); // 'logical', 'execution', or 'both'
  const modalContentRef = useRef(null);
  const [modalSize, setModalSize] = useState({ width: '50%', height: '80%' });

  const collectPlatformsFromPlan = (node, set) => {
    if (node.platform) set.add(node.platform);
  
    if (node.children) {
      node.children.forEach((child) => collectPlatformsFromPlan(child, set));
    }
  };
  
  
  const handleOnLayoutChange = ({ size: { width, height } }) => {
    setTranslate({ x: width / 2, y: height / 2 });
  };

  // Handlers to zoom in and zoom out
  const handleZoomIn = () => {
    setScale(scale * 1.2); // Increase scale by 20%
  };

  const handleZoomOut = () => {
    setScale(scale / 1.2); // Decrease scale by 20%
  };
  const handleCloseModal = () => {
    setOpenModal(false);
    setSelectedTree(null);
  };

  const handleShowLogicalPlan = async (job) => {
    const res = await fetch(`http://localhost:4000/jobs/${job.id}/logical`);
    const plan = await res.json();
    setFetchedPlans((prev) => ({
      ...prev,
      [job.id]: { ...(prev[job.id] || {}), logical: plan },
    }));
    setSelectedTree(plan);
    setPlanType('logical');
    setOpenModal(true);
    setModalTitle(`${job.id} - Wayang Plan`);
  };
  
  
  const handleShowExecutionPlan = async (job) => {
    const res = await fetch(`http://localhost:4000/jobs/${job.id}/execution`);
    const plan = await res.json();
    setFetchedPlans((prev) => ({
      ...prev,
      [job.id]: { ...(prev[job.id] || {}), execution: plan },
    }));
    setSelectedTree(plan);
    setPlanType('execution');
    setOpenModal(true);
    setModalTitle(`${job.id} - Execution Plan`);
  };
  
  
  const handleShowBothPlans = async (job) => {
    const [logicalRes, executionRes] = await Promise.all([
      fetch(`http://localhost:4000/jobs/${job.id}/logical`),
      fetch(`http://localhost:4000/jobs/${job.id}/execution`)
    ]);
  
    const [logical, execution] = await Promise.all([
      logicalRes.json(),
      executionRes.json()
    ]);
  
    setFetchedPlans((prev) => ({
      ...prev,
      [job.id]: { logical, execution },
    }));
    setSelectedTree(null);
    setSelectedJob(job);
    setPlanType('both');
    setOpenModal(true);
    setModalTitle(`Job ${job.id} - Both Plans`);
  };
  
  const handleOpenMapModal = async (job) => {
    const res = await fetch(`http://localhost:4000/jobs/${job.id}/execution`);
    const execution = await res.json();
  
    // Traverse and assign region coordinates to each node based on platform type
    const addLocationsToTree = (node) => {

      // You could map platform to region statically or infer it from a job definition
      const platformToRegion = {
        Postgres: 'eu-central-1',
        Spark: 'sa-east-1',
        Flink: 'cn-north-1',
        Java: 'us-west-1',
        Tensorflow: 'ca-central-1',
      };
  
      const platformKey = nameMap[node.platform] || node.platform;
      const region = platformToRegion[platformKey];
  
      if (region && regionCoordinates[region]) {
        console.log(region)
        const [lat, lng] = regionCoordinates[region];
        node.region = region;
        node.location = [lat, lng];

      }

  
      if (node.children) {
        node.children.forEach(addLocationsToTree);
      }
      console.log(node)
    };
    
  
    addLocationsToTree(execution);
    setSelectedJob({ ...job, execution });
    setOpenMapModal(true);
  };
  
  
  const handleCloseMapModal = () => {
    setOpenMapModal(false); // Close the modal
  };
  
  

  useEffect(() => {
    const fetchJobs = async () => {
      setLoadingJobs(true);
      try {
        const res = await fetch('http://localhost:4000/jobs');
        const data = await res.json();
        console.log(data)
        setJobs(data);
      } catch (err) {
        console.error('Failed to fetch jobs:', err);
      } finally {
        setLoadingJobs(false);
      }
    };
  
    fetchJobs();
  }, []);
  

  const renderCustomNodeElement = ({ nodeDatum, toggleNode }) => {
    const mappedPlatform = nameMap[nodeDatum.platform] || nodeDatum.platform;
    const platformData = platformLookup[mappedPlatform] || {};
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
  

  return (

     <Container maxWidth="md">
      <Box sx={{ my: 4 }}>
        <Typography variant="h4" component="h1" sx={{ mb: 2, textAlign: 'left' }}>
          Jobs
        </Typography>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12}>

          <TableContainer component={Paper} elevation={3} sx={{ borderRadius: '15px', marginTop: '20px' }}>
            <Table aria-label="jobs table">
              <TableHead>
                <TableRow>
                  <TableCell>Date</TableCell>
                  <TableCell>Name</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Runtime</TableCell>
                  <TableCell>Plans</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {jobs.map((job) => {
                  const date = new Date(Number(job.id) * 1000); // timestamp in seconds
                  const pad = (n) => String(n).padStart(2, '0');
                  const formattedDate = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;


                  return (
                    <TableRow
                      key={job.id}
                      sx={{ '&:nth-of-type(odd)': { backgroundColor: 'rgba(0, 0, 0, 0.04)' } }}
                    >
                      <TableCell>{formattedDate}</TableCell>
                      <TableCell>job-{job.id}</TableCell>
                      <TableCell>{job.status || 'Completed'}</TableCell>
                      <TableCell>{job.runtime || 'N/A'}</TableCell>
                      <TableCell>
                        <IconButton title="Wayang Plan" onClick={() => handleShowLogicalPlan(job)}>
                          <AccountTreeOutlined color="primary" />
                        </IconButton>
                        <IconButton title="Execution Plan" onClick={() => handleShowExecutionPlan(job)}>
                          <AccountTreeIcon color="primary" />
                        </IconButton>
                        <IconButton title="Compare Logical & Execution Plans" onClick={() => handleShowBothPlans(job)}>
                          <AccountTreeTwoTone color="primary" />
                        </IconButton>
                        <IconButton title="View on Map" onClick={() => handleOpenMapModal(job)}>
                          <MapIcon color="primary" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>


      </Grid>
        </Grid>
      </Box>

      <Modal
      open={openModal}
      onClose={handleCloseModal}
      aria-labelledby="tree-modal-title"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Box
        ref={modalContentRef}
        sx={{
          outline: 'none',
          position: 'relative',
          width: modalSize.width,
          height: modalSize.height,
          bgcolor: 'background.paper',
          borderRadius: '15px',
          p: 4,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        }}
      >

  <Typography id="tree-modal-title" variant="h6" component="h2" align="center">
    {modalTitle}
  </Typography>
  <IconButton
      aria-label="close"
      onClick={handleCloseModal}
      sx={{
        position: 'absolute',
        right: 8, 
        top: 8, 
        color: '#1ABC9C',
      }}
    >
      <CloseIcon />
    </IconButton>
  {/*<IconButton onClick={handleZoomIn} style={{ position: 'absolute', top: '40px', right: '8px' }}>
    <ZoomInIcon />
  </IconButton>
  <IconButton onClick={handleZoomOut} style={{ position: 'absolute', top: '70px', right: '8px' }}>
    <ZoomOutIcon />
    </IconButton>*/}
      {planType === 'both' ? (
        (() => {
          const logical = fetchedPlans[selectedJob?.id]?.logical;
          const execution = fetchedPlans[selectedJob?.id]?.execution;

          if (!logical || !execution) return <Typography>Loading plans...</Typography>;

          const rawPlatforms = new Set();
          collectPlatformsFromPlan(execution, rawPlatforms);

          const platformsInPlan = new Set();
          for (const p of rawPlatforms) {
            platformsInPlan.add(nameMap[p] || p);
          }

          return (
            <>
              <div style={{ display: 'flex', height: '100%' }}>
                <div style={{ flex: 1, overflow: 'hidden' }}>
                  <Typography variant="subtitle1" align="center">Wayang Plan</Typography>
                  <Tree
                    data={logical}
                    orientation="vertical"
                    translate={translate}
                    scale={scale}
                    scaleExtent={{ min: 0.1, max: 2 }}
                    pathFunc="straight"
                    separation={{ siblings: 1, nonSiblings: 2 }}
                    renderCustomNodeElement={renderCustomNodeElement}
                  />
                </div>
                <div style={{ flex: 1, overflow: 'hidden' }}>
                  <Typography variant="subtitle1" align="center">Execution Plan</Typography>
                  <Tree
                    data={execution}
                    orientation="vertical"
                    translate={translate}
                    scale={scale}
                    scaleExtent={{ min: 0.1, max: 2 }}
                    pathFunc="straight"
                    separation={{ siblings: 1, nonSiblings: 2 }}
                    renderCustomNodeElement={renderCustomNodeElement}
                  />
                </div>
              </div>
              <PlatformLegend usedPlatforms={platformsInPlan} style={{ flex: 1 }} />
            </>
          );
        })()
      ) : (
        (() => {
          if (!selectedTree) return null;

          const rawPlatforms = new Set();
          collectPlatformsFromPlan(selectedTree, rawPlatforms);

          const platformsInPlan = new Set();
          for (const p of rawPlatforms) {
            platformsInPlan.add(nameMap[p] || p);
          }

          return (
            <>
              <div style={{ width: '100%', height: '100%', overflow: 'hidden' }}>
                <Tree
                  data={selectedTree}
                  orientation="vertical"
                  translate={translate}
                  scale={scale}
                  scaleExtent={{ min: 0.1, max: 2 }}
                  onLayoutChange={handleOnLayoutChange}
                  pathFunc="straight"
                  separation={{ siblings: 1, nonSiblings: 2 }}
                  renderCustomNodeElement={renderCustomNodeElement}
                />
              </div>
              {planType === 'execution' && (
                <PlatformLegend usedPlatforms={platformsInPlan} style={{ flex: 1, marginTop: 16 }} />
              )}
            </>
          );
        })()
      )}

</Box>

    </Modal>

    {openMapModal && selectedJob && (
      <Modal
        open={openMapModal}
        onClose={handleCloseMapModal}
        aria-labelledby="map-modal-title"
        style={{
          height: '600px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Box
          ref={modalContentRef}
          sx={{
            outline: 'none',
            position: 'relative',
            width: modalSize.width,
            height: modalSize.height,
            bgcolor: 'background.paper',
            borderRadius: '15px',
            p: 4,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
        >
          <IconButton
            aria-label="close"
            onClick={handleCloseMapModal}
            sx={{
              position: 'absolute',
              right: 8, 
              top: 8, 
              color: '#1ABC9C',
            }}
          >
            <CloseIcon />
          </IconButton>
          <Typography id="map-modal-title" variant="h6" component="h2" align="center">
            Execution Plan on a Map
          </Typography>
          <ExecutionPlanMap job={selectedJob.execution} />
        </Box>
      </Modal>
    )}
    
    </Container>
  );
}

export default ShowJobs;
