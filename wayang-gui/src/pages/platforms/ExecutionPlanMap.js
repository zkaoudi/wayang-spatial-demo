import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline,useMap } from 'react-leaflet';
import L from 'leaflet'; // Import Leaflet
import 'leaflet/dist/leaflet.css';
import 'leaflet-polylinedecorator';

import platformInfo from './PlatformProperties.json';

<style>
  
</style>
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

const nameMap = {
  "PostgreSQL": "Postgres",
  "Java Streams": "Java",
};


const ExecutionPlanMap = ({ job }) => {
  const icons = platformInfo.platforms.reduce((acc, platform) => {
    const iconUrl = require(`./icons/${platform.icon}`);
    acc[platform.name] = createCustomIcon(iconUrl);
    return acc;
  }, {});

  // Function to extract platform locations and child connections from the job data
  const extractPlatformLocations = (node) => {
    const locations = {};
    const connections = [];

    const extract = (node) => {
      if (node.platform && node.location) {
        locations[node.platform] = { position: node.location, platform: node.platform };
      }
      if (node.children) {
        node.children.forEach((child) => {
          connections.push([node.location, child.location]); // Add connection between parent and child
          extract(child);
        });
      }
    };

    extract(node);
    return { locations, connections };
  };

  // Extract platform locations and child connections from the job data
  const { locations, connections } = extractPlatformLocations(job);

  const processOperations = (locations) => {
    const processed = {};
  
    Object.entries(locations).forEach(([platform, data]) => {
      // Create a set to hold unique operations for current platform
      const uniqueOperations = new Set();
  
      data.operations.forEach(op => {
        // Add each operation to the set, which automatically removes duplicates
        uniqueOperations.add(op);
      });
  
      // Convert the set back to an array and store it in the processed object
      processed[platform] = {
        ...data,
        operations: Array.from(uniqueOperations),
      };
    });
  
    return processed;
  };

  
  // Generate markers for each platform location
  const renderedMarkers = Object.values(locations).map((markerData) => (
    <Marker key={markerData.platform} position={markerData.position} icon={icons[markerData.platform] || L.Icon.Default}>
      <Popup>{markerData.platform}</Popup>
    </Marker>
  ));

  const DynamicArrowPolyline = ({ positions, color }) => {
    const map = useMap();
  
    React.useEffect(() => {
      if (positions.length < 2) {
        return;
      }
  
      const polyline = L.polyline(positions, { color }).addTo(map);
  
      // Convert latLng to the map's pixel coordinates
      const startPixel = map.project(L.latLng(positions[positions.length - 2]), map.getZoom());
      const endPixel = map.project(L.latLng(positions[positions.length - 1]), map.getZoom());
  
      // Calculate pixel distance between the last two points
      const pixelDistance = startPixel.distanceTo(endPixel);
  
      // Desired offset from the end in pixels (e.g., 30 pixels before the end)
      const pixelOffset = 20;
  
      // Convert the pixel offset to a percentage of the line length
      const offsetPercentage = (pixelOffset / pixelDistance) * 100;
  
      const arrowHead = L.polylineDecorator(polyline, {
        patterns: [
          {
            offset: `${100 - offsetPercentage}%`,
            repeat: 0,
            symbol: L.Symbol.arrowHead({
              pixelSize: 15,
              pathOptions: {
                color: 'orange',
                fillOpacity: 1,
                weight: 2
              }
            })
          }
        ]
      }).addTo(map);
  
      return () => {
        arrowHead.remove();
        polyline.remove();
      };
    }, [map, positions, color]);
  
    return null;
  };
  
  function createPlatformOperationsMap(node) {
    let platformOperationsMap = new Map();
  
    function traverse(node, lineage = [], currentPlatform = '') {
      // Update the lineage and current platform at each node, if it has a platform specified
      const updatedLineage = node.platform ? [node.name] : [...lineage, node.name];
      const updatedPlatform = node.platform || currentPlatform;
  
      // When reaching a node with a platform, store or update its operations
      if (node.platform) {
        if (!platformOperationsMap.has(node.platform)) {
          platformOperationsMap.set(node.platform, []);
        }
        // Here, the lineage is reversed to show the path from child to parent
        platformOperationsMap.get(node.platform).push(updatedLineage.reverse().join(' -> '));
      }
  
      // Recursively process children, passing down the updated lineage and platform
      node.children?.forEach(child => traverse(child, updatedLineage, updatedPlatform));
    }
  
    traverse(node);
  
    // Simplify the map into an object for easier access and ensure unique paths per platform
    const operationsObject = {};
    platformOperationsMap.forEach((operations, platform) => {
      // Deduplicate and handle multiple operations
      operationsObject[platform] = [...new Set(operations)].reverse().join(' -> ');
    });
  
    return operationsObject;
  }
  
  // Example of using the function with your WordcountExecutionPlan
  const platformOperationsMap = createPlatformOperationsMap(job);
  
  

return (
  <MapContainer center={[0, 0]} zoom={1} style={{ height: '400px', width: '100%' }}>
  <TileLayer
    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
    attribution='&copy; OpenStreetMap contributors'
  />
  {Object.entries(locations).map(([platform, data]) => {
  const normalizedPlatform = nameMap[platform] || platform;
  const icon = icons[normalizedPlatform] || new L.Icon.Default();

  return (
    <Marker key={platform} position={data.position} icon={icon}>
      <Popup>
        <b>Platform:</b> {normalizedPlatform}<br/>
        <b>Operations:</b> {platformOperationsMap[platform] || 'No operations'}
      </Popup>
    </Marker>
  );
})}

{connections.map((connection, index) => {
  const reversedConnection = [...connection].reverse();

  // Validate that both points are present and valid
  const isValidConnection = reversedConnection.every(
    point => Array.isArray(point) && point.length === 2 && point.every(Number.isFinite)
  );

  if (!isValidConnection) return null;

  return (
    <DynamicArrowPolyline
      key={index}
      positions={reversedConnection}
      color="orange"
    />
  );
})}


</MapContainer>

);
};


export default ExecutionPlanMap;
