import { IonApp, IonPage, IonSpinner, IonText, setupIonicReact } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { Redirect, Route } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import MainTabs from './pages/MainTabs';
import { AuthListener } from './providers/AuthListener';
import { useAuth } from './hooks/useAuth';

setupIonicReact();

const PrivateRoute: React.FC<{ component: React.ComponentType<Record<string, unknown>>; path: string; exact?: boolean }> = ({
  component: Component,
  path,
  exact,
}) => {
  const { user, ready } = useAuth();
  return (
    <Route
      path={path}
      exact={exact}
      render={(props) => {
        if (!ready) {
          return (
            <IonPage>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                <IonSpinner name="crescent" />
                <IonText color="medium">
                  <p>Iniciando…</p>
                </IonText>
              </div>
            </IonPage>
          );
        }
        return user ? <Component {...props} /> : <Redirect to="/login" />;
      }}
    />
  );
};

const App: React.FC = () => (
  <IonApp>
    <IonReactRouter>
      <AuthListener />
      <PrivateRoute path="/tabs" component={MainTabs} />
      <Route exact path="/login" component={Login} />
      <Route exact path="/register" component={Register} />
      <Route exact path="/">
        <AuthRedirect />
      </Route>
    </IonReactRouter>
  </IonApp>
);

const AuthRedirect: React.FC = () => {
  const { user, ready } = useAuth();
  if (!ready) {
    return (
      <IonPage>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
          <IonSpinner name="crescent" />
        </div>
      </IonPage>
    );
  }
  if (user) return <Redirect to="/tabs/home" />;
  return <Redirect to="/login" />;
};

export default App;
