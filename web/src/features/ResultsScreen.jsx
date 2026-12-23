import { useEffect, useRef, useState } from 'react';
import { Alert, Button, Card, Tabs } from '../components/ui';
import { UserList } from './UserList.jsx';

const dateFmt = new Intl.DateTimeFormat('es', { dateStyle: 'medium', timeStyle: 'short' });

function buildTabs(r) {
  const tabs = [
    { id: 'notFollowingBack', label: 'No me siguen de vuelta', file: 'sigo_no_me_siguen', users: r.notFollowingBack, empty: 'Todos los que sigues te siguen de vuelta.' },
    { id: 'fans', label: 'Fans', file: 'me_siguen_no_sigo', users: r.fans, empty: 'Sigues a todos tus seguidores.' },
    { id: 'mutuals', label: 'Mutuos', file: 'mutuos', users: r.mutuals, empty: 'No tienes seguidores mutuos.' },
    { id: 'pending', label: 'Solicitudes pendientes', file: 'solicitudes_pendientes', users: r.pending, empty: 'No tienes solicitudes enviadas sin aceptar.' },
  ];
  if (r.newFollowers) {
    tabs.push(
      { id: 'lostFollowers', label: 'Te dejaron de seguir', file: 'dejaron_de_seguirme', users: r.lostFollowers, empty: 'Nadie te dejó de seguir desde el análisis anterior.' },
      { id: 'newFollowers', label: 'Nuevos seguidores', file: 'nuevos_seguidores', users: r.newFollowers, empty: 'No hay seguidores nuevos desde el análisis anterior.' },
    );
  }
  if (r.recentlyUnfollowed) {
    tabs.push({ id: 'recentlyUnfollowed', label: 'Dejaste de seguir', file: 'deje_de_seguir', users: r.recentlyUnfollowed, empty: 'No dejaste de seguir a nadie recientemente.' });
  }
  tabs.push(
    { id: 'followers', label: 'Seguidores', file: 'followers', users: r.followers, empty: 'No tienes seguidores.' },
    { id: 'following', label: 'Seguidos', file: 'following', users: r.following, empty: 'No sigues a nadie.' },
  );
  return tabs;
}

export function ResultsScreen({ result, onBack }) {
  const { report, createdAt, previousDate, warnings, saveFailed } = result;
  const tabs = buildTabs(report);
  const [selected, setSelected] = useState(tabs[0].id);
  const tab = tabs.find((t) => t.id === selected) ?? tabs[0];
  const headingRef = useRef(null);

  useEffect(() => headingRef.current?.focus(), []);

  return (
    <div className="stack stack--lg">
      <div>
        <Button variant="ghost" onClick={onBack}>
          ← Analizar otro archivo
        </Button>
      </div>

      <header className="stack">
        <h1 className="page-title" ref={headingRef} tabIndex={-1}>
          Tu desglose
        </h1>
        <p className="muted">Análisis del {dateFmt.format(new Date(createdAt))}</p>
      </header>

      <ul className="stats" aria-label="Resumen">
        <li className="stat">
          <span className="stat__value">{report.followers.length}</span>
          <span className="stat__label">Seguidores</span>
        </li>
        <li className="stat">
          <span className="stat__value">{report.following.length}</span>
          <span className="stat__label">Seguidos</span>
        </li>
        <li className="stat stat--highlight">
          <span className="stat__value">{report.notFollowingBack.length}</span>
          <span className="stat__label">No te siguen de vuelta</span>
        </li>
        <li className="stat">
          <span className="stat__value">{report.mutuals.length}</span>
          <span className="stat__label">Mutuos</span>
        </li>
      </ul>

      {previousDate && (
        <Alert tone="info" title={`Comparado con tu análisis del ${dateFmt.format(new Date(previousDate))}`}>
          {report.lostFollowers.length} te dejaron de seguir · {report.newFollowers.length} seguidores nuevos.
        </Alert>
      )}
      {saveFailed && <Alert tone="warning" title="No se pudo guardar en el historial">El navegador no permite guardar más datos (¿modo privado?).</Alert>}
      {warnings.map((w) => (
        <Alert key={w} tone="warning">
          {w}
        </Alert>
      ))}

      <Card>
        <Tabs label="Listas" tabs={tabs.map((t) => ({ id: t.id, label: t.label, count: t.users.length }))} selected={tab.id} onSelect={setSelected}>
          <UserList title={tab.label} fileName={tab.file} users={tab.users} emptyTitle="Lista vacía" emptyText={tab.empty} />
        </Tabs>
      </Card>
    </div>
  );
}
