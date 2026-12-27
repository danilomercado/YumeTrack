const LARGO_MAXIMO = 11;

// En el lomo entran pocas letras: si no entra, se corta en el primer espacio,
// guion, ～ o ： y se dejan 11 caracteres.
export default function textoLomo(texto) {
  if (texto.length <= LARGO_MAXIMO) return texto;
  return texto.split(/[\s\-～：]/)[0].slice(0, LARGO_MAXIMO);
}
