import type { EmoticonName } from '../components/Emoticon/Emoticon.tsx'
import type { Language } from '../i18n/LanguageContext.ts'
import { pickJoke } from './jokes.ts'

export type Speaker = 'mayleth' | 'duck' | 'visitor'

export type ChatEmoticon = 'smile' | 'wink' | 'heart' | 'duck' | 'bomb'

export type Reply = {
  text: string
  emoticon?: EmoticonName
  showsContact?: boolean
  showsGame?: boolean
}

export type ChatMessage = Reply & { author: Speaker }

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
  author: Exclude<Speaker, 'visitor'>
  title: string
  greeting: Reply
  replies: QuickReply[]
}

export type ChatContent = {
  names: Record<Speaker, string>
  mood: string
  ui: {
    contacts: string
    available: string
    chooseWho: string
    offline: string
    offlineContact: string
    title: string
    buzz: string
    emoticons: string
    replies: string
    says: string
    writeTo: string
    orLeaveMessage: string
    openContact: string
    heartbeat: string
    playBugsweeper: string
  }
  welcome: ChatMessage[]
  generalReplies: QuickReply[]
  personas: Persona[]
  emoticonReplies: Record<ChatEmoticon, string>
  buzzNotices: Record<'sent' | 'rate-limited' | 'failed', string>
}

export const PROFILE_NAME = 'Mayleth ~ backend lover <3'

export const CV_FILES = [
  { label: 'CV en español', lang: 'es', href: '/cv/CV_Desarrolladora_Java_Mayleth_Carrascal.pdf' },
  { label: 'CV in English', lang: 'en', href: '/cv/CV_Java_Developer_Mayleth_Carrascal.pdf' },
]

export const CONTACT_EMAIL = 'mayleth9609@gmail.com'

export const CHAT_EMOTICONS: ChatEmoticon[] = ['smile', 'wink', 'heart', 'duck', 'bomb']

const says = (text: string, emoticon?: EmoticonName) => () => ({ text, emoticon })

const ES_WHO_ARE_YOU: QuickReply = {
  label: '¿Quién eres?',
  question: '¿quién eres?',
  answer: says(
    'de pequeña destapaba las CPU para ver qué había dentro (sí, ya tengo una edad xd). Vengo de la psicología, que me sigue apasionando, pero la curiosidad por programar pudo más: empecé por mi cuenta, luego hice un bootcamp… y aquí estoy, disfrutándolo muchísimo ✨',
  ),
}

const ES_LETS_TALK: QuickReply = {
  label: '¿Hablamos?',
  question: '¿hablamos?',
  answer: () => ({ text: 'claroo!! como prefieras:', emoticon: 'smile', showsContact: true }),
}

