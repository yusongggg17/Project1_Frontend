import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';

// Define Mock Data for quick testing if the backend is unavailable or fails.
const MOCK_DATA = {
    nodes: [
        { id: 101, title: "Scalability Solved: Cloud Processing", year: 2024 },
        { id: 102, title: "D3 Force Simulation Setup Guide", year: 2023 },
        { id: 103, title: "React and D3 Integration Best Practices", year: 2022 },
        { id: 104, title: "Why Flask Needs CORS", year: 2023 },
        { id: 105, title: "Mock Paper 5: Isolated Node", year: 2024 }
    ],
    links: [
        { source: 101, target: 102 },
        { source: 102, target: 103 },
        { source: 104, target: 101 }
    ]
};


const ForceGraph = () => {
    const svgRef = useRef(null);
    // data holds the final structure: { nodes: [...], links: [...] }
    const [data, setData] = useState(null); 
    const width = 800;
    const height = 600;

    // --- 1. DATA FETCHING (Live API Call with Fallback) ---
    useEffect(() => {
        // Fetch data from the Flask backend
        fetch("http://127.0.0.1:5000/citation-network")
            .then(res => {
                if (!res.ok) {
                    // Check for HTTP errors (like 404 or 500)
                    throw new Error('Backend failed to return data, status: ' + res.status);
                }
                return res.json();
            })
            .then(fetchedData => {
                // SUCCESS: Use the real data
                console.log(`Successfully loaded data: ${fetchedData.nodes.length} nodes.`);
                setData(fetchedData);
            })
            .catch(err => {
                // FAILURE: Fallback to mock data for testing
                console.error("CRITICAL FETCH ERROR: Backend failed or is not running. Loading MOCK data.", err);
                setData(MOCK_DATA); 
            });
    }, []); // Runs only once on mount

    // --- 2. D3 SIMULATION AND DRAWING ---
    useEffect(() => {
        if (!data) return; // Wait until data is loaded
        
        const svg = d3.select(svgRef.current);
        svg.selectAll("*").remove(); // Clear previous drawing

        // 1. Initialize the force simulation
        const simulation = d3.forceSimulation(data.nodes)
            .force("link", d3.forceLink(data.links).id(d => d.id).distance(50)) 
            .force("charge", d3.forceManyBody().strength(-50)) 
            .force("center", d3.forceCenter(width / 2, height / 2)) 
            .force("collide", d3.forceCollide().radius(8)); 
        
        // 2. Draw Links (Lines)
        const link = svg.append("g").attr("stroke", "#999").attr("stroke-opacity", 0.6)
            .selectAll("line").data(data.links).join("line").attr("stroke-width", 1);

        // 3. Draw Nodes (Circles)
        const node = svg.append("g").attr("stroke", "#fff").attr("stroke-width", 1.5)
            .selectAll("circle").data(data.nodes).join("circle").attr("r", 5)
            // Conditional fill color to distinguish mock data easily
            .attr("fill", data === MOCK_DATA ? "#dc3545" : "#69b3a2") 
            .call(drag(simulation)); // Attach drag handler
        
        // 4. Add Tooltips (using the native SVG <title> element)
        // This relies on the backend providing 'title' and 'year' keys.
        node.append("title").text(d => `${d.title} (${d.year})`);

        // 5. Animation Loop (updates element positions)
        simulation.on("tick", () => {
            link
                .attr("x1", d => d.source.x)
                .attr("y1", d => d.source.y)
                .attr("x2", d => d.target.x)
                .attr("y2", d => d.target.y);

            node
                .attr("cx", d => d.x)
                .attr("cy", d => d.y);
        });

    }, [data, width, height]); // Redraws when data is loaded

    // --- 3. DRAG INTERACTION FUNCTION ---
    const drag = (simulation) => {
        function dragstarted(event, d) {
            if (!event.active) simulation.alphaTarget(0.3).restart();
            d.fx = d.x; d.fy = d.y;
        }
        function dragged(event, d) {
            d.fx = event.x; d.fy = event.y;
        }
        function dragended(event, d) {
            if (!event.active) simulation.alphaTarget(0);
            d.fx = null; d.fy = null;
        }
        return d3.drag().on("start", dragstarted).on("drag", dragged).on("end", dragended);
    };

    // --- 4. JSX RENDER ---
    if (!data) return <div>Loading Network Graph...</div>;

    return (
        <div>
            <h3>Citation Network ({data === MOCK_DATA ? "Mock Data - Backend Offline" : "Live Data"})</h3>
            <svg 
                ref={svgRef} 
                width={width} 
                height={height} 
                style={{ border: "1px solid #ccc", background: "#f9f9f9" }}
            />
            <p style={{fontSize: "0.8rem"}}>
                Nodes: {data.nodes.length} | Links: {data.links.length}
            </p>
        </div>
    );
};

export default ForceGraph;