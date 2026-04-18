import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonText,
  IonBadge,
  IonSpinner,
  IonToast,
} from '@ionic/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { MissionProgress } from '../components/MissionProgress';
import { useMissions } from '../hooks/useMissions';
import { useGeolocation } from '../hooks/useGeolocation';
import { useAccelerometer } from '../hooks/useAccelerometer';
import { captureAndSavePhoto } from '../services/photoService';
import { ensureCameraPermission, ensureGeolocationPermission } from '../services/permissions';
import { requestNotificationPermission } from '../services/notificationService';
import { POINTS_PER_MISSION, MOVEMENT_THRESHOLD_METERS, STILLNESS_DURATION_MS } from '../types/progress';
import { useAuth } from '../hooks/useAuth';

const Home: React.FC = () => {
  const { logout } = useAuth();
  const {
    progress,
    status,
    error,
    completeMission,
    setLastPhotoUri,
    isMissionUnlocked,
    isMissionDone,
  } = useMissions();

  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const {
    distanceMeters,
    reachedThreshold,
    error: geoErr,
    active: geoActive,
    startWatch,
    stopWatch,
    resetDistance,
  } = useGeolocation();

  const { stillProgress, error: accErr, running: accRunning, startStillness, stop: stopAccel } =
    useAccelerometer();

  const m2Completing = useRef(false);
  const m3Completing = useRef(false);

  useEffect(() => {
    void requestNotificationPermission();
  }, []);

  useEffect(() => {
    if (geoErr) setToast(geoErr);
  }, [geoErr]);

  useEffect(() => {
    if (accErr) setToast(accErr);
  }, [accErr]);

  useEffect(() => {
    if (error) setToast(error);
  }, [error]);

  useEffect(() => {
    if (
      !isMissionDone(2) &&
      reachedThreshold &&
      geoActive &&
      !m2Completing.current &&
      isMissionUnlocked(2)
    ) {
      m2Completing.current = true;
      void (async () => {
        try {
          await stopWatch();
          await completeMission(2);
        } finally {
          m2Completing.current = false;
        }
      })();
    }
  }, [reachedThreshold, geoActive, isMissionDone, isMissionUnlocked, completeMission, stopWatch]);

  const onPhoto = useCallback(async () => {
    setBusy(true);
    try {
      const ok = await ensureCameraPermission();
      if (!ok) {
        setToast('Permiso de cámara denegado');
        return;
      }
      const uri = await captureAndSavePhoto();
      setLastPhotoUri(uri);
      await completeMission(1);
    } catch (e) {
      setToast(e instanceof Error ? e.message : 'Error al tomar la foto');
    } finally {
      setBusy(false);
    }
  }, [completeMission, setLastPhotoUri]);

  const onStartMove = useCallback(async () => {
    setBusy(true);
    m2Completing.current = false;
    try {
      const ok = await ensureGeolocationPermission();
      if (!ok) {
        setToast('Permiso de ubicación denegado');
        return;
      }
      resetDistance();
      await startWatch();
    } catch (e) {
      setToast(e instanceof Error ? e.message : 'Error de ubicación');
    } finally {
      setBusy(false);
    }
  }, [resetDistance, startWatch]);

  const onStopMove = useCallback(async () => {
    await stopWatch();
  }, [stopWatch]);

  const onStillnessComplete = useCallback(async () => {
    if (m3Completing.current) return;
    m3Completing.current = true;
    try {
      await Haptics.impact({ style: ImpactStyle.Medium });
      await completeMission(3);
      await stopAccel();
    } catch (e) {
      setToast(e instanceof Error ? e.message : 'Error al completar misión 3');
    } finally {
      m3Completing.current = false;
    }
  }, [completeMission, stopAccel]);

  const onStartStill = useCallback(async () => {
    setBusy(true);
    try {
      await startStillness(onStillnessComplete);
    } catch (e) {
      setToast(e instanceof Error ? e.message : 'Error en acelerómetro');
    } finally {
      setBusy(false);
    }
  }, [startStillness, onStillnessComplete]);

  const m1 = isMissionDone(1);
  const m2 = isMissionDone(2);
  const m3 = isMissionDone(3);
  const m3Open = isMissionUnlocked(3);

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonTitle>Misiones</IonTitle>
          <IonButton slot="end" fill="clear" color="light" onClick={() => void logout()}>
            Salir
          </IonButton>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        {status === 'loading' && (
          <div style={{ textAlign: 'center', padding: 24 }}>
            <IonSpinner name="crescent" />
            <p>
              <IonText color="medium">Cargando progreso…</IonText>
            </p>
          </div>
        )}

        {status === 'ready' && (
          <>
            <MissionProgress missions={progress.missions} />
            <p>
              <IonText color="medium">Puntos: </IonText>
              <IonBadge color="success">{progress.points}</IonBadge>
            </p>

            <IonCard>
              <IonCardHeader>
                <IonCardTitle>Misión 1 — Foto</IonCardTitle>
              </IonCardHeader>
              <IonCardContent>
                <p>Tomar foto, guardar y completar. Vale {POINTS_PER_MISSION} puntos.</p>
                <p>
                  Estado:{' '}
                  {m1 ? (
                    <IonBadge color="success">Completada</IonBadge>
                  ) : (
                    <IonBadge color="warning">Pendiente</IonBadge>
                  )}
                </p>
                <IonButton expand="block" disabled={m1 || busy} onClick={() => void onPhoto()}>
                  Tomar foto
                </IonButton>
              </IonCardContent>
            </IonCard>

            <IonCard>
              <IonCardHeader>
                <IonCardTitle>Misión 2 — Movimiento real</IonCardTitle>
              </IonCardHeader>
              <IonCardContent>
                <p>
                  Recorre más de {MOVEMENT_THRESHOLD_METERS} m con GPS. {POINTS_PER_MISSION} puntos.
                </p>
                <p>
                  Estado:{' '}
                  {m2 ? (
                    <IonBadge color="success">Completada</IonBadge>
                  ) : (
                    <IonBadge color="warning">Pendiente</IonBadge>
                  )}
                </p>
                <p>
                  Distancia acumulada: <strong>{distanceMeters.toFixed(1)} m</strong>
                </p>
                {!m2 && (
                  <>
                    <IonButton expand="block" disabled={busy || geoActive} onClick={() => void onStartMove()}>
                      Iniciar seguimiento GPS
                    </IonButton>
                    {geoActive && (
                      <IonButton expand="block" fill="outline" color="medium" onClick={() => void onStopMove()}>
                        Detener seguimiento
                      </IonButton>
                    )}
                  </>
                )}
              </IonCardContent>
            </IonCard>

            <IonCard>
              <IonCardHeader>
                <IonCardTitle>Misión 3 — Quietud 10 s</IonCardTitle>
              </IonCardHeader>
              <IonCardContent>
                {!m3Open ? (
                  <IonText color="danger">Se desbloquea al completar la misión 2.</IonText>
                ) : (
                  <>
                    <p>
                      Permanece quieto {STILLNESS_DURATION_MS / 1000} segundos (acelerómetro). No bloqueamos la
                      pantalla: puedes seguir usando la app. {POINTS_PER_MISSION} puntos.
                    </p>
                    <p>
                      Estado:{' '}
                      {m3 ? (
                        <IonBadge color="success">Completada</IonBadge>
                      ) : (
                        <IonBadge color="warning">Pendiente</IonBadge>
                      )}
                    </p>
                    {accRunning && (
                      <p>
                        Progreso quietud: <strong>{Math.round(stillProgress * 100)}%</strong>
                      </p>
                    )}
                    {!m3 && (
                      <>
                        <IonButton expand="block" disabled={busy || accRunning} onClick={() => void onStartStill()}>
                          Iniciar detección de quietud
                        </IonButton>
                        {accRunning && (
                          <IonButton expand="block" fill="outline" color="medium" onClick={() => void stopAccel()}>
                            Cancelar
                          </IonButton>
                        )}
                      </>
                    )}
                  </>
                )}
              </IonCardContent>
            </IonCard>
          </>
        )}

        <IonToast
          isOpen={Boolean(toast)}
          message={toast ?? ''}
          duration={3200}
          onDidDismiss={() => setToast(null)}
          color="danger"
        />
      </IonContent>
    </IonPage>
  );
};

export default Home;