const ES: ChatContent = {
  names: { mayleth: 'Mayleth', duck: 'El pato', visitor: 'Tú' },
  mood: '📖 Leyendo: un libro de fantasía',
  ui: {
    contacts: 'Contactos',
    available: 'Disponible',
    chooseWho: '¿Quién eres tú? Elige uno',
    offline: 'Desconectados (1)',
    offlineContact: 'Bugs en producción',
    title: 'Conversación con Mayleth',
    buzz: 'Enviar un zumbido',
    emoticons: 'Enviar un emoticono',
    replies: 'Respuestas rápidas',
    says: 'dice:',
    writeTo: 'Escríbeme a',
    orLeaveMessage: 'o déjame un mensaje:',
    openContact: 'Abrir Contacta conmigo',
    heartbeat: 'Así late Document Heartbeat',
    playBugsweeper: 'Jugar al Buscabugs',
  },
  welcome: [
    {
      author: 'mayleth',
      text: 'holaaa!! bienvenid@ a mi portfolio ✨ soy Mayleth, desarrolladora backend con Java',
      emoticon: 'smile',
    },
    {
      author: 'mayleth',
      text: 'elige quién eres en «¿Quién eres tú?» y te cuento lo que te interesa. O mándame un zumbido, que me llega de verdad xd',
      emoticon: 'wink',
    },
  ],
  generalReplies: [ES_WHO_ARE_YOU, ES_LETS_TALK],
  personas: [
    {
      id: 'recruiter',
      name: 'Soy reclutador/a',
      status: 'Leyendo este portfolio',
      away: false,
      author: 'mayleth',
      title: 'Conversación con Mayleth · modo reclutador/a',
      greeting: {
        text: 'hola!! gracias por pasarte. Te cuento lo importante en un momento',
        emoticon: 'smile',
      },
      replies: [
        ES_WHO_ARE_YOU,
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
        ES_LETS_TALK,
      ],
    },
    {
      id: 'dev',
      name: 'Soy dev',
      status: 'Buscando el código',
      away: false,
      author: 'mayleth',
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
        ES_LETS_TALK,
      ],
    },
    {
      id: 'duck',
      name: 'El pato',
      status: 'Flotando por ahí',
      away: true,
      author: 'duck',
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
  ],
  emoticonReplies: {
    smile: 'jajaja',
    wink: 'jejeje, veo que vas pillando el rollo xd',
    heart: '¿lo has sentido? así late Document Heartbeat ❤️',
    duck: '¡cuac! ese es mi favorito',
    bomb: '¡boom! ¿te atreves con el Buscabugs? 💣',
  },
  buzzNotices: {
    sent: 'Has enviado un zumbido. A Mayleth le ha llegado un aviso al correo.',
    'rate-limited':
      'Ya has mandado muchos zumbidos. Mayleth ya se ha enterado, prueba más tarde xd',
    failed: 'El zumbido no ha podido salir. Prueba otra vez en un momento.',
  },
}

const EN_WHO_ARE_YOU: QuickReply = {
  label: 'Who are you?',
  question: 'who are you?',
  answer: says(
    'as a kid I used to open up computers just to see what was inside (yes, I’m that old lol). I come from psychology, which I still love, but my curiosity for coding won: I started on my own, then did a bootcamp… and here I am, enjoying every bit of it ✨',
  ),
}

const EN_LETS_TALK: QuickReply = {
  label: 'Shall we talk?',
  question: 'shall we talk?',
  answer: () => ({
    text: 'sure!! whatever works best for you:',
    emoticon: 'smile',
    showsContact: true,
  }),
}

