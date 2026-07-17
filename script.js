// script.js

// Initialize GSAP ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

document.addEventListener('DOMContentLoaded', () => {

    // 1. Navigation Show/Hide on Scroll (Fades in exactly like Apple)
    const nav = document.getElementById('global-nav');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 100) {
            nav.classList.add('visible');
        } else {
            nav.classList.remove('visible');
        }
    });

    // 2. Canvas & Image Sequence Setup
    const canvas = document.getElementById('hero-lightpass');
    const context = canvas.getContext('2d');
    
    // High-resolution for Apple-quality crispness
    canvas.width = 1920;
    canvas.height = 1080;

    const frameCount = 240;
    const seq = { frame: 0 };
    
    const currentFrame = index => {
        const paddedIndex = (index + 1).toString().padStart(3, '0');
        return `3dmustangjpg/ezgif-frame-${paddedIndex}.jpg`;
    };

    const images = [];
    
    // Preload all images synchronously into the array
    for (let i = 0; i < frameCount; i++) {
        const img = new Image();
        img.src = currentFrame(i);
        images.push(img);
    }
    
    // Render the first frame once loaded
    images[0].onload = () => {
        context.drawImage(images[0], 0, 0, canvas.width, canvas.height);
    };

    function render() {
        const currentImage = images[Math.floor(seq.frame)];
        if (currentImage && currentImage.complete) {
            context.clearRect(0, 0, canvas.width, canvas.height);
            context.drawImage(currentImage, 0, 0, canvas.width, canvas.height);
        }
    }

    // 3. Bind GSAP ScrollTrigger to scrub the 240-frame sequence (Buttery smooth)
    gsap.to(seq, {
        frame: frameCount - 1,
        snap: "frame",
        ease: "none",
        scrollTrigger: {
            trigger: "#main-content",
            start: "top top",
            end: "bottom bottom",
            scrub: 1.5, // Increased scrub lag for an even more cinematic, buttery 120FPS feel
            // pin: "#canvas-container", // Removed because #canvas-container is already position: fixed
        },
        onUpdate: render
    });

    // 4. Apple-style Text Fades scrubbed to Scroll Position
    // Instead of simple fade-in triggers, we scrub the opacity and Y transform directly to the scrollbar!
    const sections = gsap.utils.toArray('.scroll-section');
    
    sections.forEach((section, i) => {
        const content = section.querySelector('.content-block');
        
        // Initial state
        gsap.set(content, { y: 120, opacity: 0, filter: "blur(12px)" });

        // Timeline for each section's text
        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: section,
                start: "top 75%", // Starts fading in when section is 75% down the viewport
                end: "bottom 25%", // Finishes fading out when section leaves top
                scrub: 1.5 // Smoother, heavier cinematic lag
            }
        });

        tl.to(content, { y: 0, opacity: 1, filter: "blur(0px)", duration: 1, ease: "power2.out" }) // Fade In with de-blur
          .to(content, { y: -150, opacity: 0, filter: "blur(12px)", duration: 1, ease: "power2.in" }, "+=1"); // Hold, then Fade Out with blur
    });
});
