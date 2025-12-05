// Generate positions within a cone volume (Tree Shape)
// fillVolume: if true, points are distributed inside the cone, not just on the shell
export const generateTreePositions = (count: number, height: number, maxRadius: number, fillVolume: boolean = false) => {
  const positions = new Float32Array(count * 3);
  
  for (let i = 0; i < count; i++) {
    // Normalized height (0 at bottom, 1 at top)
    // Using power to cluster more particles at the bottom for volume
    const h = Math.pow(Math.random(), 0.8); 
    const y = h * height;
    
    // Radius at this height (linear taper)
    const maxRAtH = (1 - h) * maxRadius;
    
    // Determine actual radius placement
    let r = maxRAtH;
    
    if (fillVolume) {
        // Distribute within the circle area at this height
        // sqrt(random) ensures uniform distribution in a circle
        r = maxRAtH * Math.sqrt(Math.random());
    } else {
        // Shell only (with some noise for fluffiness)
        r = maxRAtH + (Math.random() - 0.5) * 0.5;
    }

    // Random angle
    const theta = Math.random() * Math.PI * 2;
    
    const x = r * Math.cos(theta);
    const z = r * Math.sin(theta);
    
    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;
  }
  return positions;
};

// Generate positions in a random sphere cloud (Scattered Shape)
export const generateScatterPositions = (count: number, radius: number) => {
  const positions = new Float32Array(count * 3);
  const minRadius = radius * 0.2; // Keep center clear to avoid "ghost tree" shape
  
  for (let i = 0; i < count; i++) {
    // Random point in sphere with hole in middle
    const r = minRadius + Math.pow(Math.random(), 0.5) * (radius - minRadius);
    
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    
    const x = r * Math.sin(phi) * Math.cos(theta);
    const y = r * Math.sin(phi) * Math.sin(theta); 
    const z = r * Math.cos(phi);
    
    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;
  }
  return positions;
};

// Generate spiral positions for Ribbons
export const generateSpiralPositions = (count: number, height: number, maxRadius: number, turns: number) => {
  const positions = new Float32Array(count * 3);
  const rotations = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const t = i / count; // 0 (bottom) to 1 (top)
    const y = t * height;
    
    // Taper radius
    const currentR = maxRadius * (1 - t * 0.9); 
    
    const angle = t * Math.PI * 2 * turns;
    
    const x = Math.cos(angle) * currentR;
    const z = Math.sin(angle) * currentR;
    
    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    // Rotation to align with ribbon path
    rotations[i * 3] = 0; 
    rotations[i * 3 + 1] = -angle; 
    rotations[i * 3 + 2] = 0.1; // Slight tilt
  }
  return { positions, rotations };
};