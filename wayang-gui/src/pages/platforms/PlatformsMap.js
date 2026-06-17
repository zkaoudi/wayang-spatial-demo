import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import datacenterLocations from './locations.json'; // Adjust the path as needed
import platformInfo from './PlatformProperties.json';


// Fix an issue where the marker icons do not load correctly with webpack
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

function createCustomIcon(iconUrl) {
  return L.divIcon({
    className: 'custom-icon-background', // Custom class for CSS styling
    html: `<div style="background-color: white; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; border-radius: 50%;border: 3px solid orange">
             <img src="${iconUrl}" style="width: 30px; height: 30px;">
           </div>`,
    iconSize: [35, 35],
    iconAnchor: [17, 17], // Adjust as needed
  });
}

function PlatformsMap({ platforms }) {
  
    const icons = platformInfo.platforms.reduce((acc, platform) => {
    const iconUrl = require(`./icons/${platform.icon}`);
    
    acc[platform.name] = createCustomIcon(iconUrl);
    return acc;
  }, {});

  const nameMap = {
    "PostgreSQL": "Postgres",
    "Java Streams": "Java",
    "Tensorflow": "TensorFlow",
  };
  
  const markers = platforms.map(platform => {
    const datacenter = datacenterLocations.datacenters.find(dc => dc.name === platform.location);
    const rawType = platform.type === 'JDBC' ? platform.jdbcType : platform.type;
    const normalizedType = nameMap[rawType] || rawType;
    const icon = icons[normalizedType] || new L.Icon.Default();
    const platformName = platform.name;
    const platformHost = platform.host;
    return datacenter ? { ...platform, ...datacenter, icon, platformName, platformHost } : null;
  }).filter(Boolean);
  

  return (
    <MapContainer center={[0, 0]} zoom={2} scrollWheelZoom={true} style={{ height: '600px', width: '100%' }}>
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      {markers.map((marker, index) => (
        <Marker 
        key={index} 
        position={[marker.latitude, marker.longitude]}
        icon={marker.icon}>
          <Popup>
            Cloud Region:{marker.name} ({marker.location})<br/>
            Name: {marker.platformName} <br/>
            Type: {marker.type} <br/>
            Host: {marker.platformHost}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}

export default PlatformsMap;
