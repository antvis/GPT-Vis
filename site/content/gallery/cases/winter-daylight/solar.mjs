// Independent check for the two Sanya points, used offline only.
// Meeus solar equations, following https://gml.noaa.gov/grad/solcalc/calcdetails.html
// Longitude is positive east. Iterate at the event, with a fixed zenith of 90.833°.
const { sin, cos, tan, acos, asin, PI } = Math;
const rad = PI / 180;

function solarPosition(julianDay) {
  const t = (julianDay - 2451545) / 36525;
  const longitude = ((280.46646 + t * (36000.76983 + 0.0003032 * t)) % 360) * rad;
  const anomaly = (357.52911 + t * (35999.05029 - 0.0001537 * t)) * rad;
  const eccentricity = 0.016708634 - t * (0.000042037 + 0.0000001267 * t);
  const center =
    (1.914602 - t * (0.004817 + 0.000014 * t)) * sin(anomaly) +
    (0.019993 - 0.000101 * t) * sin(2 * anomaly) +
    0.000289 * sin(3 * anomaly);
  const node = (125.04 - 1934.136 * t) * rad;
  const apparent = longitude + rad * (center - 0.00569 - 0.00478 * sin(node));
  const tiltSeconds = 21.448 - t * (46.815 + t * (0.00059 - 0.001813 * t));
  const tilt = (23 + (26 + tiltSeconds / 60) / 60 + 0.00256 * cos(node)) * rad;
  const declination = asin(sin(tilt) * sin(apparent));
  const y = tan(tilt / 2) ** 2;
  const equation =
    y * sin(2 * longitude) -
    2 * eccentricity * sin(anomaly) +
    4 * eccentricity * y * sin(anomaly) * cos(2 * longitude) -
    0.5 * y ** 2 * sin(4 * longitude) -
    1.25 * eccentricity ** 2 * sin(2 * anomaly);
  return { declination, equationMinutes: (4 * equation) / rad };
}

// Elapsed milliseconds since midnight UTC+8. Side is -1 at sunrise and +1 at sunset.
export function estimate(midnight, lat, lon, side) {
  const phi = lat * rad;
  let minutes = 720;
  for (let i = 0; i < 5; i++) {
    const jd = 2440587.5 + (midnight + minutes * 60000) / 86400000;
    const { declination, equationMinutes } = solarPosition(jd);
    const angle = acos(
      cos(90.833 * rad) / (cos(phi) * cos(declination)) - tan(phi) * tan(declination),
    );
    minutes = 720 + 480 - 4 * lon - equationMinutes + (side * 4 * angle) / rad;
  }
  return Math.round(minutes * 60000);
}
