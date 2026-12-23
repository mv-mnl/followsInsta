import { useEffect, useRef, useState } from 'react';
import { Alert, Button, Card, Tabs } from '../components/ui';
import { BalanceChart } from './BalanceChart.jsx';
import { UserList } from './UserList.jsx';

const dateFmt = new Intl.DateTimeFormat('es', { dateStyle: 'long' });
const shortDate = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long' });

function buildTabs(r, previousDate) {
  const since = previousDate ? shortDate.format(new Date(previousDate)) : '';
  const tabs = [
    {
      id: 'notFollowingBack', size: 'lg', tone: 'following', label: 'No te siguen de vuelta', file: 'sigo_no_me_siguen', users: r.notFollowingBack,
      description: 'Cuentas que sigues y que no te siguen.', emptyTitle: 'Todos te devuelven el follow', emptyText: 'Cada cuenta que sigues también te sigue.',
    },
    {
      id: 'mutuals', size: 'lg', tone: 'mutual', label: 'Mutuos', file: 'mutuos', users: r.mutuals,
      description: 'Cuentas que sigues y que también te siguen.', emptyTitle: 'Sin seguidores mutuos', emptyText: 'Ninguna de las cuentas que sigues te sigue.',
    },
    {
      id: 'fans', size: 'lg', tone: 'followers', label: 'Fans', file: 'me_siguen_no_sigo', users: r.fans,
      description: 'Cuentas que te siguen y que tú no sigues.', emptyTitle: 'Sigues a todos tus seguidores', emptyText: 'No hay nadie que te siga sin que lo sigas.',
    },
    {
      id: 'pending', label: 'Solicitudes pendientes', file: 'solicitudes_pendientes', users: r.pending, breakBefore: true,
      description: 'Solicitudes que enviaste a cuentas privadas y que aún no aceptan.', emptyTitle: 'Ninguna solicitud pendiente', emptyText: 'Todas tus solicitudes tienen respuesta.',
    },
  ];
  if (r.newFollowers) {
    tabs.push(
      {
        id: 'newFollowers', label: 'Nuevos seguidores', file: 'nuevos_seguidores', users: r.newFollowers,
        description: `Empezaron a seguirte después de tu export del ${since}.`, emptyTitle: 'Sin seguidores nuevos', emptyText: `Nadie empezó a seguirte desde el ${since}.`,
      },
      {
        id: 'lostFollowers', label: 'Dejaron de seguirte', file: 'dejaron_de_seguirme', users: r.lostFollowers,
        description: `Te seguían el ${since} y ya no.`, emptyTitle: 'Nadie dejó de seguirte', emptyText: `Conservas todos los seguidores que tenías el ${since}.`,
      },
    );
  }
  if (r.recentlyUnfollowed) {
    tabs.push({
      id: 'recentlyUnfollowed', label: 'Dejaste de seguir', file: 'deje_de_seguir', users: r.recentlyUnfollowed,
      description: 'Cuentas que dejaste de seguir hace poco, según Instagram.', emptyTitle: 'No dejaste de seguir a nadie', emptyText: 'Instagram no registra cuentas que hayas dejado de seguir hace poco.',
    });
  }
  tabs.push(
    {
      id: 'followers', label: 'Seguidores', file: 'followers', users: r.followers,
      description: 'Todas las cuentas que te siguen.', emptyTitle: 'Aún no tienes seguidores', emptyText: 'El export no incluye ningún seguidor.',
    },
    {
      id: 'following', label: 'Seguidos', file: 'following', users: r.following,
      description: 'Todas las cuentas que sigues.', emptyTitle: 'No sigues a nadie', emptyText: 'El export no incluye ninguna cuenta seguida.',
    },
  );
  return tabs;
}

function comparisonText(r) {
  const gained = r.newFollowers.length;
  const lost = r.lostFollowers.length;
  const g = gained === 1 ? '1 seguidor nuevo' : `${gained} seguidores nuevos`;
  if (!lost) return `${g}, y nadie dejó de seguirte.`;
  return `${g}, y ${lost === 1 ? '1 cuenta dejó' : `${lost} cuentas dejaron`} de seguirte.`;
}

