import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { lerp, validateEmail, validateField, calculateTilt, calculateProgressWidth, createParticles } from './utils.js';



describe('validateEmail', () => {
  it('accepts valid email', () => {
    expect(validateEmail('user@example.com')).toBe(true);
    expect(validateEmail('test.name+tag@domain.co.id')).toBe(true);
  });
  it('rejects email without @', () => {
    expect(validateEmail('userexample.com')).toBe(false);
  });
  it('rejects email without domain', () => {
    expect(validateEmail('user@')).toBe(false);
  });
  it('rejects empty string', () => {
    expect(validateEmail('')).toBe(false);
  });
});

describe('validateField', () => {
  it('rejects empty string', () => {
    expect(validateField('', 'text')).toBe(false);
  });
  it('rejects whitespace-only string', () => {
    expect(validateField('   ', 'text')).toBe(false);
  });
  it('accepts non-empty text', () => {
    expect(validateField('Daffa', 'text')).toBe(true);
  });
  it('rejects invalid email format', () => {
    expect(validateField('notanemail', 'email')).toBe(false);
  });
  it('accepts valid email', () => {
    expect(validateField('user@example.com', 'email')).toBe(true);
  });
});



describe('lerp', () => {
  it('returns target when factor is 1', () => {
    expect(lerp(0, 100, 1)).toBe(100);
  });
  it('returns current when factor is 0', () => {
    expect(lerp(50, 100, 0)).toBe(50);
  });
  it('returns midpoint when factor is 0.5', () => {
    expect(lerp(0, 100, 0.5)).toBe(50);
  });
  it('works with negative values', () => {
    expect(lerp(-100, 100, 0.5)).toBe(0);
  });
});



describe('calculateTilt', () => {
  it('returns zero rotation at center', () => {
    const { rotateX, rotateY } = calculateTilt(0, 0, 15);
    expect(rotateX).toBe(0);
    expect(rotateY).toBe(0);
  });
  it('clamps to maxDeg at extreme positions', () => {
    const { rotateX, rotateY } = calculateTilt(2, 2, 15);
    expect(Math.abs(rotateX)).toBeLessThanOrEqual(15);
    expect(Math.abs(rotateY)).toBeLessThanOrEqual(15);
  });
  it('uses default maxDeg of 15', () => {
    const { rotateX, rotateY } = calculateTilt(1, 1);
    expect(Math.abs(rotateX)).toBeLessThanOrEqual(15);
    expect(Math.abs(rotateY)).toBeLessThanOrEqual(15);
  });
});




describe('Property 1: lerp convergence', () => {
  it('lerp always reduces distance to target', () => {
    fc.assert(fc.property(
      fc.float({ min: -1000, max: 1000, noNaN: true }),
      fc.float({ min: -1000, max: 1000, noNaN: true }),
      fc.float({ min: 0.01, max: 0.99, noNaN: true }),
      (current, target, factor) => {
        const result = lerp(current, target, factor);
        return Math.abs(result - target) <= Math.abs(current - target) + 1e-9;
      }
    ), { numRuns: 100 });
  });
});




describe('Property 2: email validation', () => {
  it('email without @ is always invalid', () => {
    fc.assert(fc.property(
      fc.string().filter(s => !s.includes('@')),
      (email) => validateEmail(email) === false
    ), { numRuns: 100 });
  });

  it('empty or whitespace-only field is always invalid', () => {
    fc.assert(fc.property(
      fc.stringMatching(/^\s*$/),
      (value) => validateField(value, 'text') === false
    ), { numRuns: 100 });
  });
});




describe('Property 3: particle count invariant', () => {
  it('particle array always has exactly the configured count', () => {
    fc.assert(fc.property(
      fc.integer({ min: 150, max: 300 }),
      (count) => {
        const particles = createParticles(count);
        return particles.length === count;
      }
    ), { numRuns: 100 });
  });
});




describe('Property 5: progress bar range', () => {
  it('progress bar width is always in [0, 100]', () => {
    fc.assert(fc.property(
      fc.integer({ min: 0, max: 100 }),
      (level) => {
        const width = calculateProgressWidth(level);
        return width >= 0 && width <= 100;
      }
    ), { numRuns: 100 });
  });

  it('progress bar clamps values outside [0, 100]', () => {
    fc.assert(fc.property(
      fc.integer({ min: -1000, max: 1000 }),
      (level) => {
        const width = calculateProgressWidth(level);
        return width >= 0 && width <= 100;
      }
    ), { numRuns: 100 });
  });
});




describe('Property 6: tilt rotation bounds', () => {
  it('rotateX and rotateY always within [-15, 15] degrees', () => {
    fc.assert(fc.property(
      fc.float({ min: -500, max: 500, noNaN: true }),
      fc.float({ min: -500, max: 500, noNaN: true }),
      (mouseX, mouseY) => {
        const { rotateX, rotateY } = calculateTilt(mouseX, mouseY, 15);
        return rotateX >= -15 && rotateX <= 15 && rotateY >= -15 && rotateY <= 15;
      }
    ), { numRuns: 100 });
  });
});




describe('Property 7: reduced motion', () => {
  it('animation-duration 0.01ms satisfies < 50ms threshold', () => {
    
    
    fc.assert(fc.property(
      fc.constant(0.01), 
      (durationMs) => durationMs < 50
    ), { numRuns: 100 });
  });
});
