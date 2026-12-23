import { useState } from 'react';
import { Alert, Button, Card } from '../components/ui';

// Muestra lo que hay guardado en este navegador y permite borrarlo (enlace permanente del pie).
export function StoredData({ history, onClearHistory }) {
  const [confirm, setConfirm] = useState(false);
  const [cleared, setCleared] = useState(false);
  const count = history.entries.length;

  return (
    <Card className="stored" aria-labelledby="stored-title">
      <h3 id="stored-title" className="stored__title">
        Lo que hay guardado ahora en este navegador
      </h3>
      <p role="status">
        {count === 0
          ? 'Nada. Este sitio no tiene ningún dato guardado en este navegador.'
          : `${count === 1 ? 'Un análisis guardado' : `${count} análisis guardados`} en la clave followsinsta:v1.`}
      </p>
      {cleared && count === 0 && <Alert tone="success">Listo: se borraron los datos guardados en este navegador.</Alert>}
      {count > 0 &&
        (confirm ? (
          <div className="stored__actions">
            <Button
              variant="danger"
              icon="trash"
              onClick={() => {
                onClearHistory();
                setConfirm(false);
                setCleared(true);
              }}
            >
              Sí, borrar {count === 1 ? 'el análisis' : `los ${count} análisis`}
            </Button>
            <Button variant="ghost" onClick={() => setConfirm(false)}>
              Cancelar
            </Button>
          </div>
        ) : (
          <div className="stored__actions">
            <Button variant="danger" icon="trash" onClick={() => setConfirm(true)}>
              Borrar los datos guardados
            </Button>
          </div>
        ))}
    </Card>
  );
}
