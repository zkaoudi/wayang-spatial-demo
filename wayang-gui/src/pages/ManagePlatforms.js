import React, { useState, useRef, useEffect } from 'react';
import { Button, Modal, Box, Typography, Grid, Container, ToggleButton, ToggleButtonGroup, IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import AddIcon from '@mui/icons-material/Add';
import MapIcon from '@mui/icons-material/Map';
import ImportIcon from '@mui/icons-material/FileDownload';
import ExportIcon from '@mui/icons-material/FileUpload';
import ListViewIcon from '@mui/icons-material/ViewList';
import PlatformsList from './platforms/PlatformsList';
import AddPlatformForm from './platforms/AddPlatform';
import PlatformsMap from './platforms/PlatformsMap';

// It's good practice to move this outside the component if it doesn't depend on props or state
const modalStyle = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 'auto',
  maxWidth: '300px',
  bgcolor: 'background.paper',
  borderRadius: '8px',
  boxShadow: 24,
  p: 4,
  outline: 'none',
};

function ManagePlatforms() {
  const [platforms, setPlatforms] = useState(() => {
    const savedPlatforms = localStorage.getItem('platforms');
    return savedPlatforms ? JSON.parse(savedPlatforms) : [];
  });
  const [openModal, setOpenModal] = useState(false);
  // This state will keep track of the index of the platform being edited
  const [editingIndex, setEditingIndex] = useState(null);
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'map'
  const fileInputRef = useRef(null);

  useEffect(() => {
    localStorage.setItem('platforms', JSON.stringify(platforms));
  }, [platforms]);

  const handleOpenModal = () => {
    setEditingIndex(null); // Ensure no platform is set for editing when adding
    setOpenModal(true);
  };

  const handleImport = () => {
    setEditingIndex(null); // Ensure no platform is set for editing when adding
    fileInputRef.current.click();
  };

  const handleExport = () => {
    setEditingIndex(null); // Ensure no platform is set for editing when adding
    const data = `data:,\n` + JSON.stringify(platforms);
    const filename = 'platforms.json';
    const aTag = document.createElement('a');

    aTag.href = data;
    aTag.download = filename;
    aTag.click();
  };


  const handleCloseModal = () => {
    setOpenModal(false);
  };


  const toggleView = (event, newView) => {
    if (newView !== null) {
      setViewMode(newView);
    }
  };


  const handleAddPlatform = (newPlatform) => {
    if (editingIndex !== null) {
      // If editingIndex is not null, we are editing an existing platform
      const updatedPlatforms = [...platforms];
      updatedPlatforms[editingIndex] = newPlatform;
      setPlatforms(updatedPlatforms);
    } else {
      // If editingIndex is null, we are adding a new platform
      setPlatforms([...platforms, newPlatform]);
    }
    handleCloseModal();
  };

  const handleDelete = (index) => {
    const updatedPlatforms = platforms.filter((_, i) => i !== index);
    setPlatforms(updatedPlatforms);
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];

    const reader = new FileReader();
    reader.onload = (e) => {
      const contents = e.target.result;
      const json = JSON.parse(contents);
      setPlatforms(json);
    };

    reader.readAsText(file);
  };

  const handleEdit = (index) => {
    setEditingIndex(index); // Set the index of the platform being edited
    setOpenModal(true); // Use the same modal for editing
  };

  return (
    <Container maxWidth="md">
      <Box sx={{ my: 4 }}>
        <Typography variant="h4" component="h1" sx={{ mb: 2, textAlign: 'left' }}>
          Manage Platforms
        </Typography>
        <ToggleButtonGroup
          color="primary"
          value={viewMode}
          exclusive
          onChange={toggleView}
          aria-label="View mode"
        >
          <ToggleButton value="list" aria-label="list view">
            <ListViewIcon />
          </ToggleButton>
          <ToggleButton value="map" aria-label="map view">
            <MapIcon />
          </ToggleButton>
        </ToggleButtonGroup>
        <Grid container spacing={1} alignItems="center">
          <Grid item xs={12}>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleOpenModal}
            >
              Add New Platform
            </Button>
            <Button
              variant="contained"
              startIcon={<ImportIcon />}
              onClick={handleImport}
            >
              Import Platforms
            </Button>
            <input
              type="file"
              ref={fileInputRef}
              style={{ display: 'none' }}
              onChange={handleFileChange}
            />
            <Button
              variant="contained"
              startIcon={<ExportIcon />}
              onClick={handleExport}
            >
              Export Platforms
            </Button>
          </Grid>
          <Grid item xs={12}>
            {viewMode === 'list' ? (
              <PlatformsList platforms={platforms} onEdit={handleEdit} onDelete={handleDelete} />
            ) : (
              <PlatformsMap platforms={platforms} />
            )}
          </Grid>
        </Grid>
      </Box>
      <Modal
        open={openModal}
        onClose={handleCloseModal}
        aria-labelledby="add-platform-modal"
        aria-describedby="modal-modal-description"
      >
        <Box sx={modalStyle}>
          <IconButton
            aria-label="close"
            onClick={handleCloseModal}
            sx={{
              position: 'absolute',
              right: 8, // Adjust based on your modal's padding for alignment
              top: 8, // Adjust based on your modal's padding for alignment
              color: 'orange', // Making the button orange
            }}
          >
            <CloseIcon />
          </IconButton>
          <Typography id="modal-modal-title" variant="h6" component="h2">
            {editingIndex !== null ? 'Edit Platform' : 'Add New Platform'}
          </Typography>
          {/* Pass the platform being edited to the form, or null if adding a new one */}
          <AddPlatformForm
            platform={editingIndex !== null ? platforms[editingIndex] : null}
            onAdd={handleAddPlatform}
          />
        </Box>
      </Modal>
    </Container>
  );
}

export default ManagePlatforms;
