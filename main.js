function runGlitchText(element, finalText, durationMs = 900) {
  if (!element) return Promise.resolve();

  return new Promise((resolve) => {
    const charset = "01<>/={}[]@$#&%+*-";
    const start = performance.now();
    const length = finalText.length;

    function frame(now) {
      const elapsed = now - start;
      const t = Math.min(elapsed / durationMs, 1); // 0 → 1
      const revealCount = Math.floor(length * t);

      let out = "";
      for (let i = 0; i < length; i++) {
        if (i < revealCount) {
          out += finalText[i];
        } else {
          out += charset[Math.floor(Math.random() * charset.length)];
        }
      }

      element.textContent = out;

      if (t < 1) {
        requestAnimationFrame(frame);
      } else {
        element.textContent = finalText;
        resolve();
      }
    }

    requestAnimationFrame(frame);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const nav = document.querySelector(".nav-bar");
  const navName = document.querySelector(".nav-name");
  const navCursor = document.querySelector(".nav-cursor");
  if (!nav) return;

  let isHidden = false;

  // Function to shrink the nav bar
  const shrinkNavBar = () => {
    if (isHidden) return;
    isHidden = true;
    document.body.classList.remove("no-scroll");
    
    if (navName) {
      // Step 1: Fade out the nav-name
      navName.classList.add("nav-name--fade-out");
      
      // Step 2: Wait for fade out to complete (300ms), then shrink nav bar
      setTimeout(() => {
        nav.classList.add("nav-bar--hidden");
        
        // Step 3: Wait for nav bar to reposition (500ms for height transition), then fade in
        setTimeout(() => {
          // Ensure the original text is visible when fading in
          navName.textContent = "you're in the right place";
          navName.classList.remove("nav-name--fade-out");
          
          // Step 4: Wait for fade in to complete (300ms), then wait a bit more to show the text, then start glitch animation
          setTimeout(async () => {
            // Wait additional time to show the original text before glitching
            setTimeout(async () => {
              await runGlitchText(navName, "Lili Lin");
              
              // Step 5: Wait 200ms, then fade in and slide up hero-content
              setTimeout(() => {
                const heroContent = document.querySelector(".hero-content");
                if (heroContent) {
                  heroContent.classList.add("hero-content--visible");
                  
                  // Enable hero-title-ideas hover effect after fade-in completes (600ms)
                  setTimeout(() => {
                    const heroIdeas = document.querySelector(".hero-title-ideas");
                    if (heroIdeas) {
                      heroIdeas.classList.remove("hero-title-ideas--disabled");
                    }
                  }, 600);
                }
              }, 200);
            }, 200);
          }, 300);
        }, 500);
      }, 300);
    } else {
      // If no navName, just shrink immediately
      nav.classList.add("nav-bar--hidden");
    }
  };

  // Track cursor position over nav bar
  if (navCursor) {
    nav.addEventListener("mousemove", (e) => {
      if (isHidden) return;
      navCursor.style.left = e.clientX + "px";
      navCursor.style.top = e.clientY + "px";
    });
  }

  // Seesaw animation on mouseenter
  if (navName) {
    navName.addEventListener("mouseenter", () => {
      if (!isHidden) {
        navName.classList.add("nav-name--seesaw");
      }
    });

    navName.addEventListener("mouseleave", () => {
      setTimeout(() => {
        navName.classList.remove("nav-name--seesaw");
      }, 500);
    });
  }

  // Click to shrink (can skip the 4 second wait)
  nav.addEventListener("click", shrinkNavBar);

  // Auto-shrink after 4 seconds
  setTimeout(shrinkNavBar, 800);

  // Setup tooltips to follow cursor
  const images = document.querySelectorAll(".bits-img");
  
  images.forEach((img) => {
    // Find the corresponding tooltip
    // For most images, tooltip is the next sibling
    // For camera, it's inside the polaroid div
    let tooltip = null;
    
    if (img.classList.contains("bits-img--camera")) {
      // Camera tooltip is inside the polaroid div
      const polaroid = img.closest(".bits-polaroid");
      if (polaroid) {
        tooltip = polaroid.querySelector(".bits-tooltip--camera");
      }
    } else {
      // For other images, tooltip is the next sibling
      tooltip = img.nextElementSibling;
      if (tooltip && !tooltip.classList.contains("bits-tooltip")) {
        tooltip = null;
      }
    }

    if (!tooltip) return;

    const updateTooltipPosition = (e) => {
      tooltip.style.left = e.clientX + "px";
      tooltip.style.top = e.clientY + "px";
    };

    img.addEventListener("mouseenter", () => {
      tooltip.classList.add("bits-tooltip--visible");
    });

    img.addEventListener("mousemove", updateTooltipPosition);

    img.addEventListener("mouseleave", () => {
      tooltip.classList.remove("bits-tooltip--visible");
    });
  });

  // Hero title hover effects
  // 1. hero-title-display - color change (handled by CSS)
  
  // 2. hero-title-location - show image at cursor
  const heroLocation = document.querySelector(".hero-title-location");
  if (heroLocation) {
    // Create image element
    const locationImg = document.createElement("img");
    locationImg.src = "assets/img-taipei.png";
    locationImg.className = "hero-location-img";
    locationImg.alt = "";
    document.body.appendChild(locationImg);

    heroLocation.addEventListener("mouseenter", () => {
      locationImg.classList.add("hero-location-img--visible");
    });

    heroLocation.addEventListener("mousemove", (e) => {
      locationImg.style.left = e.clientX + "px";
      locationImg.style.top = e.clientY + "px";
    });

    heroLocation.addEventListener("mouseleave", () => {
      locationImg.classList.remove("hero-location-img--visible");
    });
  }

  // 3. hero-title-ideas - change background color
  const heroIdeas = document.querySelector(".hero-title-ideas");
  if (heroIdeas) {
    // Initially disable the hover effect
    heroIdeas.classList.add("hero-title-ideas--disabled");
    
    heroIdeas.addEventListener("mouseenter", () => {
      if (!heroIdeas.classList.contains("hero-title-ideas--disabled")) {
        document.body.classList.add("hero-ideas-hover");
      }
    });

    heroIdeas.addEventListener("mouseleave", () => {
      document.body.classList.remove("hero-ideas-hover");
    });
  }

  // Skills canvas hover effects
  const skillsCanvas = document.querySelector(".skills-canvas");
  const skillsCanvasLabel = document.querySelector(".skills-canvas-label");
  const skillsListItems = document.querySelectorAll(".skills-list li");
  
  if (skillsCanvas && skillsListItems.length > 0) {
    // Function to generate random rotation between -4deg and 4deg
    const getRandomRotation = () => {
      return Math.random() * 8 - 4; // Random number between -4 and 4
    };

    // Map skill names to labels
    const skillLabels = {
      "research": "In-app browser user research",
      "ui": "Extension: Watchlist feature design",
      "web": "Web Design & Development",
      "illustration": "Rebrand"
    };

    skillsListItems.forEach((item) => {
      item.addEventListener("mouseenter", () => {
        const imageUrl = item.getAttribute("data-image");
        const skillName = item.getAttribute("data-skill");
        const itemText = item.textContent.trim().toLowerCase();
        
        // Determine skill name from data-skill or text content
        let skillKey = skillName;
        if (!skillKey) {
          if (itemText.includes("web")) skillKey = "web";
          else if (itemText.includes("research")) skillKey = "research";
          else if (itemText.includes("interface")) skillKey = "ui";
          else if (itemText.includes("illustration")) skillKey = "illustration";
        }
        
        if (imageUrl) {
          // Set background image
          skillsCanvas.style.backgroundImage = `url(${imageUrl})`;
          // Apply random rotation
          const rotation = getRandomRotation();
          skillsCanvas.style.setProperty("--rotation", `${rotation}deg`);
          // Set label text
          if (skillsCanvasLabel && skillKey && skillLabels[skillKey]) {
            skillsCanvasLabel.textContent = skillLabels[skillKey];
          } else if (skillsCanvasLabel && itemText) {
            // Fallback to item text if no label found
            skillsCanvasLabel.textContent = item.textContent.trim();
          }
          // Show canvas with zoom bounce
          skillsCanvas.classList.add("skills-canvas--visible");
        }
      });

      item.addEventListener("mouseleave", () => {
        // Hide canvas with zoom out
        skillsCanvas.classList.remove("skills-canvas--visible");
      });
    });
  }

  // Tag card toggle buttons with typewriter effect
  const tagCards = document.querySelectorAll(".tag-card");
  const boardCanvas = document.querySelector(".board-canvas");
  let currentTypewriterTimeout = null;
  let currentTypewriterId = 0;

  // Typewriter effect function (cancellable, handles HTML with line breaks)
  const typeWriter = (element, htmlContent, speed = 30, typewriterId) => {
    return new Promise((resolve) => {
      // Split by <br> tags (case insensitive, with optional closing)
      const parts = htmlContent.split(/(<br\s*\/?>)/gi);
      let currentPart = 0;
      let currentChar = 0;
      element.innerHTML = "";

      const type = () => {
        // Check if this typewriter was cancelled
        if (currentTypewriterId !== typewriterId) {
          resolve();
          return;
        }

        if (currentPart < parts.length) {
          const part = parts[currentPart];
          
          // Check if this part is a <br> tag
          if (/<br\s*\/?>/gi.test(part)) {
            element.innerHTML += "<br>";
            currentPart++;
            currentTypewriterTimeout = setTimeout(type, speed);
          } else if (currentChar < part.length) {
            // Add character by character
            element.innerHTML += part.charAt(currentChar);
            currentChar++;
            currentTypewriterTimeout = setTimeout(type, speed);
          } else {
            // Move to next part
            currentPart++;
            currentChar = 0;
            currentTypewriterTimeout = setTimeout(type, speed);
          }
        } else {
          resolve();
        }
      };

      type();
    });
  };

  tagCards.forEach((button) => {
    button.addEventListener("click", async () => {
      // Stop any ongoing typewriter effect immediately
      if (currentTypewriterTimeout) {
        clearTimeout(currentTypewriterTimeout);
        currentTypewriterTimeout = null;
      }
      // Increment ID to cancel previous typewriter
      currentTypewriterId++;

      // Remove selected state from all buttons
      tagCards.forEach((btn) => btn.classList.remove("tag-card--selected"));

      // Add selected state to clicked button
      button.classList.add("tag-card--selected");

      // Get text content from hidden div inside button
      const contentDiv = button.querySelector(".tag-card-content");
      const textToShow = contentDiv ? contentDiv.innerHTML.trim() : null;

      if (textToShow && boardCanvas) {
        // Clear canvas first
        boardCanvas.innerHTML = "";

        // Wait a brief moment before typing
        await new Promise((resolve) => setTimeout(resolve, 100));

        // Start typewriter effect with current ID
        const thisTypewriterId = currentTypewriterId;
        await typeWriter(boardCanvas, textToShow, 30, thisTypewriterId);
      }
    });
  });
});

