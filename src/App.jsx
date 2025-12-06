import React, { useEffect, useState } from 'react';
import ForceGraph from './ForceGraph';

// Mock Data if real data failed
const MOCK_DATA = {
    citation: {
        nodes: [
            { id: '001', title: "AAA", year: 2024 },
            { id: '002', title: "BBB", year: 2023 },
            { id: '003', title: "CCC", year: 2022 },
        ],
        links: [
            { source: '001', target: '002' },
            { source: '002', target: '003' },
        ]
    },
    collaboration: {
        nodes: [
            { id: 'A01', display_name: "Smith" },
            { id: 'A02', display_name: "Jones" },
        ],
        links: [
            { source: 'A01', target: 'A02', weight: 3 },
        ]
    }
};

const API_URL = "http://127.0.0.1:5000";

function App() {
    const [citationData, setCitationData] = useState(null);
    const [collaborationData, setCollaborationData] = useState(null);
    const [status, setStatus] = useState("Loading data from backend...");

    const fetchGraphData = async () => {
        try {
            //Call /load-data first to populate the filtered paper list
            setStatus("1/4. Triggering OpenAlex data fetch on backend...");
            const loadRes = await fetch(`${API_URL}/load-data`);
            if (!loadRes.ok) throw new Error('Backend failed to load data.');
            
            // Fetch Citation Network
            setStatus("2/4. Fetching Paper Citation Network...");
            const citationRes = await fetch(`${API_URL}/citation-network`);
            const citationJson = await citationRes.json();
            setCitationData(citationJson);

            // Fetch Collaboration Network
            setStatus("3/4. Fetching Author Collaboration Network...");
            const collabRes = await fetch(`${API_URL}/collaboration-network`);
            const collabJson = await collabRes.json();
            setCollaborationData(collabJson);

            setStatus("All graphs are ready");

        } catch (error) {
            // failed, Use Mock Data
            console.error("FETCH ERROR. Loading Mock data.", error);
            setStatus(" ERROR! Check Flask server. Using mock data.");
            setCitationData(MOCK_DATA.citation);
            setCollaborationData(MOCK_DATA.collaboration);
        }
    };

    useEffect(() => {
        fetchGraphData();
    }, []);

    return (
           
        <div style={{ padding: "20px" }}>
            <h1>Project 1, Task 1</h1>
            <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                
                {/*Paper Citation Network*/} 
                <div style={{ flex: 1, minWidth: '45%', border: '1px solid #004b51ff', padding: '10px' }}>
                    <h3>Paper Citation Network</h3>
                    {citationData 
                        ? <ForceGraph data={citationData} type="citation" />
                        : <p>Waiting for data...</p>
                    }
                </div>

                {/* Author Collaboration Network*/}
                <div style={{ flex: 1, minWidth: '45%', border: '1px solid #195f00ff', padding: '10px' }}>
                    <h3>Author Collaboration Network</h3>
                    {collaborationData
                        ? <ForceGraph data={collaborationData} type="collaboration" />
                        : <p>Waiting for data...</p>
                    }
                </div>
            </div>
        </div>
    );
}

export default App;