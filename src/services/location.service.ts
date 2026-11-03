import { Capacitor } from '@capacitor/core';
import { Geolocation } from '@capacitor/geolocation';
import { AndroidSettings, IOSSettings, NativeSettings } from 'capacitor-native-settings';

import { CAMPUS_CONTROL_POINTS, geoToMap, SIMULATED_POSITION } from '@/services/map-calibration';
import type { LocationPermission, MapPoint } from '@/types/domain';

const PERMISSION_DENIED_CODE = 1;

function toPermission(state: string): LocationPermission {
  if (state === 'granted') return 'granted';
  return state === 'denied' ? 'denied' : 'prompt';
}

export function canOpenSystemSettings(): boolean {
  return Capacitor.isNativePlatform();
}

export async function checkLocationPermission(): Promise<LocationPermission> {
  try {
    const { location } = await Geolocation.checkPermissions();
    return toPermission(location);
  } catch {
    return 'prompt';
  }
}

export async function requestLocationPermission(): Promise<LocationPermission> {
  if (Capacitor.isNativePlatform()) {
    try {
      const { location } = await Geolocation.requestPermissions({ permissions: ['location'] });
      return toPermission(location);
    } catch {
      // El plugin falla si la ubicación del sistema está apagada; también se resuelve en ajustes.
      return 'denied';
    }
  }

  // En web requestPermissions no existe: el aviso del navegador sale al pedir la posición.
  try {
    await Geolocation.getCurrentPosition({ timeout: 10_000 });
    return 'granted';
  } catch (error) {
    return (error as GeolocationPositionError).code === PERMISSION_DENIED_CODE ? 'denied' : 'granted';
  }
}

export async function getUserMapPosition(): Promise<MapPoint> {
  if (!CAMPUS_CONTROL_POINTS) return SIMULATED_POSITION;
  const { coords } = await Geolocation.getCurrentPosition();
  return geoToMap({ lat: coords.latitude, lng: coords.longitude }, CAMPUS_CONTROL_POINTS);
}

export async function openLocationSettings(): Promise<void> {
  await NativeSettings.open({
    optionAndroid: AndroidSettings.ApplicationDetails,
    optionIOS: IOSSettings.App,
  });
}
