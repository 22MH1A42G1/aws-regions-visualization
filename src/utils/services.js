const SERVICE_NAMES = [
  'EC2',
  'S3',
  'RDS',
  'Lambda',
  'CloudFront',
  'EKS',
  'DynamoDB',
  'SQS',
  'ECS',
  'ElastiCache',
];

function seeded(regionCode, service) {
  const seed = `${regionCode}:${service}`
    .split('')
    .reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return Math.abs(Math.sin(seed) * 10000) % 1;
}

export function getRegionServiceHealth(regionCode) {
  return SERVICE_NAMES.map((name) => {
    const n = seeded(regionCode, name);
    let status = 'operational';
    if (n < 0.04) status = 'issue';
    else if (n < 0.1) status = 'degraded';
    return { name, status };
  });
}
