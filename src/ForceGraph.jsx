import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3'; 

const ForceGraph = ({ data, type }) => {
    const svgRef = useRef(null);
    const width = 550; 
    const height = 400;

    // --- D3 SIMULATION AND DRAWING ---
    useEffect(() => {
        if (!data || !svgRef.current) return; // Wait until data is loaded
        
        const svg = d3.select(svgRef.current);
        svg.selectAll("*").remove(); // Clear previous drawing

        const { nodes, links } = data;

        // 1. Initialize the force simulation
        const simulation = d3.forceSimulation(nodes)
            .force("link", d3.forceLink(links).id(d => d.id).distance(30)) 
            .force("charge", d3.forceManyBody().strength(-100)) 
            .force("center", d3.forceCenter(width / 2, height / 2)) 
            .force("collide", d3.forceCollide().radius(1)); 
        
        // 2. Draw Links (Lines)
        const link = svg.append("g")
            .attr("stroke", "#999")
            .attr("stroke-opacity", 0.6)
            .selectAll("line")
            .data(links)
            .join("line")
            // Collaboration network can use weight for line thickness
            .attr("stroke-width", d => type === 'collaboration' && d.weight ? Math.sqrt(d.weight) : 1);

        // 3. Draw Nodes (Circles)
        const node = svg.append("g")
            .attr("stroke", "#fff")
            .attr("stroke-width", 1.5)
            .selectAll("circle")
            .data(nodes)
            .join("circle")
            .attr("r", 5)
            // Color based on graph type
            .attr("fill", type === 'citation' ? '#007bff' : '#28a745') 
            .call(drag(simulation)); // Attach drag handler
        
        // 4. Add Tooltips
        node.append("title")
            .text(d => {
                // Display different info based on graph type
                if (type === 'citation' && d.title) return `${d.title} (${d.year})`;
                if (type === 'collaboration' && d.display_name) return `${d.display_name}`;
                return d.id;
            });

        // 5. Animation Loop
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

    }, [data, type, width, height]); // Redraws when data or type is updated

    // --- DRAG INTERACTION FUNCTION (Kept simplified) ---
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

    // --- JSX RENDER ---
    return (
        <svg 
            ref={svgRef} 
            width={width} 
            height={height} 
            style={{ border: "1px solid #ccc", background: "#f9f9f9" }}
        />
    );
};

export default ForceGraph;