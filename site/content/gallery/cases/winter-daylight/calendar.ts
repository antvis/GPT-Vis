import winter from './winter.json';

export const { solstice } = winter;

const firstDay = Date.parse(winter.start + 'T00:00:00Z');
const pad = (n: number) => String(n).padStart(2, '0');
export const date = (day: number, year = false) => {
  const d = new Date(firstDay + day * 86400000);
  const prefix = year ? d.getUTCFullYear() + '/' : '';
  return prefix + pad(d.getUTCMonth() + 1) + '/' + pad(d.getUTCDate());
};

export const clock = (ms: number) => {
  const m = Math.round(ms / 60000);
  return pad(Math.floor(m / 60)) + ':' + pad(m % 60);
};

export const minutes = (ms: number) => Math.round(ms / 6000) / 10;
export const seconds = (ms: number) => Math.round(Math.abs(ms) / 1000);

export const cities = winter.sites.map(({ name, lat, lon, rise, set }) => {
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
});

export type City = (typeof cities)[number];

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

export function comparison(city: City, sameDates: boolean) {
  const data = cities.map((c) => ({
    category: c.name + ' ' + c.lat + '°',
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
