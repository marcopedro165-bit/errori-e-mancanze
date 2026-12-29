const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".site-nav");

if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isOpen));
    navigation.classList.toggle("is-open", !isOpen);
    menuButton.textContent = isOpen ? "Menu" : "Chiudi";
  });

  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menuButton.setAttribute("aria-expanded", "false");
      navigation.classList.remove("is-open");
      menuButton.textContent = "Menu";
    });
  });
}

// Animazione e controllo manuale del sistema planetario
const planetSystem = document.querySelector("#planet-system");
if (planetSystem) {
  const space = planetSystem.querySelector(".planet-space");
  const planets = [
    { element: planetSystem.querySelector(".planet-one"), radius: 155, angle: -1.05, speed: 0.00019 },
    { element: planetSystem.querySelector(".planet-two"), radius: 265, angle: 1.15, speed: 0.00013 },
    { element: planetSystem.querySelector(".planet-three"), radius: 375, angle: 2.85, speed: 0.000095 }
  ];
  let rotation = 0;
  let tilt = 0.48;
  let dragging = false;
  let moved = false;
  let lastX = 0;
  let lastY = 0;
  let previousTime = 0;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  space.addEventListener("pointerdown", (event) => {
    dragging = true;
    moved = false;
    lastX = event.clientX;
    lastY = event.clientY;
    space.classList.add("is-dragging");
    space.setPointerCapture(event.pointerId);
  });

  space.addEventListener("pointermove", (event) => {
    if (!dragging) return;
    const dx = event.clientX - lastX;
    const dy = event.clientY - lastY;
    if (Math.abs(dx) + Math.abs(dy) > 2) moved = true;
    rotation += dx * 0.008;
    tilt = Math.max(-0.15, Math.min(1.05, tilt + dy * 0.004));
    lastX = event.clientX;
    lastY = event.clientY;
  });

  const stopDragging = () => {
    dragging = false;
    space.classList.remove("is-dragging");
  };
  space.addEventListener("pointerup", stopDragging);
  space.addEventListener("pointercancel", stopDragging);
  space.addEventListener("lostpointercapture", stopDragging);

  space.addEventListener("click", (event) => {
    if (moved) {
      event.preventDefault();
      event.stopPropagation();
      moved = false;
      return;
    }
    const selected = event.target.closest(".planet");
    if (!selected) return;
    planets.forEach(({ element }) => {
      const active = element === selected;
      element.classList.toggle("is-selected", active);
      element.setAttribute("aria-pressed", String(active));
    });
  });

  function animatePlanets(time) {
    const delta = previousTime ? Math.min(time - previousTime, 40) : 16;
    previousTime = time;
    const width = space.clientWidth;
    const height = space.clientHeight;
    const scaleFactor = Math.min(1, width / 900, height / 560);
    const centerX = width / 2;
    const centerY = height / 2;
    const cosRotation = Math.cos(rotation);
    const sinRotation = Math.sin(rotation);
    const cosTilt = Math.cos(tilt);
    const sinTilt = Math.sin(tilt);

    planets.forEach(({ element, radius, angle, speed }, index) => {
      if (!element) return;
      const currentAngle = angle + (reducedMotion ? 0 : time * speed);
      const orbitRadius = radius * scaleFactor;
      const x = Math.cos(currentAngle) * orbitRadius;
      const y = Math.sin(currentAngle) * orbitRadius * 0.42;
      const z = Math.sin(currentAngle) * orbitRadius * 0.55;
      const rotatedX = x * cosRotation - z * sinRotation;
      const rotatedZ = x * sinRotation + z * cosRotation;
      const rotatedY = y * cosTilt - rotatedZ * sinTilt;
      const depth = y * sinTilt + rotatedZ * cosTilt;
      const size = Math.max(0.68, Math.min(1.18, 0.91 + depth / 950));
      element.style.transform = `translate3d(calc(-50% + ${rotatedX}px), calc(-50% + ${rotatedY}px), ${depth}px) scale(${size})`;
      element.style.zIndex = String(10 + Math.round(depth + 450));
    });

    if (!reducedMotion) requestAnimationFrame(animatePlanets);
  }

  if (reducedMotion) animatePlanets(0);
  else requestAnimationFrame(animatePlanets);
}
