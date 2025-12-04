import React, { useEffect, useState } from 'react';
import ForceGraph from './ForceGraph'; 

function App() {
  const [paperCount, setPaperCount] = useState(null);
  
  // This is a test route to show the basic API connection is working
  useEffect(() => {
    fetch("http://127.0.0.1:5000/paper-count")
      .then(res => res.json())
      .then(data => {
        setPaperCount(data.message);
      })
      .catch(error => console.error("Could not fetch paper count:", error));
  }, []);

  return (
    <div style={{ padding: "20px" }}>
      <h1>Project 1: SciSciNet Visualization</h1>
      {paperCount && <p style={{fontWeight: 'bold'}}>Backend Status: {paperCount}</p>}
      
      {/* This component renders the full D3 visualization 
        It fetches its data from the /citation-network endpoint
      */}
      <ForceGraph />
      
      {/* You can add another ForceGraph component here for the Author Network later */}
    </div>
  );
}

export default App;