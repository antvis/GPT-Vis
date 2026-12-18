import winter from './winter.json';

export const { solstice } = winter;

const firstDay = Date.parse(winter.start + 'T00:00:00Z');
const pad = (n: number) => String(n).padStart(2, '0');
export const date = (day: number, year = false) => {
  const d = new Date(firstDay + day * 86400000);
  const prefix = year ? d.getUTCFullYear() + '/' : '';
  return prefix + pad(d.getUTCMonth() + 1) + '/' + pad(d.getUTCDate());
};

const roundedMinute = (ms: number) => Math.round(ms / 60000);
export const clock = (ms: number) => {
  const m = roundedMinute(ms);
  return pad(Math.floor(m / 60)) + ':' + pad(m % 60);
};

export const minutes = (ms: number) => Math.round(ms / 6000) / 10;
export const seconds = (ms: number) => Math.round(Math.abs(ms) / 1000);

function almanac({ name, lat, lon, rise, set }: (typeof winter.sites)[number]) {
  // Sub-minute ties on a printed timetable would change the endpoints.
  const first = set.indexOf(Math.min(...set));
  const last = rise.indexOf(Math.max(...rise));
  const span = last - first;
  const days = rise.map((sunrise, i) => {
    const dawn = sunrise - rise[first];
    const dusk = set[i] - set[first];
    return {
      sunrise,
      sunset: set[i],
      // Allow breathing room when the axis selects non-overlapping labels.
      time: '\u2002' + date(i) + '\u2002',
      dawn,
      dusk,
      midpoint: (dusk + dawn) / 2,
      change: dusk - dawn,
    };
  });
  // Same four weeks for every city, unlike the local windows above.
  const a = days[solstice - 28];
  const b = days[solstice];
  const fourWeeks = {
    loss: a.change - b.change,
    shift: b.midpoint - a.midpoint,
    sunset: b.sunset - a.sunset,
  };
  return { name, lat, lon, first, last, span, days, fourWeeks };
}

export const cities = winter.sites.map(almanac);
export const samples = [
  [cities[cities.length - 1], almanac(winter.nearby)],
  winter.alternative.map(almanac),
];

export type City = (typeof cities)[number];

// Match the chart shift, retaining half milliseconds in the centered clock.
export function readings(city: City, fixed: boolean) {
  const days = city.days.map(({ sunrise, sunset, midpoint }) => {
    const shift = fixed ? midpoint : 0;
    return [sunrise - shift, sunset - shift, (sunrise + sunset) / 2 - shift, sunset - sunrise];
  });

  // Each column after the starting date represents one comparison, not a date count.
  const checks = days.slice(city.first + 1, city.last + 1).map(([rise, set], i) => {
    const [prevRise, prevSet] = days[city.first + i];
    return {
      both: rise > prevRise && set > prevSet,
      rise: roundedMinute(rise) > roundedMinute(prevRise),
      set: roundedMinute(set) > roundedMinute(prevSet),
    };
  });
  const visible = checks.flatMap((d, i) => (d.rise && d.set ? [city.first + i + 1] : []));
  return { days, checks, exact: checks.filter((d) => d.both).length, visible };
}

export function trend(city: City, day: number, fixed: boolean) {
  const records = city.days.slice(city.first, city.last + 1);
  // Recenter the interval without changing that day's length.
  const data = records.flatMap(({ time, dawn, dusk, midpoint }) => {
    const shift = fixed ? midpoint : 0;
    return [
      { time, group: '日出', value: minutes(dawn - shift) },
      { time, group: '日落', value: minutes(dusk - shift) },
    ];
  });
  const focus = city.days[day].time;
  return {
    type: 'line',
    data,
    annotations: [
      {
        type: 'range',
        range: records.map(({ time, change, midpoint }) => {
          const center = fixed ? 0 : midpoint;
          return [
            time,
            minutes(center - Math.abs(change) / 2),
            minutes(center + Math.abs(change) / 2),
          ];
        }),
        style: { fill: '#e5a752', fillOpacity: 0.2, lineWidth: 0 },
      },
      {
        type: 'thresholdX',
        threshold: focus,
        label: !fixed && day === solstice ? '冬至' : '',
        style: { stroke: '#6e6759', labelFill: '#173949', lineDash: [3, 3] },
      },
      { type: 'point', data: data.filter((d) => d.time === focus), label: '', pulse: false },
    ],
  };
}

export function comparison(city: City, sameDates: boolean, compact: boolean) {
  const data = cities.map((c) => ({
    category: compact ? c.name : c.name + ' ' + c.lat + '°',
    value: sameDates ? minutes(c.fourWeeks.loss) : c.span,
  }));
  return {
    type: 'bar',
    style: { axis: { labelFontSize: 12 } },
    data,
    annotations: [
      {
        type: 'highlight',
        data: data[cities.indexOf(city)],
        style: { fill: '#aa431a', dimOpacity: 0.95 },
      },
    ],
  };
}
