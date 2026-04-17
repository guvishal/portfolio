// Theme Toggle Logic
const html = document.documentElement;
const themeToggleBtn = document.getElementById('theme-toggle');
const lightIcon = document.querySelector('.light-icon');
const darkIcon = document.querySelector('.dark-icon');

// Set initial icon state based on the class on HTML element
if (html.classList.contains('dark')) {
    lightIcon.style.display = 'block';
    darkIcon.style.display = 'none';
} else {
    lightIcon.style.display = 'none';
    darkIcon.style.display = 'block';
}

themeToggleBtn.addEventListener('click', () => {
    if (html.classList.contains('dark')) {
        html.classList.remove('dark');
        html.classList.add('light');
        lightIcon.style.display = 'none';
        darkIcon.style.display = 'block';
        window.dispatchEvent(new Event('themeChanged'));
    } else {
        html.classList.remove('light');
        html.classList.add('dark');
        lightIcon.style.display = 'block';
        darkIcon.style.display = 'none';
        window.dispatchEvent(new Event('themeChanged'));
    }

    // Refresh ScrollTrigger after DOM/Tailwind custom property reflow resolves
    setTimeout(() => {
        ScrollTrigger.refresh();
    }, 150);
});


// GSAP Animations with ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

// Hero Entrance
gsap.from(".hero-inner > div", {
    y: 30,
    opacity: 0,
    duration: 1,
    stagger: 0.2,
    ease: "power3.out"
});

// Section Entrances
gsap.utils.toArray('.gsap-panel').forEach(panel => {
    gsap.from(panel.querySelectorAll('.panel-head > *, .panel-body > *'), {
        scrollTrigger: {
            trigger: panel,
            start: "top 85%",
            toggleActions: "play none none reverse"
        },
        y: 40,
        opacity: 0,
        duration: 0.8,
        stagger: 0.15,
        ease: "power3.out"
    });
});


// Three.js Interactive Holographic Network Background
(function() {
    const canvas = document.getElementById('hero-canvas');
    const section = document.getElementById('hero-section');
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(section.offsetWidth, section.offsetHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, section.offsetWidth / section.offsetHeight, 0.1, 1000);
    camera.position.z = 120;

    const geometry = new THREE.BufferGeometry();
    const count = 130; 
    const positions = new Float32Array(count * 3);
    const originalPositions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    let primaryColorHex = html.classList.contains('dark') ? 0x00f0ff : 0x006970;
    let secondaryColorHex = html.classList.contains('dark') ? 0xb600f8 : 0x9c27b0;
    let lineOpacity = html.classList.contains('dark') ? 0.15 : 0.08;
    
    let primaryColor = new THREE.Color(primaryColorHex);
    let secondaryColor = new THREE.Color(secondaryColorHex);

    function initColors() {
        for (let i = 0; i < count; i++) {
            const ix = i * 3;
            // Only randomize positions once
            if (positions[ix] === 0 && positions[ix+1] === 0) {
                const valX = (Math.random() - 0.5) * 320;
                const valY = (Math.random() - 0.5) * 320;
                const valZ = (Math.random() - 0.5) * 160;
                
                positions[ix] = valX;
                positions[ix+1] = valY;
                positions[ix+2] = valZ;
                
                originalPositions[ix] = valX;
                originalPositions[ix+1] = valY;
                originalPositions[ix+2] = valZ;
            }

            const mixedColor = Math.random() > 0.6 ? secondaryColor : primaryColor;
            colors[ix] = mixedColor.r;
            colors[ix+1] = mixedColor.g;
            colors[ix+2] = mixedColor.b;
        }
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    }
    
    initColors();

    const material = new THREE.PointsMaterial({
        size: 3.5,
        vertexColors: true,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    const lineMaterial = new THREE.LineBasicMaterial({ 
        color: primaryColorHex, 
        transparent: true, 
        opacity: lineOpacity,
        blending: THREE.AdditiveBlending
    });
    
    const lineGeometry = new THREE.BufferGeometry();
    const maxLines = count * 6; 
    const linePositions = new Float32Array(maxLines * 6); 
    lineGeometry.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    const lines = new THREE.LineSegments(lineGeometry, lineMaterial);
    scene.add(lines);

    // Watch for theme changes
    window.addEventListener('themeChanged', () => {
        primaryColorHex = html.classList.contains('dark') ? 0x00f0ff : 0x006970;
        secondaryColorHex = html.classList.contains('dark') ? 0xb600f8 : 0x9c27b0;
        lineOpacity = html.classList.contains('dark') ? 0.15 : 0.08;
        
        primaryColor = new THREE.Color(primaryColorHex);
        secondaryColor = new THREE.Color(secondaryColorHex);
        
        initColors(); // Reassign new colors
        lineMaterial.color.setHex(primaryColorHex);
        lineMaterial.opacity = lineOpacity;
        
        material.blending = html.classList.contains('dark') ? THREE.AdditiveBlending : THREE.NormalBlending;
        lineMaterial.blending = html.classList.contains('dark') ? THREE.AdditiveBlending : THREE.NormalBlending;
        material.needsUpdate = true;
        lineMaterial.needsUpdate = true;
    });

    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    window.addEventListener('mousemove', (e) => {
        mouseX = (e.clientX - window.innerWidth / 2) / 100;
        mouseY = (e.clientY - window.innerHeight / 2) / 100;
    });

    window.addEventListener('resize', () => {
        renderer.setSize(section.offsetWidth, section.offsetHeight);
        camera.aspect = section.offsetWidth / section.offsetHeight;
        camera.updateProjectionMatrix();
    });

    function animate() {
        requestAnimationFrame(animate);

        targetX += (mouseX - targetX) * 0.04;
        targetY += (mouseY - targetY) * 0.04;

        points.rotation.y += 0.0012;
        points.rotation.x += 0.0006;
        lines.rotation.y = points.rotation.y;
        lines.rotation.x = points.rotation.x;
        
        points.position.x = targetX * 12;
        points.position.y = -targetY * 12;
        lines.position.x = points.position.x;
        lines.position.y = points.position.y;

        const pos = geometry.attributes.position.array;
        const lp = lineGeometry.attributes.position.array;
        let lIdx = 0;

        const time = Date.now() * 0.0007;

        for (let i = 0; i < count; i++) {
            const ix = i * 3;
            // Add subtle floating animation
            pos[ix] = originalPositions[ix] + Math.sin(time + originalPositions[ix]) * 5;
            pos[ix+1] = originalPositions[ix+1] + Math.cos(time + originalPositions[ix+1]) * 5;

            // Connect to a few nearby or sequential nodes
            if (i < count - 4 && lIdx < maxLines * 6) {
                for(let j = 1; j <= 3; j++) {
                    lp[lIdx++] = pos[ix];
                    lp[lIdx++] = pos[ix+1];
                    lp[lIdx++] = pos[ix+2];
                    lp[lIdx++] = pos[ix + (j * 3)];
                    lp[lIdx++] = pos[ix + (j * 3) + 1];
                    lp[lIdx++] = pos[ix + (j * 3) + 2];
                }
            }
        }

        geometry.attributes.position.needsUpdate = true;
        lineGeometry.attributes.position.needsUpdate = true;
        
        renderer.render(scene, camera);
    }

    animate();
})();
