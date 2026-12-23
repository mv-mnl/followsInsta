import { useEffect, useRef, useState } from 'react';
import { Alert, Button, Tabs } from '../components/ui';

// Capturas de instagram.com (escritorio) con los datos personales tapados. Viven en public/guia/.
// Están a ~2× (pantalla de alta densidad): se muestran al 70 % para que el texto se lea como en pantalla.
const DISPLAY_SCALE = 0.7;
// Los tres primeros pasos cambian según el dispositivo; desde Crear exportación las ventanas son iguales.
const DESKTOP_START = [
  {
    title: 'Abre la configuración',
    text: 'En instagram.com, pulsa Más, abajo a la izquierda, y después Configuración.',
    shots: [{ src: '01-menu-configuracion', w: 399, h: 876, alt: 'Menú Más de Instagram abierto, con Configuración resaltada.' }],
  },
  {
    title: 'Entra en Cuenta de Meta',
    text: 'Es la primera opción de la columna, en el apartado Tu cuenta.',
    shots: [{ src: '02-cuenta-de-meta', w: 419, h: 638, alt: 'Columna de Configuración con la opción Cuenta de Meta resaltada.' }],
  },
  {
    title: 'Ve a Exportar tu información',
    text: 'En la columna de la izquierda elige Tu información y permisos, y a la derecha pulsa Exportar tu información.',
    shots: [
      {
        src: '03-exportar-tu-informacion', w: 1000, h: 596,
        alt: 'Cuenta de Meta con Tu información y permisos seleccionado y la opción Exportar tu información resaltada.',
      },
    ],
  },
];

// Sin capturas: las que hay son de la versión de escritorio.
const PHONE_START = [
  {
    title: 'Abre el menú de tu perfil',
    text: 'En la app de Instagram, toca tu foto, abajo a la derecha, y después el menú de tres líneas, arriba a la derecha.',
    shots: [],
  },
  {
    title: 'Entra en Cuenta de Meta',
    text: 'Está al principio de la lista. En algunas versiones de la app se llama Centro de cuentas.',
    shots: [],
  },
  {
    title: 'Ve a Exportar tu información',
    text: 'Toca Tu información y permisos y después Exportar tu información.',
    shots: [],
  },
];

const EXPORT_STEPS = [
  {
    title: 'Pulsa Crear exportación',
    shots: [{ src: '04-crear-exportacion', w: 603, h: 412, alt: 'Ventana Exportar tu información con el botón Crear exportación resaltado.' }],
  },
  {
    title: 'Elige tu perfil de Instagram',
    text: 'Si tienes varias cuentas de Meta conectadas, aparecerán todas; elige la de Instagram que quieres analizar.',
    shots: [{ src: '05-elegir-instagram', w: 604, h: 500, alt: 'Lista de perfiles con el de Instagram resaltado; los nombres están tapados.' }],
  },
  {
    title: 'Elige Exportar al dispositivo',
    shots: [{ src: '06-exportar-al-dispositivo', w: 603, h: 379, alt: 'Opciones de destino con Exportar al dispositivo resaltada.' }],
  },
  {
    title: 'Cambia el intervalo a Desde el principio',
    text: 'En la pantalla de confirmación, abre Intervalo de fechas, marca Desde el principio y pulsa Guardar.',
    important: true,
    shots: [{ src: '07-desde-el-principio', w: 604, h: 816, alt: 'Lista de intervalos de fechas con Desde el principio marcado y resaltado.' }],
  },
  {
    title: 'Revisa y pulsa Iniciar exportación',
    text: 'Comprueba que Intervalo de fechas diga Desde el principio. El formato puede ser HTML o JSON: los dos funcionan.',
    tip: 'En Personalizar información puedes dejar marcado solo Seguidores y seguidos. Sin fotos ni mensajes, el archivo pasa de cientos de MB a menos de 1 MB y llega antes.',
    shots: [
      {
        src: '08-confirmar-exportacion', w: 602, h: 883,
        alt: 'Pantalla Confirma la exportación con Intervalo de fechas en Desde el principio y el botón Iniciar exportación resaltados.',
      },
    ],
  },
  {
    title: 'Espera el aviso de Instagram',
    text: 'La exportación aparece como Solicitada mientras se prepara. Puede tardar desde minutos hasta horas; Instagram te avisará con una notificación.',
    shots: [{ src: '09-esperar', w: 603, h: 623, alt: 'Ventana Exportar tu información con la exportación en estado Solicitados.' }],
  },
  {
    title: 'Descarga el .zip',
    text: 'Vuelve a Exportar tu información y pulsa Descargar en la exportación disponible, y otra vez Descargar en la ventana siguiente. Instagram puede pedirte tu contraseña. Tienes 4 días antes de que caduque.',
    shots: [
      { src: '10-descarga-disponible', w: 604, h: 663, alt: 'Exportación disponible con el botón Descargar resaltado.' },
      { src: '11-descargar-archivo', w: 602, h: 263, alt: 'Ventana Descarga tus archivos con el botón Descargar resaltado.' },
    ],
  },
];