const EN: ChatContent = {
  names: { mayleth: 'Mayleth', duck: 'The duck', visitor: 'You' },
  mood: '📖 Reading: a fantasy book',
  ui: {
    contacts: 'Contacts',
    available: 'Available',
    chooseWho: 'Who are you? Pick one',
    offline: 'Offline (1)',
    offlineContact: 'Bugs in production',
    title: 'Chat with Mayleth',
    buzz: 'Send a nudge',
    emoticons: 'Send an emoticon',
    replies: 'Quick replies',
    says: 'says:',
    writeTo: 'Email me at',
    orLeaveMessage: 'or leave me a message:',
    openContact: 'Open Contact me',
    heartbeat: 'This is how Document Heartbeat beats',
    playBugsweeper: 'Play Bugsweeper',
  },
  welcome: [
    {
      author: 'mayleth',
      text: 'heyyy!! welcome to my portfolio ✨ I’m Mayleth, a Java backend developer',
      emoticon: 'smile',
    },
    {
      author: 'mayleth',
      text: 'pick who you are under «Who are you? Pick one» and I’ll tell you what you want to know. Or send me a nudge, it really reaches me lol',
      emoticon: 'wink',
    },
  ],
  generalReplies: [EN_WHO_ARE_YOU, EN_LETS_TALK],
  personas: [
    {
      id: 'recruiter',
      name: 'I’m a recruiter',
      status: 'Reading this portfolio',
      away: false,
      author: 'mayleth',
      title: 'Chat with Mayleth · recruiter mode',
      greeting: {
        text: 'hi!! thanks for stopping by. Let me tell you the important stuff',
        emoticon: 'smile',
      },
      replies: [
        EN_WHO_ARE_YOU,
        {
          label: 'Can I have your CV?',
          question: 'can I have your CV?',
          answer: says(
            'of course!! it’s right up there, under «CV en español» or «CV in English». It downloads straight away ✨',
            'smile',
          ),
        },
        {
          label: 'What are you looking for?',
          question: 'what are you looking for?',
          answer: says(
            'my first role as a Java developer, ideally remote (though hybrid or on-site work for me too). I’ve got loads of initiative and I’m eager to learn from senior people. And if what we build helps people and we have fun doing it, that’s the dream combo',
          ),
        },
        {
          label: 'Why Java?',
          question: 'why Java?',
          answer: says(
            'because it leaves nothing to chance: you know the type of everything and what every method returns. Yes, it’s verbose… and I love it anyway lol',
          ),
        },
        {
          label: 'How do you work in a team?',
          question: 'how do you work in a team?',
          answer: says(
            'I love working in a team. I’m a great listener and I care about the person, not just their code. You can take the girl out of psychology… haha',
            'smile',
          ),
        },
        {
          label: 'What are you up to while job hunting?',
          question: 'what are you up to while job hunting?',
          answer: says(
            'coding like crazy (this portfolio is proof lol) and getting involved in the tech community: I help organise VLCTechFest and I love going to Merendojo. I like communities to be open, just like open source',
            'wink',
          ),
        },
        EN_LETS_TALK,
      ],
    },
    {
      id: 'dev',
      name: 'I’m a dev',
      status: 'Looking for the code',
      away: false,
      author: 'mayleth',
      title: 'Chat with Mayleth · dev mode',
      greeting: {
        text: 'hey!! a fellow dev, love it. Ask me anything about how this was built',
        emoticon: 'smile',
      },
      replies: [
        {
          label: 'What do you like about backend?',
          question: 'what do you like about backend?',
          answer: says(
            'that everything has an order and a precise logic. Understanding the internet from the inside, and watching something that started as one line end up as a thousand lol',
          ),
        },
        {
          label: 'How was this built?',
          question: 'how was this built?',
          answer: says(
            'contract-first with OpenAPI, a modular monolith with Spring Modulith and tests against a real PostgreSQL. And my obsession: code that reads like a book',
            'smile',
          ),
        },
        {
          label: 'How do you focus?',
          question: 'how do you focus?',
          answer: says(
            'music or a podcast in the background and sunflower seeds or crisps within reach. And if I don’t get something, pseudocode on paper 👀',
          ),
        },
        {
          label: 'Where’s the code?',
          question: 'where’s the code?',
          answer: says(
            'on GitHub: may-leth/maylethos. All public, even the 3 a.m. commits',
            'wink',
          ),
        },
        {
          label: 'Any secrets?',
          question: 'any secrets?',
          answer: says(
            'open the Command Prompt on the desktop and type dir /a. You didn’t hear it from me',
            'duck',
          ),
        },
        EN_LETS_TALK,
      ],
    },
    {
      id: 'duck',
      name: 'The duck',
      status: 'Floating around',
      away: true,
      author: 'duck',
      title: 'Chat with the duck',
      greeting: { text: 'quack!', emoticon: 'duck' },
      replies: [
        {
          label: 'Who are you?',
          question: 'who are you?',
          answer: says(
            'I’m the duck from Mayleth’s lucky earrings. She tells me her bugs and all I say is quack',
            'duck',
          ),
        },
        {
          label: 'And when she’s not coding?',
          question: 'and when she’s not coding?',
          answer: says(
            'she reads fantasy (tons of it), plays video games, watches anime and goes to every tech event she can. And she laughs. She always laughs, even at bugs',
          ),
        },
        {
          label: 'Tell me something',
          question: 'tell me something',
          answer: () => ({ text: pickJoke('en') }),
        },
      ],
    },
  ],
  emoticonReplies: {
    smile: 'haha',
    wink: 'hehe, I see you’re getting the hang of it lol',
    heart: 'did you feel that? that’s how Document Heartbeat beats ❤️',
    duck: 'quack! that’s my favourite',
    bomb: 'boom! fancy a round of Bugsweeper? 💣',
  },
  buzzNotices: {
    sent: 'You sent a nudge. Mayleth just got an email about it.',
    'rate-limited': 'You’ve sent lots of nudges. Mayleth already knows, try again later lol',
    failed: 'The nudge couldn’t get through. Try again in a moment.',
  },
}

export const CHAT: Record<Language, ChatContent> = { es: ES, en: EN }
