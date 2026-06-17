// PlatformsList.js
import React from 'react';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

function PlatformsList({ platforms, onDelete, onEdit }) {
  return (
    <TableContainer component={Paper} elevation={3} sx={{ borderRadius: '15px', marginTop: '20px' }}>
      <Table aria-label="platforms table">
        <TableHead>
          <TableRow>
            <TableCell>Name</TableCell>
            <TableCell>Type</TableCell>
            <TableCell>Host</TableCell>
            <TableCell>Cloud Region</TableCell>
            <TableCell>Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {platforms.map((platform, index) => (
            <TableRow key={index} sx={{ '&:nth-of-type(odd)': { backgroundColor: 'rgba(0, 0, 0, 0.04)' } }}>
              <TableCell>{platform.name}</TableCell>
              <TableCell>{platform.type}</TableCell>
              <TableCell>{platform.host || 'N/A'}</TableCell>
              <TableCell>{platform.location}</TableCell>
              <TableCell>
                <IconButton onClick={() => onEdit(index)}>
                  <EditIcon color="primary" />
                </IconButton>
                <IconButton onClick={() => onDelete(index)}>
                  <DeleteIcon color="primary" />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

export default PlatformsList;
