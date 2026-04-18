import { LocalNotifications } from '@capacitor/local-notifications';
import { Capacitor } from '@capacitor/core';

let channelReady = false;

async function ensureAndroidChannel(): Promise<void> {
  if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== 'android') return;
  if (channelReady) return;
  await LocalNotifications.createChannel({
    id: 'missions',
    name: 'Misiones',
    importance: 4,
    visibility: 1,
  });
  channelReady = true;
}

export async function requestNotificationPermission(): Promise<boolean> {
  const { display } = await LocalNotifications.checkPermissions();
  if (display === 'granted') return true;
  const req = await LocalNotifications.requestPermissions();
  return req.display === 'granted';
}

export async function notifyMissionCompleted(): Promise<void> {
  await ensureAndroidChannel();
  await LocalNotifications.schedule({
    notifications: [
      {
        id: Math.floor(Math.random() * 1_000_000),
        title: 'Misión',
        body: 'Has completado una misión',
        channelId: Capacitor.getPlatform() === 'android' ? 'missions' : undefined,
      },
    ],
  });
}

export async function notifyOneMissionLeft(): Promise<void> {
  await ensureAndroidChannel();
  await LocalNotifications.schedule({
    notifications: [
      {
        id: Math.floor(Math.random() * 1_000_000),
        title: 'Casi listo',
        body: 'Te falta 1 misión para completar',
        channelId: Capacitor.getPlatform() === 'android' ? 'missions' : undefined,
      },
    ],
  });
}
