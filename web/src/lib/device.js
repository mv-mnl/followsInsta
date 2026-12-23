// Pantalla táctil como puntero principal: no se puede arrastrar un archivo y abrir pestañas en tanda es incómodo.
export const isTouch = () => window.matchMedia('(pointer: coarse)').matches;
