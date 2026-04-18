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

const Register: React.FC = () => {
  const history = useHistory();
  const { register, user, ready } = useAuth();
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
    if (password.length < 6) {
      setErr('La contraseña debe tener al menos 6 caracteres');
      return;
    }
    setLoading(true);
    try {
      await register(email.trim(), password);
      history.replace('/tabs/home');
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : 'Error al registrarse');
    } finally {
      setLoading(false);
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonTitle>Crear cuenta</IonTitle>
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
                autocomplete="new-password"
                value={password}
                onIonInput={(e) => setPassword(String(e.detail.value ?? ''))}
                required
              />
            </IonItem>
          </IonList>
          <IonButton expand="block" type="submit" disabled={loading}>
            {loading ? <IonSpinner name="crescent" /> : 'Registrarme'}
          </IonButton>
        </form>
        <p style={{ textAlign: 'center', marginTop: 16 }}>
          <IonText color="medium">¿Ya tienes cuenta? </IonText>
          <Link to="/login">Inicia sesión</Link>
        </p>
        <IonToast isOpen={Boolean(err)} message={err ?? ''} duration={3500} onDidDismiss={() => setErr(null)} color="danger" />
      </IonContent>
    </IonPage>
  );
};

export default Register;
