// Campo con su etiqueta, como en el diseño: el input va adentro del label.
const Campo = ({ etiqueta, ...input }) => (
  <label>
    {etiqueta}
    <input {...input} />
  </label>
);

export default Campo;