export function ResultsScreen({ result, onSave, onBack }) {
  const { report, exportedAt, previousDate, warnings, saveFailed, saved } = result;
  const tabs = buildTabs(report, previousDate);
  const [selected, setSelected] = useState(tabs[0].id);
  const tab = tabs.find((t) => t.id === selected) ?? tabs[0];
  const headingRef = useRef(null);
  const cardRef = useRef(null);
  const [justSaved, setJustSaved] = useState(false);

  function goToTabs() {
    const list = cardRef.current.querySelector('[role="tablist"]');
    list.scrollIntoView();
    list.querySelector('[aria-selected="true"]').focus({ preventScroll: true });
  }

  // En móvil la lista puede quedar bajo el borde de la pantalla: se suben las pestañas para que se vea el cambio.
  function select(id) {
    setSelected(id);
    if (!window.matchMedia('(max-width: 767px)').matches) return;
    const panel = cardRef.current?.querySelector('[role="tabpanel"]');
    if (panel && panel.getBoundingClientRect().top > window.innerHeight / 2) {
      cardRef.current.querySelector('[role="tablist"]').scrollIntoView();
    }
  }

  // Perfiles abiertos en esta sesión (compartido entre listas; no se guarda).
  const [opened, setOpened] = useState(() => new Set());
  const markOpened = (users) => setOpened((prev) => new Set([...prev, ...users]));
  const resetOpened = (users) =>
    setOpened((prev) => {
      const next = new Set(prev);
      users.forEach((u) => next.delete(u));
      return next;
    });

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <div className="screen">
      <div>
        <Button variant="ghost" icon="back" onClick={onBack} className="back">
          Analizar otro archivo
        </Button>
      </div>

      <header className="results-head">
        <h1 className="results-head__title" ref={headingRef} tabIndex={-1}>
          Tu balance de seguidores
        </h1>
        <p className="results-head__date">{exportedAt ? `Según tu export del ${dateFmt.format(new Date(exportedAt))}` : 'Fecha del export desconocida'}</p>
      </header>

      {!saved && (
        <div className="save">
          <Button
            icon="save"
            onClick={() => {
              onSave();
              setJustSaved(true);
            }}
          >
            Guardar este resultado
          </Button>
          <p className="save__hint">Se queda solo en este navegador, para compararlo con tu próximo export.</p>
        </div>
      )}
      {saved && justSaved && (
        <Alert tone="success" icon="check">
          Guardado en este navegador. Lo verás en Tus análisis anteriores.
        </Alert>
      )}

      {(previousDate || saveFailed || warnings.length > 0) && (
        <div className="notices">
          {previousDate && (
            <Alert tone="info" title={`Desde tu export del ${shortDate.format(new Date(previousDate))}`}>
              {comparisonText(report)}
            </Alert>
          )}
          {saveFailed && (
            <Alert tone="warning" title="Este resultado no quedó guardado">
              El navegador no permite guardar más datos, quizá por estar en modo privado.
            </Alert>
          )}
          {warnings.map((w) => (
            <Alert key={w} tone="warning">
              {w}
            </Alert>
          ))}
        </div>
      )}

      <div ref={cardRef}>
        <Card className="balance" aria-label="Balance">
          <BalanceChart
            notFollowingBack={report.notFollowingBack.length}
            mutuals={report.mutuals.length}
            fans={report.fans.length}
            selected={tab.id}
            onSelect={select}
          />
          <Tabs
            label="Listas"
            tabs={tabs.map((t) => ({ id: t.id, label: t.label, count: t.users.length, size: t.size, tone: t.tone, breakBefore: t.breakBefore }))}
            selected={tab.id}
            onSelect={select}
          >
            <UserList
              title={tab.label}
              description={tab.description}
              fileName={tab.file}
              users={tab.users}
              emptyTitle={tab.emptyTitle}
              emptyText={tab.emptyText}
              opened={opened}
              onOpened={markOpened}
              onReset={resetOpened}
              onGoToTabs={goToTabs}
            />
          </Tabs>
        </Card>
      </div>
    </div>
  );
}
