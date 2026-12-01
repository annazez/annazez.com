/**
 * Colour maths for the test of the line colours. Three public methods:
 * the contrast of WCAG 2, the OKLab colour space of Björn Ottosson, and the simulation of colour blindness
 * of Machado, Oliveira and Fernandes (2009) at its full strength.
 */

type Triple = [number, number, number];

/** The red, green and blue of `#rrggbb` or `#rgb` as linear light, from 0 to 1. */
export function linear(hex: string): Triple {
  const digits = hex.replace('#', '');
  const full = digits.length === 3 ? digits.replace(/./g, '$&$&') : digits;
  return [0, 2, 4].map((at) => {
    const value = Number.parseInt(full.slice(at, at + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  }) as Triple;
}

const luminance = ([red, green, blue]: Triple): number => 0.2126 * red + 0.7152 * green + 0.0722 * blue;

/** The contrast of two colours as WCAG 2 measures it, from 1 to 21. */
export function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(linear(a)), luminance(linear(b))].toSorted((x, y) => y - x) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}

function oklab([red, green, blue]: Triple): Triple {
  const l = Math.cbrt(0.4122214708 * red + 0.5363325363 * green + 0.0514459929 * blue);
  const m = Math.cbrt(0.2119034982 * red + 0.6806995451 * green + 0.1073969566 * blue);
  const s = Math.cbrt(0.0883024619 * red + 0.2817188376 * green + 0.6299787005 * blue);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

/** What a person without red cones (protan) or without green cones (deutan) sees. */
const SIGHT: Record<'protan' | 'deutan', [Triple, Triple, Triple]> = {
  protan: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deutan: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
};

function seenBy(kind: keyof typeof SIGHT, [red, green, blue]: Triple): Triple {
  return SIGHT[kind].map(([r, g, b]) => Math.max(0, Math.min(1, r * red + g * green + b * blue))) as Triple;
}

/** The distance of two colours in OKLab, times 100. With `kind`, the distance for a colour-blind person. */
export function distance(a: string, b: string, kind?: keyof typeof SIGHT): number {
  const [first, second] = [a, b].map((hex) => oklab(kind ? seenBy(kind, linear(hex)) : linear(hex))) as [
    Triple,
    Triple,
  ];
  return 100 * Math.hypot(first[0] - second[0], first[1] - second[1], first[2] - second[2]);
}
