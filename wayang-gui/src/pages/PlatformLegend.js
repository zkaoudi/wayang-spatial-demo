import React from 'react';
import platformProperties from './platforms/PlatformProperties.json';

const PlatformLegend = ({ usedPlatforms }) => (
  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between' }}>
    {platformProperties.platforms
      .filter(platform => usedPlatforms.has(platform.name))
      .map((platform) => (
        <div key={platform.name} style={{ flexBasis: '30%', marginBottom: '10px', display: 'flex', alignItems: 'center' }}>
          <div style={{
            width: '20px',
            height: '20px',
            backgroundColor: platform.color,
            marginRight: '10px',
            borderRadius: '50%'  // Rounded edges
          }} />
          <span>{platform.name}</span>
        </div>
    ))}
  </div>
);

export default PlatformLegend;
