import {
  IonButton,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonPage,
  IonSpinner,
  IonTitle,
  IonToolbar,
  IonText,
  IonToast,
} from '@ionic/react';
import { useEffect, useState } from 'react';
import { Link, useHistory } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const Login: React.FC = () => {
  const history = useHistory();
  const { login, user, ready } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (ready && user) history.replace('/tabs/home');
  }, [ready, user, history]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    try {
      await login(email.trim(), password);
      history.replace('/tabs/home');
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonTitle>Iniciar sesión</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <form onSubmit={onSubmit}>
          <IonList inset>
            <IonItem>
              <IonLabel position="stacked">Email</IonLabel>
              <IonInput
                type="email"
                inputmode="email"
                autocomplete="email"
                value={email}
                onIonInput={(e) => setEmail(String(e.detail.value ?? ''))}
                required
              />
            </IonItem>
            <IonItem>
              <IonLabel position="stacked">Contraseña</IonLabel>
              <IonInput
                type="password"
                autocomplete="current-password"
                value={password}
                onIonInput={(e) => setPassword(String(e.detail.value ?? ''))}
                required
              />
            </IonItem>
          </IonList>
          <IonButton expand="block" type="submit" disabled={loading}>
            {loading ? <IonSpinner name="crescent" /> : 'Entrar'}
          </IonButton>
        </form>
        <p style={{ textAlign: 'center', marginTop: 16 }}>
          <IonText color="medium">¿No tienes cuenta? </IonText>
          <Link to="/register">Regístrate</Link>
        </p>
        <IonToast isOpen={Boolean(err)} message={err ?? ''} duration={3500} onDidDismiss={() => setErr(null)} color="danger" />
      </IonContent>
    </IonPage>
  );
};

export default Login;
