export function haversineMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const R = 6371_000; // Earth's radius in meters

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const la1 = toRad(lat1);
  const la2 = toRad(lat2);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(la1) * Math.cos(la2) * Math.sin(dLon / 2) ** 2;

  return 2 * R * Math.asin(Math.sqrt(a));
}

export function isNearAndRecent(
  a: { latitude: number; longitude: number; timestamp: Date },
  b: { latitude: number; longitude: number; timestamp: string },
): boolean {
  //console.log inputs
  console.log('Comparing locations:', a, b);
  const dt = Date.now() - new Date(b.timestamp).getTime();
  const dist = haversineMeters(
    a.latitude,
    a.longitude,
    b.latitude,
    b.longitude,
  );
  // return dt < 60_000 && dist < 20; // within 1 min and 20 meters
  return dist < 20; // within 1 min and 20 meters
}
