import {
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonText,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonBadge,
} from '@ionic/react';
import { TOTAL_MISSIONS } from '../types/progress';
import { countCompleted } from '../utils/missions';
import { useMissionStore } from '../store/useMissionStore';

const Results: React.FC = () => {
  const progress = useMissionStore((s) => s.progress);
  const done = countCompleted(progress.missions);
  const allDone = done === TOTAL_MISSIONS;

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonTitle>Resultados</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <IonCard>
          <IonCardHeader>
            <IonCardTitle>Resumen</IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            <p>
              Puntos totales: <IonBadge color="success">{progress.points}</IonBadge>
            </p>
            <p>
              Misiones completadas:{' '}
              <strong>
                {done}/{TOTAL_MISSIONS}
              </strong>
            </p>
            <p style={{ marginTop: 16 }}>
              <IonText color={allDone ? 'success' : 'warning'}>
                <strong>{allDone ? 'Parcial completado' : 'Parcial en progreso'}</strong>
              </IonText>
            </p>
          </IonCardContent>
        </IonCard>
      </IonContent>
    </IonPage>
  );
};

export default Results;
