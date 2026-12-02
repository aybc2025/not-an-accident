// Matches crashes to the countermeasures that address them, using the rules in countermeasures.json.
// A measure applies when ANY of its rules matches; a rule matches when ALL of its conditions hold.
const has = (list, value) => list.includes(value);

function ruleMatches(rule, inc) {
  const modes = inc.people.map((p) => p.mode);
  const checks = {
    modes: (v) => modes.some((m) => has(v, m)),
    vehicles: (v) => inc.vehicles.some((x) => has(v, x)),
    roadOwner: (v) => has(v, inc.location.roadOwner),
    precision: (v) => has(v, inc.location.precision),
    light: (v) => has(v, inc.light?.condition),
    singleVehicle: (v) => Boolean(inc.circumstances.singleVehicle) === v,
    parkingLot: (v) => Boolean(inc.circumstances.parkingLot) === v,
  };
  return Object.entries(rule).every(([key, v]) => (checks[key] ? checks[key](v) : false));
}

export const measureApplies = (measure, inc) => measure.rules.some((r) => ruleMatches(r, inc));

export const measuresFor = (inc, measures) => measures.filter((m) => measureApplies(m, inc));

export function countByMeasure(incidents, measures) {
  return Object.fromEntries(measures.map((m) => [m.id, incidents.filter((i) => measureApplies(m, i)).length]));
}
