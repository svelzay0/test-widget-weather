import type { GeolocationPosition, GeolocationError } from '@/types';

export function getCurrentLocation(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject({
        code: 0,
        message: 'Geolocation is not supported by this browser.'
      } as GeolocationError);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      resolve,
      (error) => reject({ code: error.code, message: error.message } as GeolocationError),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  });
}

export async function getLocationCoordinates(): Promise<{ lat: number; lon: number }> {
  const position = await getCurrentLocation();
  return {
    lat: position.coords.latitude,
    lon: position.coords.longitude
  };
}

