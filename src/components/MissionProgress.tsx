import { IonProgressBar, IonText } from '@ionic/react';
import { TOTAL_MISSIONS } from '../types/progress';
import { countCompleted } from '../utils/missions';
import type { MissionProgress as MissionProgressRow } from '../types/progress';

interface Props {
  missions: MissionProgressRow[];
}

export function MissionProgress({ missions }: Props) {
  const done = countCompleted(missions);
  const pct = Math.round((done / TOTAL_MISSIONS) * 100);
  return (
    <div style={{ marginBottom: 16 }}>
      <IonText color="medium">
        <p style={{ margin: '0 0 8px' }}>
          Progreso: {done}/{TOTAL_MISSIONS} misiones ({pct}%)
        </p>
      </IonText>
      <IonProgressBar value={done / TOTAL_MISSIONS} color="primary" />
    </div>
  );
}
