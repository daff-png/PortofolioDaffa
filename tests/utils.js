


export function lerp(current, target, factor) {
  return current + (target - current) * factor;
}


export function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}


export function validateField(value, type) {
  if (value.trim() === '') return false;
  if (type === 'email') return validateEmail(value);
  return true;
}


export function calculateTilt(mouseX, mouseY, maxDeg) {
  maxDeg = maxDeg || 15;
  return {
    rotateX: Math.max(-maxDeg, Math.min(maxDeg, -mouseY * maxDeg)),
    rotateY: Math.max(-maxDeg, Math.min(maxDeg, mouseX * maxDeg))
  };
}


export function calculateProgressWidth(level) {
  return Math.min(100, Math.max(0, level));
}


export function createParticles(count) {
  const particles = [];
  for (let i = 0; i < count; i++) {
    particles.push({ x: Math.random() * 800, y: Math.random() * 600 });
  }
  return particles;
}
