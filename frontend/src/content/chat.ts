import type { EmoticonName } from '../components/Emoticon/Emoticon.tsx'
import { pickJoke } from './jokes.ts'

export type Author = 'Mayleth' | 'El pato' | 'Tú'

export type Reply = {
  text: string
  emoticon?: EmoticonName
  showsContact?: boolean
}

export type ChatMessage = Reply & { author: Author }

export type QuickReply = {
  label: string
  question: string
  answer: () => Reply
}

export type Persona = {
  id: string
  name: string
  status: string
  away: boolean
  author: Exclude<Author, 'Tú'>
  title: string
  greeting: Reply
  replies: QuickReply[]
}

export const PROFILE = {
  name: 'Mayleth ~ backend lover <3',
  mood: '📖 Leyendo: un libro de fantasía',
}

export const CV_FILES = [
  { label: 'CV en español', lang: 'es', href: '/cv/CV_Desarrolladora_Java_Mayleth_Carrascal.pdf' },
  { label: 'CV in English', lang: 'en', href: '/cv/CV_Java_Developer_Mayleth_Carrascal.pdf' },
]

export const CONTACT_EMAIL = 'mayleth9609@gmail.com'

const says = (text: string, emoticon?: EmoticonName) => () => ({ text, emoticon })

const WHO_ARE_YOU: QuickReply = {
  label: '¿Quién eres?',
  question: '¿quién eres?',
  answer: says(
    'de pequeña destapaba las CPU para ver qué había dentro (sí, ya tengo una edad xd). Vengo de la psicología, que me sigue apasionando, pero la curiosidad por programar pudo más: empecé por mi cuenta, luego hice un bootcamp… y aquí estoy, disfrutándolo muchísimo ✨',
  ),
}

const LETS_TALK: QuickReply = {
  label: '¿Hablamos?',
  question: '¿hablamos?',
  answer: () => ({ text: 'claroo!! como prefieras:', emoticon: 'smile', showsContact: true }),
}

export const EMOTICON_REPLIES = {
  smile: 'jajaja',
  wink: 'jejeje, veo que vas pillando el rollo xd',
  heart: '¿lo has sentido? así late Document Heartbeat ❤️',
  duck: '¡cuac! ese es mi favorito',
  bomb: 'uy uy uy… el Buscabugs aún está en obras. Vuelve pronto',
} satisfies Partial<Record<EmoticonName, string>>

export type ChatEmoticon = keyof typeof EMOTICON_REPLIES

export const BUZZ_NOTICES = {
  sent: 'Has enviado un zumbido. A Mayleth le ha llegado un aviso al correo.',
  'rate-limited': 'Ya has mandado muchos zumbidos. Mayleth ya se ha enterado, prueba más tarde xd',
  failed: 'El zumbido no ha podido salir. Prueba otra vez en un momento.',
}

export const WELCOME: ChatMessage[] = [
  {
    author: 'Mayleth',
    text: 'holaaa!! bienvenid@ a mi portfolio ✨ soy Mayleth, desarrolladora backend con Java',
    emoticon: 'smile',
  },
  {
    author: 'Mayleth',
    text: 'elige quién eres en «¿Quién eres tú?» y te cuento lo que te interesa. O mándame un zumbido, que me llega de verdad xd',
    emoticon: 'wink',
  },
]

export const GENERAL_REPLIES: QuickReply[] = [WHO_ARE_YOU, LETS_TALK]

