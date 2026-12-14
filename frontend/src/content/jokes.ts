import type { Language } from '../i18n/LanguageContext.ts'

export const JOKES: Record<Language, string[]> = {
  es: [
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
  ],
  en: [
    'Works on my machine (and on Render).',
    'Booted in 43.8 s thanks to CDS.',
    'No deploys were harmed on a Friday.',
    'Compiled with zero warnings (finally).',
    'I’m a rubber duck: tell me your bug out loud and watch it fix itself.',
    'Mayleth tells me her bugs and all I say is quack. Works every time.',
    'I’m not an AI, I’m a duck. I do hallucinate a little, though.',
    'No ducks were replaced by AI in the making of this website.',
    '99 little bugs in the code. Take one down, patch it around… 127 little bugs in the code.',
    'There are two hard things in computer science: cache invalidation, naming things and off-by-one errors.',
    'There are 10 types of people: those who understand binary and those who don’t.',
    'It doesn’t compile? Time to read the error message. No, seriously, read it.',
    'My favourite part of Mayleth’s code: the tests. There are more of them than ducks.',
    'I’m an intern: I get paid in breadcrumbs.',
  ],
}

export function pickJoke(language: Language, random: () => number = Math.random) {
  const jokes = JOKES[language]
  return jokes[Math.floor(random() * jokes.length)]
}
