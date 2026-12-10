export const JOKES = [
  'Funciona en mi máquina (y en Render).',
  'Arrancado en 43,8 s gracias a CDS.',
  'Ningún deploy se hizo en viernes.',
  'Compilado sin warnings (por fin).',
  'Soy un pato de goma: cuéntame tu bug en voz alta y verás cómo se arregla solo.',
  'Mayleth me cuenta sus bugs y yo solo digo cuac. Funciona.',
  'No soy una IA, soy un pato. Aunque yo también alucino un poco.',
  'Ningún pato fue sustituido por una IA durante el desarrollo de esta web.',
  '99 bugs en el código. Arreglas uno… 127 bugs en el código.',
  'Las dos cosas más difíciles en programación: poner nombres, invalidar la caché y los errores por uno.',
  'Hay 10 tipos de personas: las que entienden binario y las que no.',
  '¿Que no compila? Pues habrá que leer el error. No, en serio, léelo.',
  'Mi parte favorita del código de Mayleth: los tests. Hay más que patos.',
  'Estoy de prácticas: cobro en migas de pan.',
]

export function pickJoke(random: () => number = Math.random) {
  return JOKES[Math.floor(random() * JOKES.length)]
}
