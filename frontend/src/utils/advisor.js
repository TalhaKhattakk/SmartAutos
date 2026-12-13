/**
 * Car problem guidance by simple keyword matching. This is not AI: it is a fixed list of rules that
 * stands in until the AI advisor is built.
 */
const RULES = [
  {
    match: /\b(brak\w*|squeal\w*|grind\w*|stopping)/,
    causes: [['Brake pads and discs', 'Brakes', 'Worn pads or scored discs often cause grinding, squealing or longer stopping distances.']],
  },
  {
    match: /\b(start\w*|battery|crank\w*)/,
    causes: [
      ['Battery', 'Batteries', 'A weak battery causes slow cranking, dim lights and trouble starting.'],
      ['Alternator', 'Electrical and Electronics', 'A failing alternator stops the battery from recharging while you drive.'],
    ],
  },
  {
    match: /\b(overheat\w*|cooling|coolant|temperature|radiator)/,
    causes: [['Radiator and cooling system', 'Cooling System', 'Leaks, a clogged radiator or a stuck thermostat make the engine run hot.']],
  },
  {
    match: /\b(engine|misfir\w*|idl\w*|vibrat\w*)/,
    causes: [
      ['Spark plugs', 'Electrical and Electronics', 'Fouled spark plugs cause rough idling, vibration and poor fuel economy.'],
      ['Engine mounts and timing parts', 'Engine Parts', 'Worn mounts or timing parts add vibration and knocking.'],
    ],
  },
  {
    match: /\b(suspension|bump\w*|clunk\w*|shocks?)\b/,
    causes: [['Shock absorbers', 'Suspension and Steering', 'Worn shocks clunk over bumps and wear tyres unevenly.']],
  },
  {
    match: /\b(headlights?|lights?|bulbs?|dim)\b/,
    causes: [['Headlights and bulbs', 'Lighting', 'Old bulbs or cloudy lenses reduce visibility at night.']],
  },
];

const FALLBACK = [['Oil and air filters', 'Filters', 'We could not match your description. Routine servicing is a sensible first check.']];

const SAFETY = /\b(brak\w*|stopping|steering|airbag|overheat\w*)/;

const fitsVehicle = (listing, vehicle) =>
  !vehicle?.make ||
  listing.universal ||
  (listing.declaredFitments || []).some(
    (f) =>
      f.make === vehicle.make &&
      (!vehicle.model || f.model === vehicle.model) &&
      (!vehicle.year || (Number(vehicle.year) >= f.yearFrom && Number(vehicle.year) <= f.yearTo))
  );

export function adviseOnProblem({ text = '', symptoms = [], vehicle, listings = [] }) {
  const described = `${text} ${symptoms.join(' ')}`.toLowerCase();
  const found = RULES.filter((rule) => rule.match.test(described)).flatMap((rule) => rule.causes);
  const causes = (found.length ? found : FALLBACK).map(([component, category, explanation]) => ({ component, category, explanation }));
  const categories = new Set(causes.map((c) => c.category));

  return {
    causes,
    safetyCritical: SAFETY.test(described),
    parts: listings
      .filter((l) => l.status === 'Published' && l.stock > 0 && categories.has(l.category) && fitsVehicle(l, vehicle))
      .slice(0, 4),
  };
}
