import { IonIcon, IonLabel, IonRouterOutlet, IonTabBar, IonTabButton, IonTabs } from '@ionic/react';
import { Redirect, Route } from 'react-router-dom';
import { home, trophy, flag } from 'ionicons/icons';
import Home from './Home';
import Ranking from './Ranking';
import Results from './Results';

const MainTabs: React.FC = () => (
  <IonTabs>
    <IonRouterOutlet>
      <Route exact path="/tabs/home" component={Home} />
      <Route exact path="/tabs/ranking" component={Ranking} />
      <Route exact path="/tabs/results" component={Results} />
      <Route exact path="/tabs">
        <Redirect to="/tabs/home" />
      </Route>
    </IonRouterOutlet>
    <IonTabBar slot="bottom">
      <IonTabButton tab="home" href="/tabs/home">
        <IonIcon icon={home} />
        <IonLabel>Misiones</IonLabel>
      </IonTabButton>
      <IonTabButton tab="ranking" href="/tabs/ranking">
        <IonIcon icon={trophy} />
        <IonLabel>Ranking</IonLabel>
      </IonTabButton>
      <IonTabButton tab="results" href="/tabs/results">
        <IonIcon icon={flag} />
        <IonLabel>Resultados</IonLabel>
      </IonTabButton>
    </IonTabBar>
  </IonTabs>
);

export default MainTabs;
