// Textos legales. Deben describir lo que la página hace DE VERDAD: si cambias qué se guarda, qué se
// envía o qué scripts se cargan, actualiza estos textos, sube la versión y cambia la fecha.
// Los [COMPLETAR: …] son datos que debe aportar el responsable; se resaltan en pantalla a propósito.
import { Link } from '../lib/router.jsx';
import { StoredData } from '../features/StoredData.jsx';

export const UPDATED = '28 de diciembre de 2026';
export const VERSION = '1.2';

function Todo({ children }) {
  return <mark className="legal__todo">[COMPLETAR: {children}]</mark>;
}

// En móvil cada fila se apila como una ficha (CSS); los roles explícitos conservan la semántica de
// tabla aunque el CSS cambie su display, y data-label pone el encabezado delante de cada celda.
function Table({ label, head, rows }) {
  return (
    <table className="legal-table" role="table" aria-label={label}>
      <thead role="rowgroup">
        <tr role="row">
          {head.map((h) => (
            <th key={h} scope="col" role="columnheader">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody role="rowgroup">
        {rows.map((row, i) => (
          <tr key={i} role="row">
            {row.map((cell, j) =>
              j === 0 ? (
                <th key={j} scope="row" role="rowheader">
                  {cell}
                </th>
              ) : (
                <td key={j} role="cell" data-label={head[j]}>
                  {cell}
                </td>
              ),
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Contact() {
  return (
    <ul>
      <li>
        Responsable: <Todo>nombre completo</Todo>, persona natural.
      </li>
      <li>
        Domicilio: <Todo>dirección en El Salvador</Todo>.
      </li>
      <li>
        Correo de contacto y de privacidad: <Todo>correo</Todo>.
      </li>
      <li>
        Teléfono: <Todo>teléfono</Todo>.
      </li>
      <li>
        Sitio: followinsta.manuelmv.net <Todo>confirmar el dominio definitivo</Todo>.
      </li>
    </ul>
  );
}

const privacy = {
  path: '/privacidad',
  title: 'Política de privacidad',
  lead: 'Esta página analiza tu archivo de Instagram dentro de tu propio navegador. El archivo no se envía a ningún servidor: el responsable del sitio no lo recibe, no lo ve y no lo guarda.',
  sections: [
    {
      id: 'responsable',
      title: 'Quién es el responsable',
      body: () => (
        <>
          <Contact />
          <p>
            El sitio funciona en un servidor propio ubicado en El Salvador. Las visitas llegan a él a través de Cloudflare, Inc. (101 Townsend
            St., San Francisco, CA 94107, Estados Unidos; privacyquestions@cloudflare.com), que hace de intermediario entre tu navegador y el
            servidor (encargado). Cloudflare recibe los datos técnicos de la visita, pero no tu .zip ni tus resultados, que no salen de tu
            navegador.
          </p>
        </>
      ),
    },
    {
      id: 'datos',
      title: 'Qué datos se usan y dónde',
      body: () => (
        <>
          <Table
            label="Datos que se usan"
            head={['Dato', 'Dónde se procesa', '¿Lo recibe el responsable?', 'Para qué', 'Cuánto tiempo']}
            rows={[
              [
                'Contenido de tu .zip: nombres de usuario de quienes te siguen, a quienes sigues, solicitudes pendientes y cuentas que dejaste de seguir, con las fechas del archivo',
                'En tu navegador, en memoria',
                'No',
                'Calcular y mostrarte el resultado',
                'Hasta que cierres o recargues la página',
              ],
              [
                'Historial de análisis, solo si marcas «Recordar este resultado» o pulsas «Guardar este resultado»',
                'En el almacenamiento local de tu navegador',
                'No',
                'Comparar con tu próximo análisis',
                'Hasta que lo borres; como máximo los 10 últimos',
              ],
              [
                'Dirección IP, fecha y hora, página pedida y datos técnicos del navegador',
                'En la red de Cloudflare y en el servidor del sitio',
                'Sí, solo para responder a tu navegador',
                'Enviarte los archivos de la página y proteger el sitio de ataques',
                'El servidor del sitio no los guarda: su registro de visitas está desactivado. Cloudflare los conserva según su propia política de privacidad',
              ],
            ]}
          />
          <p>
            Del .zip solo se abren los archivos de seguidores, seguidos, solicitudes pendientes y cuentas que dejaste de seguir. Mensajes, fotos
            y el resto del contenido no se leen.
          </p>
          <p>
            Ese archivo contiene nombres de usuario de otras personas: las cuentas que te siguen o que sigues. Se procesan solo en tu navegador
            para mostrártelos, y este sitio no los recibe ni los comparte.
          </p>
          <p>
            El sitio no pide nombre, correo, teléfono ni edad, ni datos sensibles de ningún tipo. No tiene cuentas de usuario, formularios de
            contacto ni base de datos de usuarios, así que tampoco hay respaldos ni sitios de contingencia con datos personales.
          </p>
        </>
      ),
    },
    {
      id: 'finalidades',
      title: 'Para qué se usan y con qué base legal',
      body: () => (
        <>
          <p>
            Esta política sigue la Ley para la Protección de Datos Personales de El Salvador (Decreto Legislativo n.º 144 de 2024, reformado
            por el Decreto Legislativo n.º 659 de 2026). Los artículos que se citan son de esa ley.
          </p>
          <ul>
          <li>
            Mostrarte la página. Tu navegador necesita enviar su dirección IP para recibirla. Base legal: el interés legítimo del responsable en
            que el sitio funcione (artículo 5, literal g, número 6).
          </li>
          <li>
            Guardar tu historial en tu navegador. Base legal: tu consentimiento (artículo 5, literal g, número 1), que das al marcar la casilla
            «Recordar este resultado» o al pulsar «Guardar este resultado». La casilla viene desmarcada y puedes retirar tu consentimiento cuando quieras.
          </li>
          <li>
            Analizar tu .zip. Lo hace tu propio navegador cuando eliges el archivo; el responsable no tiene acceso a esos datos.
          </li>
          </ul>
        </>
      ),
    },
    {
      id: 'destinatarios',
      title: 'Con quién se comparten',
      body: () => (
        <>
          <p>
            Tu .zip, tus resultados y tu historial, con nadie: no salen de tu navegador. No se vende ningún dato, y el sitio no usa servicios
            de analítica, publicidad, fuentes ni scripts de terceros.
          </p>
          <p>
            Los datos técnicos de tu visita (dirección IP, fecha y hora, página pedida y datos del navegador) pasan por Cloudflare, que tiene
            servidores en varios países, incluido Estados Unidos. Eso supone una transferencia internacional de esos datos.{' '}
            <Todo>revisar con un abogado la base legal y los requisitos de esta transferencia</Todo>
          </p>
          <p>
            Si pulsas un nombre de usuario se abre instagram.com, que aplica su propia política de privacidad. El sitio pide a tu navegador que no
            le indique a Instagram desde qué página llegas.
          </p>
        </>
      ),
    },
    {
      id: 'seguridad',
      title: 'Cómo se protegen',
      body: () => (
        <>
          <ul>
            <li>
              El servidor envía una política de seguridad (Content-Security-Policy) que prohíbe a la página hacer peticiones de red desde su
              código, cargar recursos de otros sitios y enviar formularios. La página no envía tu archivo a ningún sitio, y el navegador
              bloquearía cualquier intento de hacerlo por esas vías.
            </li>
            <li>Todo el código, las fuentes y las imágenes se sirven desde el dominio del propio sitio, a través de Cloudflare.</li>
            <li>No hay contraseñas, cuentas ni bases de datos de usuarios que puedan filtrarse.</li>
            <li>
              Conexión cifrada: <Todo>confirmar que el sitio se sirve solo por HTTPS antes de publicar esta frase</Todo>
            </li>
          </ul>
          <p>
            Ten en cuenta que cualquier persona que use tu navegador puede ver el historial guardado. En una computadora compartida, no
            guardes el resultado o borra el historial al terminar.
          </p>
          <p>
            Si ocurriera una vulneración de seguridad que afectara datos personales, el responsable la notificará a la Agencia de Ciberseguridad
            del Estado, a la Fiscalía General de la República y a las personas afectadas en un máximo de 72 horas, como exige el artículo 25.
          </p>
        </>
      ),
    },
    {
      id: 'derechos',
      title: 'Tus derechos',
      body: () => (
        <>
          <p>La ley te reconoce estos derechos sobre tus datos personales (derechos ARCO-POL, artículos 6 a 14):</p>
          <ul>
            <li>Acceso: saber qué datos tuyos se tratan.</li>
            <li>Rectificación: corregir datos inexactos o incompletos.</li>
            <li>Cancelación: pedir que se eliminen.</li>
            <li>Oposición: pedir que dejen de tratarse.</li>
            <li>Portabilidad: recibirlos en un formato de uso común para llevarlos a otro sitio.</li>
            <li>Olvido: pedir que se supriman de internet y de los buscadores cuando corresponda.</li>
            <li>Limitación: pedir que se restrinja su uso mientras se resuelve una reclamación.</li>
          </ul>
          <p>
            Como los datos de tu análisis están solo en tu navegador, puedes ejercer la mayoría de estos derechos tú mismo: verlos en «Tus
            análisis anteriores», descargar cada lista en .txt y borrarlos desde la portada o desde{' '}
            <Link to="/cookies#datos-guardados">Cookies y datos guardados</Link>.
          </p>
          <p>
            También puedes escribir a <Todo>correo</Todo>. Indica tu nombre, un medio para responderte, el derecho que quieres ejercer y los
            datos a los que se refiere, y adjunta un documento que acredite tu identidad (artículo 18). La respuesta llegará en un máximo de 20
            días hábiles, ampliables otros 20 por causa justificada (artículo 20). Si falta algún dato, se te pedirá una sola vez y tendrás 10
            días hábiles para completarlo. Es gratis (artículo 23). Como el responsable no guarda datos de quienes usan el sitio, lo normal es
            que la respuesta sea que no tiene datos tuyos.
          </p>
          <p>
            Si no recibes respuesta o no estás de acuerdo con ella, puedes presentar una denuncia ante la Agencia de Ciberseguridad del Estado,
            la entidad que supervisa esta ley (artículos 9, 31 y 50).
          </p>
        </>
      ),
    },
    {
      id: 'consentimiento',
      title: 'Cómo retirar tu consentimiento',
      body: () => (
        <p>
          Deja sin marcar la casilla «Recordar este resultado», no pulses «Guardar este resultado» y no se guardará nada más. Para borrar lo que ya se guardó, usa «Borrar
          historial» en la portada o el botón de <Link to="/cookies#datos-guardados">Cookies y datos guardados</Link>: se borra al momento,
          sin costo y sin tener que escribir a nadie.
        </p>
      ),
    },
    {
      id: 'menores',
      title: 'Menores de edad',
      body: () => (
        <p>
          El sitio no pide la edad ni datos de contacto a nadie. Si eres menor de edad, usa la página con tu madre, padre o tutor; también ellos
          pueden borrar el historial guardado en cualquier momento.
        </p>
      ),
    },
    {
      id: 'cambios',
      title: 'Cambios en esta política',
      body: () => (
        <p>
          Cada versión se publica en esta página con su número y su fecha. Si un cambio afecta a cómo se tratan tus datos, por ejemplo si se
          añadiera publicidad, se avisará en la portada antes de aplicarlo y se pedirá tu consentimiento cuando la ley lo exija.
        </p>
      ),
    },
  ],
};

const cookies = {
  path: '/cookies',
  title: 'Cookies y datos guardados',
  lead: 'Este sitio no usa cookies, ni propias ni de terceros. Tampoco carga analítica, publicidad ni píxeles de seguimiento.',
  sections: [
    {
      id: 'que-se-guarda',
      title: 'Lo único que puede guardarse',
      body: () => (
        <>
          <Table
            label="Datos guardados en el navegador"
            head={['Nombre', 'Tipo', 'Proveedor', 'Finalidad', 'Duración', 'Cuándo se crea']}
            rows={[
              [
                'followsinsta:v1',
                'Almacenamiento local (localStorage)',
                'Este sitio',
                'Guardar tus análisis para compararlos con el próximo: listas de usuarios, fechas y un identificador aleatorio que no sale del navegador',
                'Hasta que lo borres; como máximo los 10 últimos análisis',
                'Solo si marcas «Recordar este resultado» antes de analizar o pulsas «Guardar este resultado» después',
              ],
            ]}
          />
          <p>
            Si no haces ninguna de las dos cosas, el sitio no guarda nada en tu navegador. Como no hay cookies ni se guarda nada sin que lo pidas, el sitio no
            muestra un aviso de cookies.
          </p>
        </>
      ),
    },
    {
      id: 'datos-guardados',
      title: 'Ver o borrar tus datos guardados',
      body: (ctx) => (
        <>
          <StoredData history={ctx.history} onClearHistory={ctx.onClearHistory} />
          <p>
            También puedes borrarlos desde la configuración de tu navegador, eliminando los datos de este sitio. En modo incógnito se borran
            solos al cerrar la ventana.
          </p>
        </>
      ),
    },
    {
      id: 'cambios',
      title: 'Si esto cambia',
      body: () => (
        <p>
          Si en el futuro se añadiera algo que use cookies o scripts de terceros, como publicidad, esta página se actualizará antes y no se
          cargarán hasta que des tu permiso. Más detalles en la <Link to="/privacidad">política de privacidad</Link>.
        </p>
      ),
    },
  ],
};

const terms = {
  path: '/terminos',
  title: 'Términos y condiciones',
  lead: 'Condiciones para usar este sitio. Usarlo implica aceptarlas; si no estás de acuerdo, no lo uses.',
  sections: [
    {
      id: 'quien',
      title: 'Quién ofrece el sitio',
      body: () => <Contact />,
    },
    {
      id: 'servicio',
      title: 'Qué ofrece',
      body: () => (
        <p>
          Una herramienta gratuita que analiza el archivo que Instagram te permite descargar y te muestra quién no te sigue de vuelta, quién te
          sigue sin que lo sigas y qué solicitudes siguen pendientes. No necesitas cuenta. El análisis se hace en tu navegador, como explica la{' '}
          <Link to="/privacidad">política de privacidad</Link>.
        </p>
      ),
    },
    {
      id: 'uso',
      title: 'Uso permitido',
      body: () => (
        <ul>
          <li>Usa la herramienta con el archivo de tu propia cuenta de Instagram.</li>
          <li>No intentes dañar el sitio, saturarlo ni acceder a partes que no son públicas.</li>
          <li>Respeta la privacidad de las personas que aparecen en tus listas.</li>
        </ul>
      ),
    },
    {
      id: 'resultados',
      title: 'Alcance de los resultados',
      body: () => (
        <p>
          Los resultados dependen del archivo que entrega Instagram. Pueden estar incompletos, por ejemplo si se pidió con un intervalo distinto
          de «Desde el principio» o si Instagram cambia el formato del archivo. El sitio se ofrece tal cual, sin garantía de exactitud ni de
          disponibilidad continua. Las decisiones que tomes con los resultados, como dejar de seguir a alguien, son tuyas.
        </p>
      ),
    },
    {
      id: 'propiedad',
      title: 'Propiedad intelectual',
      body: () => (
        <>
          <p>
            El código, el diseño y los textos del sitio pertenecen a <Todo>titular de los derechos</Todo>. <Todo>licencia: por ejemplo «todos
            los derechos reservados» o una licencia libre</Todo>
          </p>
          <p>
            Instagram y Meta son marcas de sus respectivos titulares. Este sitio es independiente y no tiene relación con Instagram ni con Meta.
            Las capturas de la guía muestran la interfaz de Instagram solo para explicar cómo descargar tu información.
          </p>
        </>
      ),
    },
    {
      id: 'enlaces',
      title: 'Enlaces a otros sitios',
      body: () => <p>Los enlaces a perfiles abren instagram.com, que tiene sus propias condiciones y su propia política de privacidad.</p>,
    },
    {
      id: 'precio',
      title: 'Precio y publicidad',
      body: () => (
        <p>
          El sitio es gratuito y no vende productos ni servicios. Actualmente no muestra publicidad. Si se añadiera, se actualizarán estos
          términos y la <Link to="/cookies">página de cookies</Link> antes de activarla.
        </p>
      ),
    },
    {
      id: 'cambios',
      title: 'Cambios y disponibilidad',
      body: () => (
        <p>
          Estos términos pueden cambiar; cada versión se publica en esta página con su número y su fecha. El sitio puede modificarse o dejar de
          estar disponible en cualquier momento.
        </p>
      ),
    },
    {
      id: 'ley',
      title: 'Ley aplicable',
      body: () => (
        <p>
          Estos términos se rigen por las leyes de El Salvador. Para cualquier controversia serán competentes <Todo>tribunales competentes,
          revisar con un abogado</Todo>. Nada de lo anterior limita los derechos que te reconozcan la Ley de Protección al Consumidor u otras
          leyes.
        </p>
      ),
    },
  ],
};

export const DOCUMENTS = Object.fromEntries([privacy, cookies, terms].map((doc) => [doc.path, doc]));

export const FOOTER_LINKS = [
  { to: '/privacidad', label: 'Privacidad' },
  { to: '/cookies', label: 'Cookies y datos guardados' },
  { to: '/terminos', label: 'Términos' },
  { to: '/cookies#datos-guardados', label: 'Borrar mis datos guardados' },
];
