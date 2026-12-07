import type { Locale } from "./locales";

export interface LegalSection {
  heading: string;
  paragraphs: string[];
}

export interface LegalDoc {
  title: string;
  intro: string;
  sections: LegalSection[];
}

export interface LegalTexts {
  updated: string;
  draft: string;
  terms: LegalDoc;
  privacy: LegalDoc;
}

/** Plain-language legal texts. A draft to be reviewed and completed before the public launch. */
export const LEGAL: Record<Locale, LegalTexts> = {
  en: {
    updated: "Last updated: December 2026",
    draft:
      "Draft: this text is written in plain language and will be reviewed and completed (company details, contact address, minimum age) before the public launch.",
    terms: {
      title: "Terms of Use",
      intro: "These terms explain how you can use Mentalist, a memory-training app.",
      sections: [
        {
          heading: "Using Mentalist",
          paragraphs: [
            "Mentalist is for your personal learning. You must give a real email address, keep your sign-in details to yourself, and are responsible for what happens in your account.",
          ],
        },
        {
          heading: "Your content",
          paragraphs: [
            "What you create in Mentalist (palaces, memories, method collections, notes) belongs to you. You give us only the permission needed to store it and show it back to you.",
          ],
        },
        {
          heading: "Fair use",
          paragraphs: [
            "Do not attack, overload or try to break into the service, access other people's accounts or data, or collect data from it automatically.",
          ],
        },
        {
          heading: "A learning tool, not a guarantee",
          paragraphs: [
            "Memory techniques help many people, but results vary and we cannot promise a specific outcome. Mentalist does not give medical, legal or financial advice.",
          ],
        },
        {
          heading: "Changes to the service",
          paragraphs: [
            "Mentalist is provided as it is and may change. Some features, such as the AI assistant, are still in preparation. If paid plans are introduced, they will be announced clearly before they apply to you.",
          ],
        },
        {
          heading: "Ending your account",
          paragraphs: [
            "You can delete your account at any time from your Profile. We may suspend accounts that break these terms.",
          ],
        },
        {
          heading: "Liability and changes to these terms",
          paragraphs: [
            "To the extent the law allows, we are not liable for losses that come from using, or not being able to use, the service. We may update these terms; the date above shows the latest version.",
          ],
        },
      ],
    },
    privacy: {
      title: "Privacy Policy",
      intro: "This explains what Mentalist stores about you and why.",
      sections: [
        {
          heading: "What we store",
          paragraphs: [
            "Your email address and password (the password is kept only as a secure hash by our sign-in provider; we never see it), your display name, time zone, and language, country and currency preferences.",
            "Everything you save: memory palaces, rooms, stops, memories, method collections, and your training and review history.",
          ],
        },
        {
          heading: "How we use it",
          paragraphs: [
            "Only to run your account, show your progress and keep your preferences in sync. We do not show ads and we do not sell your data.",
          ],
        },
        {
          heading: "Who handles it",
          paragraphs: [
            "Your data is stored and your sign-in is handled by Supabase. The site is delivered through Cloudflare, which also tells the site which country a visit comes from; we use that only to suggest your country and currency and do not store it.",
          ],
        },
        {
          heading: "On your device",
          paragraphs: [
            "Your browser keeps your sign-in session and small settings such as language, country, currency and theme. We do not use analytics or advertising trackers.",
          ],
        },
        {
          heading: "Your control",
          paragraphs: [
            "In your Profile you can edit your details, change your email, download all your data as a file, and permanently delete your account and everything in it.",
          ],
        },
        {
          heading: "Security",
          paragraphs: [
            "Access rules in the database mean each account can only read its own data. No system is perfectly secure, so please use a strong, unique password.",
          ],
        },
        {
          heading: "Changes",
          paragraphs: ["If this policy changes, the date above will show the latest version."],
        },
      ],
    },
  },
  es: {
    updated: "Última actualización: diciembre de 2026",
    draft:
      "Borrador: este texto está escrito en lenguaje sencillo y se revisará y completará (datos de la empresa, dirección de contacto, edad mínima) antes del lanzamiento público.",
    terms: {
      title: "Términos de uso",
      intro:
        "Estos términos explican cómo puedes usar Mentalist, una app de entrenamiento de memoria.",
      sections: [
        {
          heading: "Uso de Mentalist",
          paragraphs: [
            "Mentalist es para tu aprendizaje personal. Debes dar un correo electrónico real, mantener en privado tus datos de acceso y eres responsable de lo que ocurra en tu cuenta.",
          ],
        },
        {
          heading: "Tu contenido",
          paragraphs: [
            "Lo que creas en Mentalist (palacios, recuerdos, colecciones de métodos, notas) es tuyo. Solo nos das el permiso necesario para guardarlo y mostrártelo.",
          ],
        },
        {
          heading: "Uso justo",
          paragraphs: [
            "No ataques ni sobrecargues el servicio, no intentes entrar sin permiso, no accedas a cuentas o datos de otras personas ni recopiles datos de forma automática.",
          ],
        },
        {
          heading: "Una herramienta de aprendizaje, no una garantía",
          paragraphs: [
            "Las técnicas de memoria ayudan a muchas personas, pero los resultados varían y no podemos prometer uno concreto. Mentalist no da asesoramiento médico, legal ni financiero.",
          ],
        },
        {
          heading: "Cambios en el servicio",
          paragraphs: [
            "Mentalist se ofrece tal como es y puede cambiar. Algunas funciones, como el asistente con IA, aún están en preparación. Si se introducen planes de pago, se anunciarán con claridad antes de aplicarse a ti.",
          ],
        },
        {
          heading: "Cerrar tu cuenta",
          paragraphs: [
            "Puedes eliminar tu cuenta en cualquier momento desde tu Perfil. Podemos suspender cuentas que incumplan estos términos.",
          ],
        },
        {
          heading: "Responsabilidad y cambios en estos términos",
          paragraphs: [
            "En la medida que permita la ley, no somos responsables de pérdidas derivadas de usar, o no poder usar, el servicio. Podemos actualizar estos términos; la fecha de arriba indica la versión más reciente.",
          ],
        },
      ],
    },
    privacy: {
      title: "Política de privacidad",
      intro: "Aquí se explica qué guarda Mentalist sobre ti y por qué.",
      sections: [
        {
          heading: "Qué guardamos",
          paragraphs: [
            "Tu correo electrónico y tu contraseña (la contraseña solo se guarda como un hash seguro en nuestro proveedor de acceso; nunca la vemos), tu nombre visible, zona horaria y tus preferencias de idioma, país y moneda.",
            "Todo lo que guardas: palacios de la memoria, salas, paradas, recuerdos, colecciones de métodos y tu historial de entrenamiento y repaso.",
          ],
        },
        {
          heading: "Cómo lo usamos",
          paragraphs: [
            "Solo para operar tu cuenta, mostrar tu progreso y mantener tus preferencias sincronizadas. No mostramos anuncios ni vendemos tus datos.",
          ],
        },
        {
          heading: "Quién lo gestiona",
          paragraphs: [
            "Tus datos se almacenan y tu acceso lo gestiona Supabase. El sitio se entrega a través de Cloudflare, que también indica al sitio desde qué país llega una visita; lo usamos solo para sugerir tu país y moneda y no lo guardamos.",
          ],
        },
        {
          heading: "En tu dispositivo",
          paragraphs: [
            "Tu navegador guarda tu sesión y pequeños ajustes como idioma, país, moneda y tema. No usamos analítica ni rastreadores publicitarios.",
          ],
        },
        {
          heading: "Tu control",
          paragraphs: [
            "En tu Perfil puedes editar tus datos, cambiar tu correo, descargar todos tus datos en un archivo y eliminar para siempre tu cuenta y todo lo que contiene.",
          ],
        },
        {
          heading: "Seguridad",
          paragraphs: [
            "Las reglas de acceso de la base de datos hacen que cada cuenta solo pueda leer sus propios datos. Ningún sistema es perfectamente seguro, así que usa una contraseña fuerte y única.",
          ],
        },
        {
          heading: "Cambios",
          paragraphs: [
            "Si esta política cambia, la fecha de arriba indicará la versión más reciente.",
          ],
        },
      ],
    },
  },
  pt: {
    updated: "Última atualização: dezembro de 2026",
    draft:
      "Rascunho: este texto está em linguagem simples e será revisado e completado (dados da empresa, endereço de contato, idade mínima) antes do lançamento público.",
    terms: {
      title: "Termos de Uso",
      intro: "Estes termos explicam como você pode usar o Mentalist, um app de treino de memória.",
      sections: [
        {
          heading: "Uso do Mentalist",
          paragraphs: [
            "O Mentalist é para o seu aprendizado pessoal. Você deve informar um e-mail real, manter seus dados de acesso em sigilo e é responsável pelo que acontece na sua conta.",
          ],
        },
        {
          heading: "Seu conteúdo",
          paragraphs: [
            "O que você cria no Mentalist (palácios, memórias, coleções dos métodos, anotações) é seu. Você nos dá apenas a permissão necessária para guardar e mostrar a você.",
          ],
        },
        {
          heading: "Uso justo",
          paragraphs: [
            "Não ataque nem sobrecarregue o serviço, não tente invadi-lo, não acesse contas ou dados de outras pessoas nem colete dados de forma automática.",
          ],
        },
        {
          heading: "Uma ferramenta de aprendizado, não uma garantia",
          paragraphs: [
            "As técnicas de memória ajudam muita gente, mas os resultados variam e não podemos prometer um resultado específico. O Mentalist não oferece aconselhamento médico, jurídico nem financeiro.",
          ],
        },
        {
          heading: "Mudanças no serviço",
          paragraphs: [
            "O Mentalist é oferecido como está e pode mudar. Alguns recursos, como o assistente com IA, ainda estão em preparação. Se planos pagos forem criados, serão anunciados com clareza antes de valerem para você.",
          ],
        },
        {
          heading: "Encerrar sua conta",
          paragraphs: [
            "Você pode excluir sua conta a qualquer momento no seu Perfil. Podemos suspender contas que descumprirem estes termos.",
          ],
        },
        {
          heading: "Responsabilidade e mudanças nestes termos",
          paragraphs: [
            "Na medida em que a lei permitir, não respondemos por perdas decorrentes de usar, ou de não poder usar, o serviço. Podemos atualizar estes termos; a data acima mostra a versão mais recente.",
          ],
        },
      ],
    },
    privacy: {
      title: "Política de Privacidade",
      intro: "Aqui explicamos o que o Mentalist guarda sobre você e por quê.",
      sections: [
        {
          heading: "O que guardamos",
          paragraphs: [
            "Seu e-mail e sua senha (a senha fica apenas como um hash seguro no nosso provedor de login; nós nunca a vemos), seu nome de exibição, fuso horário e suas preferências de idioma, país e moeda.",
            "Tudo o que você salva: palácios da memória, salas, paradas, memórias, coleções dos métodos e seu histórico de treino e revisão.",
          ],
        },
        {
          heading: "Como usamos",
          paragraphs: [
            "Somente para operar sua conta, mostrar seu progresso e manter suas preferências sincronizadas. Não exibimos anúncios e não vendemos seus dados.",
          ],
        },
        {
          heading: "Quem cuida disso",
          paragraphs: [
            "Seus dados são armazenados e o seu login é gerenciado pelo Supabase. O site é entregue pela Cloudflare, que também informa ao site de qual país vem uma visita; usamos isso só para sugerir seu país e moeda e não guardamos.",
          ],
        },
        {
          heading: "No seu dispositivo",
          paragraphs: [
            "Seu navegador guarda sua sessão e pequenos ajustes, como idioma, país, moeda e tema. Não usamos ferramentas de análise nem rastreadores de publicidade.",
          ],
        },
        {
          heading: "Seu controle",
          paragraphs: [
            "No seu Perfil você pode editar seus dados, trocar o e-mail, baixar todos os seus dados em um arquivo e excluir para sempre sua conta e tudo o que há nela.",
          ],
        },
        {
          heading: "Segurança",
          paragraphs: [
            "Regras de acesso no banco de dados fazem com que cada conta só leia os próprios dados. Nenhum sistema é perfeitamente seguro, então use uma senha forte e única.",
          ],
        },
        {
          heading: "Mudanças",
          paragraphs: ["Se esta política mudar, a data acima mostrará a versão mais recente."],
        },
      ],
    },
  },
};
