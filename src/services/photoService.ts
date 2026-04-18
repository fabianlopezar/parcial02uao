import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { Capacitor } from '@capacitor/core';

export async function captureAndSavePhoto(): Promise<string> {
  const photo = await Camera.getPhoto({
    quality: 90,
    allowEditing: false,
    resultType: CameraResultType.Base64,
    source: CameraSource.Camera,
  });

  if (!photo.base64String) {
    throw new Error('No se pudo obtener la imagen');
  }

  const fileName = `mission_photo_${Date.now()}.jpeg`;
  const path = `missions/${fileName}`;

  if (Capacitor.isNativePlatform()) {
    const res = await Filesystem.writeFile({
      path,
      data: photo.base64String,
      directory: Directory.Data,
    });
    return res.uri;
  }

  const blob = base64ToBlob(photo.base64String, 'image/jpeg');
  return URL.createObjectURL(blob);
}

function base64ToBlob(b64: string, contentType: string): Blob {
  const byteChars = atob(b64);
  const sliceSize = 1024;
  const bytes = new ArrayBuffer(byteChars.length);
  const view = new Uint8Array(bytes);
  for (let i = 0; i < byteChars.length; i++) {
    view[i] = byteChars.charCodeAt(i);
  }
  return new Blob([bytes], { type: contentType });
}
