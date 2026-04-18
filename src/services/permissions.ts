import { Camera } from '@capacitor/camera';
import { Geolocation } from '@capacitor/geolocation';
import { Capacitor } from '@capacitor/core';

export async function ensureCameraPermission(): Promise<boolean> {
  const current = await Camera.checkPermissions();
  if (current.camera === 'granted') return true;
  const req = await Camera.requestPermissions({ permissions: ['camera'] });
  return req.camera === 'granted';
}

export async function ensureGeolocationPermission(): Promise<boolean> {
  const current = await Geolocation.checkPermissions();
  if (current.location === 'granted') return true;
  const req = await Geolocation.requestPermissions();
  return req.location === 'granted';
}

/** iOS 13+ Safari / WebView: solicitar permiso de sensores de movimiento */
export async function ensureMotionPermission(): Promise<boolean> {
  if (Capacitor.getPlatform() === 'web') {
    const DM = DeviceMotionEvent as unknown as { requestPermission?: () => Promise<string> };
    if (typeof DM.requestPermission === 'function') {
      try {
        const res = await DM.requestPermission();
        return res === 'granted';
      } catch {
        return false;
      }
    }
    return true;
  }
  return true;
}
