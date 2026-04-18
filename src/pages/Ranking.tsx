import {
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonPage,
  IonTitle,
  IonToolbar,
  IonBadge,
} from '@ionic/react';
import { buildTopRanking } from '../utils/ranking';
import { useMissionStore } from '../store/useMissionStore';

const Ranking: React.FC = () => {
  const user = useMissionStore((s) => s.user);
  const points = useMissionStore((s) => s.progress.points);
  const display = user?.email?.split('@')[0] ?? 'Usuario actual';
  const rows = buildTopRanking(display, points);

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonTitle>Ranking Top 5</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <IonList inset>
          {rows.map((r) => (
            <IonItem key={`${r.rank}-${r.name}`} color={r.isCurrent ? 'light' : undefined}>
              <IonLabel>
                <h2>
                  {r.rank}. {r.name} {r.isCurrent && <IonBadge color="tertiary">Tú</IonBadge>}
                </h2>
                <p>{r.points} pts</p>
              </IonLabel>
              <IonNote slot="end">{r.rank <= 3 ? '🏅' : ''}</IonNote>
            </IonItem>
          ))}
        </IonList>
      </IonContent>
    </IonPage>
  );
};

export default Ranking;