const UPLOAD_TEXT = 'Sin descomprimirlo. El archivo se lee en tu navegador y no sale de tu dispositivo.';

const GUIDES = {
  phone: [
    ...PHONE_START,
    ...EXPORT_STEPS,
    {
      title: 'Súbelo aquí',
      text: `${UPLOAD_TEXT} Al elegirlo, búscalo en la carpeta Descargas; en iPhone está dentro de la app Archivos.`,
      shots: [],
      upload: true,
    },
  ],
  desktop: [...DESKTOP_START, ...EXPORT_STEPS, { title: 'Súbelo aquí', text: UPLOAD_TEXT, shots: [], upload: true }],
};

const DEVICES = [
  { id: 'phone', label: 'En el móvil' },
  { id: 'desktop', label: 'En una computadora' },
];

export function GuideScreen({ onBack }) {
  const headingRef = useRef(null);
  const [device, setDevice] = useState(() => (window.matchMedia('(max-width: 767px)').matches ? 'phone' : 'desktop'));
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <div className="screen">
      <div>
        <Button variant="ghost" icon="back" onClick={onBack} className="back">
          Volver
        </Button>
      </div>

      <header className="guide-head">
        <h1 className="guide-head__title" ref={headingRef} tabIndex={-1}>
          Cómo descargar tu información de Instagram
        </h1>
        <p className="guide-head__lead">
          Instagram tarda un rato en preparar el archivo, así que puedes pedirlo ahora y volver cuando te avise.
        </p>
      </header>

      <Tabs label="Dispositivo" tabs={DEVICES} selected={device} onSelect={setDevice}>
        <ol className="guide">
          {GUIDES[device].map((step) => (
            <li key={step.title} className={`guide__step${step.important ? ' guide__step--important' : ''}`}>
              <div className="guide__text">
                <h2 className="guide__title">{step.title}</h2>
                {step.text && <p>{step.text}</p>}
                {step.important && (
                  <Alert tone="warning" title="El paso que más importa">
                    Viene marcado Último año. Con ese intervalo el export puede dejar fuera a quien te sigue desde hace más tiempo, y lo verías aquí
                    como alguien que no te sigue de vuelta.
                  </Alert>
                )}
                {step.tip && <Alert tone="info" title="Para que pese menos">{step.tip}</Alert>}
                {step.upload && (
                  <div>
                    <Button variant="primary" icon="upload" onClick={onBack}>
                      Subir mi .zip
                    </Button>
                  </div>
                )}
              </div>
              {step.shots.length > 0 && (
                <div className="guide__shots">
                  {step.shots.map((shot) => (
                    <a key={shot.src} className="guide__zoom" href={`/guia/${shot.src}.webp`} target="_blank" rel="noopener">
                      <img
                        className="guide__shot"
                        src={`/guia/${shot.src}.webp`}
                        width={Math.round(shot.w * DISPLAY_SCALE)}
                        height={Math.round(shot.h * DISPLAY_SCALE)}
                        alt={shot.alt}
                        loading="lazy"
                        decoding="async"
                      />
                      <span className="visually-hidden"> (abre la captura a tamaño completo)</span>
                    </a>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ol>
      </Tabs>
    </div>
  );
}