export const PERSONAS: Persona[] = [
  {
    id: 'recruiter',
    name: 'Soy reclutador/a',
    status: 'Leyendo este portfolio',
    away: false,
    author: 'Mayleth',
    title: 'Conversación con Mayleth · modo reclutador/a',
    greeting: {
      text: 'hola!! gracias por pasarte. Te cuento lo importante en un momento',
      emoticon: 'smile',
    },
    replies: [
      WHO_ARE_YOU,
      {
        label: '¿Me pasas tu CV?',
        question: '¿me pasas tu CV?',
        answer: says(
          'claro!! lo tienes arriba, en «CV en español» o «CV in English». Se descarga directamente ✨',
          'smile',
        ),
      },
      {
        label: '¿Qué buscas?',
        question: '¿qué buscas?',
        answer: says(
          'mi primer puesto como desarrolladora Java, mejor en remoto (aunque híbrido o presencial también me van). Tengo muchísima iniciativa y ganas de aprender de gente senior. Y si lo que construimos ayuda a la gente, y encima nos divertimos, ya es el combo perfecto',
        ),
      },
      {
        label: '¿Por qué Java?',
        question: '¿por qué Java?',
        answer: says(
          'porque no se deja nada en el tintero: sabes qué tipo tiene todo y qué devuelve cada cosa. Sí, es verboso… y me encanta igual xd',
        ),
      },
      {
        label: '¿Cómo trabajas en equipo?',
        question: '¿cómo trabajas en equipo?',
        answer: says(
          'me encanta trabajar en equipo. Soy de escuchar mucho y de interesarme por la otra persona, no solo por su código. La psicología no se va nunca jajaja',
          'smile',
        ),
      },
      {
        label: '¿Qué haces mientras buscas trabajo?',
        question: '¿qué haces mientras buscas trabajo?',
        answer: says(
          'programar muchísimo (este portfolio es la prueba xd) y meterme en la comunidad tech: ayudo a organizar el VLCTechFest y me encanta ir al Merendojo. Me gusta que las comunidades sean abiertas, igual que el open source',
          'wink',
        ),
      },
      LETS_TALK,
    ],
  },
  {
    id: 'dev',
    name: 'Soy dev',
    status: 'Buscando el código',
    away: false,
    author: 'Mayleth',
    title: 'Conversación con Mayleth · modo dev',
    greeting: {
      text: 'ey!! otra persona dev, qué bien. Pregunta lo que quieras de cómo está hecho esto',
      emoticon: 'smile',
    },
    replies: [
      {
        label: '¿Qué te gusta del backend?',
        question: '¿qué te gusta del backend?',
        answer: says(
          'que todo tiene un orden y una lógica precisa. Entender internet por dentro y ver cómo algo que empezó siendo una línea acaba siendo mil xd',
        ),
      },
      {
        label: '¿Cómo está hecho esto?',
        question: '¿cómo está hecho esto?',
        answer: says(
          'contract-first con OpenAPI, un monolito modular con Spring Modulith y tests contra un PostgreSQL real. Y mi obsesión: que el código se lea como un libro',
          'smile',
        ),
      },
      {
        label: '¿Cómo te concentras?',
        question: '¿cómo te concentras?',
        answer: says(
          'música o un podcast de fondo y pipas o patatas fritas a mano. Y si algo no lo entiendo, pseudocódigo en papel 👀',
        ),
      },
      {
        label: '¿Dónde está el código?',
        question: '¿dónde está el código?',
        answer: says(
          'en GitHub: may-leth/maylethos. Todo público, hasta los commits de madrugada',
          'wink',
        ),
      },
      {
        label: '¿Algún secreto?',
        question: '¿algún secreto?',
        answer: says(
          'abre el Símbolo del sistema del escritorio y escribe dir /a. No digas que te lo he dicho',
          'duck',
        ),
      },
      LETS_TALK,
    ],
  },
  {
    id: 'duck',
    name: 'El pato',
    status: 'Flotando por ahí',
    away: true,
    author: 'El pato',
    title: 'Conversación con el pato',
    greeting: { text: '¡cuac!', emoticon: 'duck' },
    replies: [
      {
        label: '¿Quién eres?',
        question: '¿quién eres?',
        answer: says(
          'soy el pato de los pendientes de la suerte de Mayleth. Ella me cuenta sus bugs y yo solo digo cuac',
          'duck',
        ),
      },
      {
        label: '¿Y cuando no programa?',
        question: '¿y cuando no programa?',
        answer: says(
          'lee fantasía (muchísima), juega a videojuegos, ve anime y va a todos los eventos tech que puede. Y se ríe. Siempre se ríe, hasta de los bugs',
        ),
      },
      {
        label: 'Cuéntame algo',
        question: 'cuéntame algo',
        answer: () => ({ text: pickJoke('es') }),
      },
    ],
  },
]
