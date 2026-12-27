const Icono = ({ d, tamano = 20, trazo = 2 }) => (
  <svg
    aria-hidden="true"
    width={tamano}
    height={tamano}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={trazo}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d={d} />
  </svg>
);

export const Corazon = (props) => (
  <Icono
    {...props}
    d="M21 8.25c0 6.075-9 11.25-9 11.25s-9-5.175-9-11.25a5.25 5.25 0 0 1 9-3.71 5.25 5.25 0 0 1 9 3.71Z"
  />
);
export const Izquierda = (props) => <Icono {...props} d="M15 5l-7 7 7 7" />;
export const Derecha = (props) => <Icono {...props} d="M9 5l7 7-7 7" />;
export const Cruz = (props) => <Icono {...props} d="M6 6l12 12M18 6L6 18" />;
export const Campana = (props) => (
  <Icono {...props} d="M6 16V10a6 6 0 0 1 12 0v6l2 2H4zM10 21h4" />
);
export const Lupa = (props) => (
  <Icono {...props} d="M20 20l-4.2-4.2M10.8 18a7.2 7.2 0 1 0 0-14.4 7.2 7.2 0 0 0 0 14.4z" />
);
export const Puntos = (props) => <Icono {...props} d="M5 12h.01M12 12h.01M19 12h.01" />;
export const Globo = (props) => <Icono {...props} d="M4 5h16v11h-9l-5 4v-4H4z" />;

export const Torii = () => (
  <svg viewBox="0 0 200 160" aria-hidden="true" fill="currentColor">
    <path d="M2 24Q100 6 198 24L192 38Q100 24 8 38Z" />
    <path d="M14 38h172v9H14zM28 64h144v9H28zM94 47h12v17H94zM38 47h16l3 113H35zM146 47h16l3 113h-22z" />
  </svg>
);
