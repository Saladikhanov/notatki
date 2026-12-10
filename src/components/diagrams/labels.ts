// Labels for post diagrams, in both languages (feature 010). One entry per diagram name.
// The build stops when a title, caption or description is missing (src/lib/diagrams.ts).
// Ukrainian text: needs native review before it is final.
import { assertDiagrams, type DiagramRegistry } from '../../lib/diagrams.ts';

export const diagrams = {
  'bff-without': {
    en: {
      title: 'The browser calls three endpoints without a BFF',
      caption: 'Without a BFF, the browser makes three calls and receives many fields that it does not use.',
      description: [
        'The browser is on the left. It calls three endpoints directly: /profile, /orders and /balance.',
        'One screen needs all three, so the browser makes three separate calls.',
        'Each endpoint returns many fields, and the screen uses few of them.',
      ],
      labels: {
        browser: 'browser',
        profile: '/profile',
        orders: '/orders',
        balance: '/balance',
        note: 'many fields, few used',
      },
    },
    uk: {
      title: 'Браузер викликає три ендпоінти без BFF',
      caption: 'Без BFF браузер робить три запити й отримує багато полів, які не використовує.',
      description: [
        'Ліворуч стоїть браузер. Він напряму викликає три ендпоінти: /profile, /orders і /balance.',
        'Одному екрану потрібні всі три, тому браузер робить три окремі запити.',
        'Кожен ендпоінт повертає багато полів, а екран використовує лише кілька з них.',
      ],
      labels: {
        browser: 'браузер',
        profile: '/profile',
        orders: '/orders',
        balance: '/balance',
        note: 'багато полів, мало використано',
      },
    },
  },
  'bff-with': {
    en: {
      title: 'The browser calls one BFF, and the BFF calls the endpoints',
      caption: 'With a BFF, the browser makes one call and receives only the fields that the screen shows.',
      description: [
        'The browser is on the left. It makes one call to the BFF.',
        'The BFF calls the same three endpoints: /profile, /orders and /balance. Each endpoint still returns many fields.',
        'The BFF joins the results and sends the browser one small response with only the fields that the screen uses.',
      ],
      labels: {
        browser: 'browser',
        bff: 'BFF',
        profile: '/profile',
        orders: '/orders',
        balance: '/balance',
        note: 'many fields, few used',
        call: 'one call, small response',
      },
    },
    uk: {
      title: 'Браузер викликає один BFF, а BFF викликає ендпоінти',
      caption: 'З BFF браузер робить один запит і отримує лише ті поля, які показує екран.',
      description: [
        'Ліворуч стоїть браузер. Він робить один запит до BFF.',
        'BFF викликає ті самі три ендпоінти: /profile, /orders і /balance. Кожен ендпоінт, як і раніше, повертає багато полів.',
        'BFF з’єднує результати й надсилає браузеру одну невелику відповідь лише з полями, які використовує екран.',
      ],
      labels: {
        browser: 'браузер',
        bff: 'BFF',
        profile: '/profile',
        orders: '/orders',
        balance: '/balance',
        note: 'багато полів, мало використано',
        call: 'один запит, коротка відповідь',
      },
    },
  },
  'token-cookies': {
    en: {
      title: 'Two cookies, and what happens when the JWT expires',
      caption: 'The JWT stays in a cookie that JavaScript cannot read. A second cookie tells the app that a session exists.',
      description: [
        'The browser holds two cookies. The token cookie holds the JWT. It is httpOnly, so JavaScript cannot read it. The sessionActive cookie holds the value true. JavaScript can read it.',
        'The browser sends the cookies to the BFF. The BFF reads the JWT from the token cookie and adds it to its call to the backend.',
        'When the JWT expires, the backend answers the BFF with 401. The BFF removes both cookies and returns 401 to the browser, and the app shows the sign-in page.',
      ],
      labels: {
        browser: 'browser',
        bff: 'BFF',
        backend: 'backend',
        token: 'token cookie',
        tokenNote: 'httpOnly: JavaScript cannot read it',
        flag: 'sessionActive cookie',
        flagNote: 'value true: JavaScript can read it',
        cookies: 'cookies',
        jwt: 'JWT',
        laneRequest: 'Each request',
        laneExpired: 'The JWT has expired',
        expired: '401',
        cleanup: 'removes the cookies, returns 401',
      },
    },
    uk: {
      title: 'Два cookie й що буде, коли JWT спливає',
      caption: 'JWT лежить у cookie, яке JavaScript не може прочитати. Друге cookie повідомляє застосунку, що сесія є.',
      description: [
        'Браузер має два cookie. Cookie token містить JWT. Воно httpOnly, тому JavaScript не може його прочитати. Cookie sessionActive містить значення true. JavaScript може його прочитати.',
        'Браузер надсилає cookie до BFF. BFF читає JWT із cookie token і додає його до свого запиту до бекенду.',
        'Коли JWT спливає, бекенд відповідає BFF кодом 401. BFF видаляє обидва cookie й повертає браузеру 401, а застосунок показує сторінку входу.',
      ],
      labels: {
        browser: 'браузер',
        bff: 'BFF',
        backend: 'бекенд',
        token: 'cookie token',
        tokenNote: 'httpOnly: JavaScript не читає його',
        flag: 'cookie sessionActive',
        flagNote: 'значення true: JavaScript читає його',
        cookies: 'cookie',
        jwt: 'JWT',
        laneRequest: 'Кожен запит',
        laneExpired: 'JWT спливає',
        expired: '401',
        cleanup: 'видаляє cookie, повертає 401',
      },
    },
  },
  'pod-calls': {
    en: {
      title: 'The BFF calls the backend inside the pod, not through the public route',
      caption: 'Inside one pod, the BFF reaches the backend on localhost. A public route would leave the pod and come back.',
      description: [
        'The browser calls the BFF over HTTPS. The BFF and the backend run as two containers in one pod.',
        'The BFF calls the backend on localhost. The call stays inside the pod, and the address is the same in every environment.',
        'The public route is the path to avoid. The call would leave the pod, pass the network edge, and come back to the same pod.',
      ],
      labels: {
        browser: 'browser',
        pod: 'one pod, in any environment',
        bff: 'BFF container',
        backend: 'backend container',
        https: 'HTTPS',
        local: 'localhost',
        lanePublic: 'The public route, which the BFF does not use',
        edge: 'network edge',
        out: 'leaves the pod',
        back: 'comes back to the pod',
      },
    },
    uk: {
      title: 'BFF викликає бекенд усередині pod, а не через публічний маршрут',
      caption: 'Усередині одного pod BFF звертається до бекенду на localhost. Публічний маршрут вийшов би з pod і повернувся.',
      description: [
        'Браузер викликає BFF через HTTPS. BFF і бекенд працюють як два контейнери в одному pod.',
        'BFF викликає бекенд на localhost. Запит не виходить за межі pod, а адреса однакова в кожному середовищі.',
        'Публічний маршрут — це шлях, якого слід уникати. Запит вийшов би з pod, пройшов через межу мережі й повернувся б у той самий pod.',
      ],
      labels: {
        browser: 'браузер',
        pod: 'один pod, у будь-якому середовищі',
        bff: 'контейнер BFF',
        backend: 'контейнер бекенду',
        https: 'HTTPS',
        local: 'localhost',
        lanePublic: 'Публічний маршрут, яким BFF не користується',
        edge: 'межа мережі',
        out: 'виходить з pod',
        back: 'повертається в pod',
      },
    },
  },
} as const satisfies DiagramRegistry;

export type DiagramName = keyof typeof diagrams;

// Fails the build, and the tests, when a text is missing in one language.
assertDiagrams(diagrams as unknown as DiagramRegistry);
