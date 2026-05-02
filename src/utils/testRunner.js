import { nearestRegions, parseCoordinateInput } from './geo';

export function runAppTests(regions) {
  const tests = [
    { query: '19.076,72.878', expectedCode: 'ap-south-1' },
    { query: '35.689,139.692', expectedCode: 'ap-northeast-1' },
    { query: '37.926,-77.099', expectedCode: 'us-east-1' },
  ];

  const report = tests.map((t) => {
    const loc = parseCoordinateInput(t.query);
    const nearest = loc ? nearestRegions(regions, loc.lat, loc.lon, 1)[0] : null;
    return {
      query: t.query,
      expected: t.expectedCode,
      got: nearest?.code || 'none',
      pass: nearest?.code === t.expectedCode,
    };
  });

  console.group('AWS Globe App Test Runner');
  console.table(report);
  console.groupEnd();

  return report;
}
