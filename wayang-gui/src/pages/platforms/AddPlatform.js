import React, { useState, useEffect } from 'react';
import { TextField, Button, FormControl, InputLabel, Select, MenuItem, Box } from '@mui/material';
import datacenterLocations from './locations.json';

const initialState = {
  name: '',
  type: 'JDBC', // Default type
  location: '',
  jdbcType: 'Postgres', // Default JDBC type
  username: '',
  password: '',
  masterURL: '',
  config: '',
  host: '', // Ensuring host is included in the state
};

function AddPlatformForm({ onAdd, platform = null }) {
  

  const [platformDetails, setPlatformDetails] = useState(initialState);

  useEffect(() => {
    if (platform) {
      // Pre-populate the form with the platform's data if editing
      setPlatformDetails({
        name: platform.name || '',
        type: platform.type || 'JDBC',
        location: platform.location || '',
        jdbcType: platform.jdbcType || 'Postgres',
        username: platform.username || '',
        password: platform.password || '',
        masterURL: platform.masterURL || '',
        config: platform.config || '',
        host: platform.host || '',
      });
    } else {
      // Reset form to initialState if adding a new platform
      setPlatformDetails(initialState);
    }
  }, [platform]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setPlatformDetails(prevDetails => ({ ...prevDetails, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onAdd(platformDetails);
    setPlatformDetails(initialState); // Reset form after submission
  };

  return (
    <Box
      component="form"
      sx={{ '& .MuiTextField-root': { m: 1, width: '25ch' } }}
      noValidate
      autoComplete="off"
      onSubmit={handleSubmit}
    >
      <TextField
        name="name"
        label="Platform Name"
        variant="outlined"
        placeholder="Enter platform name"
        value={platformDetails.name}
        onChange={handleChange}
        required
      />
      <FormControl fullWidth sx={{ m: 1 }}>
        <InputLabel>Type</InputLabel>
        <Select
          name="type"
          value={platformDetails.type}
          label="Type"
          onChange={handleChange}
          required
        >
          <MenuItem value="JDBC">JDBC</MenuItem>
          <MenuItem value="Spark">Spark</MenuItem>
          <MenuItem value="Flink">Flink</MenuItem>
          <MenuItem value="Tensorflow">Tensorflow</MenuItem>
          <MenuItem value="Java">Java</MenuItem>
        </Select>
      </FormControl>
      <FormControl fullWidth sx={{ m: 1 }}>
      <InputLabel id="datacenter-location-label">Cloud Region</InputLabel>
      
      <Select
        name="location"
        value={platformDetails.location}
        label="Cloud Region"
        onChange={handleChange}
        required
      >
        {datacenterLocations.datacenters.map((dc, index) => (
          <MenuItem key={index} value={dc.name}>{`${dc.name} (${dc.location})`}</MenuItem>
        ))}
      </Select>
    </FormControl>
      {platformDetails.type === 'JDBC' && (
        <>
          <FormControl fullWidth sx={{ m: 1 }}>
            <InputLabel>JDBC Type</InputLabel>
            <Select
              name="jdbcType"
              value={platformDetails.jdbcType}
              label="JDBC Type"
              onChange={handleChange}
              required
            >
              <MenuItem value="Postgres">Postgres</MenuItem>
              <MenuItem value="MySQL">MySQL</MenuItem>
            </Select>
          </FormControl>
          <TextField
            name="host"
            label="Host"
            variant="outlined"
            placeholder="jdbc://host:port"
            value={platformDetails.host}
            onChange={handleChange}
            required
          />
          <TextField
            name="username"
            label="Username"
            variant="outlined"
            placeholder="Enter username"
            value={platformDetails.username}
            onChange={handleChange}
        />
        <TextField
            name="password"
            type="password"
            label="Password"
            variant="outlined"
            placeholder="Enter password"
            value={platformDetails.password}
            onChange={handleChange}
        />
        </>
      )}
      
      {['Spark', 'Flink', 'Tensorflow', 'Java'].includes(platformDetails.type) && (
        <TextField
          name="host"
          label="Master URL"
          variant="outlined"
          placeholder="spark://host:port"
          value={platformDetails.host}
          onChange={handleChange}
          required
        />
      )}
      <TextField
        name="config"
        label="Optional Config"
        variant="outlined"
        placeholder="Enter config (if any)"
        multiline
        rows={2}
        value={platformDetails.config}
        onChange={handleChange}
      />
      <Button type="submit" variant="contained" color="primary" sx={{ mt: 3 }}>
        {platform ? 'Save Changes' : 'Add Platform'}
      </Button>
    </Box>
  );
}

export default AddPlatformForm;
