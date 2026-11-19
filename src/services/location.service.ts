import { Capacitor } from '@capacitor/core';
import { Geolocation } from '@capacitor/geolocation';
import { AndroidSettings, IOSSettings, NativeSettings } from 'capacitor-native-settings';

import type { GeoPoint, LocationPermission } from '@/types/domain';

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

/** Posición real del GPS, o null si no se pudo obtener (sin señal, tiempo agotado o permiso revocado). */
export async function getUserPosition(): Promise<GeoPoint | null> {
  try {
    const { coords } = await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 10_000 });
    return { lat: coords.latitude, lng: coords.longitude };
  } catch {
    return null;
  }
}

/**
 * Sigue la posición del GPS mientras se mueve el usuario. `heading` es el rumbo que reporta el GPS
 * (null si está quieto o el dispositivo no lo da). Devuelve el id para detener el seguimiento.
 */
export async function watchUserPosition(
  onChange: (position: GeoPoint, heading: number | null) => void,
): Promise<string | null> {
  try {
    return await Geolocation.watchPosition({ enableHighAccuracy: true, timeout: 10_000, maximumAge: 5_000 }, (pos) => {
      if (!pos) return;
      const { heading } = pos.coords;
      onChange(
        { lat: pos.coords.latitude, lng: pos.coords.longitude },
        typeof heading === 'number' && Number.isFinite(heading) ? heading : null,
      );
    });
  } catch {
    return null;
  }
}

export async function stopWatchingPosition(id: string): Promise<void> {
  await Geolocation.clearWatch({ id });
}

export async function openLocationSettings(): Promise<void> {
  await NativeSettings.open({
    optionAndroid: AndroidSettings.ApplicationDetails,
    optionIOS: IOSSettings.App,
  });
}
