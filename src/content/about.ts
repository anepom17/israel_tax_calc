export type AboutProject = {
  title: string;
  url: string;
  description: string;
};

export type AboutContent = {
  name: string;
  /** 2–3 предложения об авторе. */
  paragraphs: string[];
  githubUrl: string;
  projects: AboutProject[];
};

export const about: AboutContent = {
  name: 'Андрей Непомнящий',
  paragraphs: [
    'Больше 15 лет работаю в беттинге. В свободное время собираю автоматизации и сервисы с помощью AI.',
    'Пишите, если хотите похожий инструмент для своего дела или есть идея для сотрудничества: боты, n8n, интеграции с AI.',
  ],
  githubUrl: 'https://github.com/anepom17',
  projects: [
    {
      title: 'HAND Art Lab',
      url: 'https://artlabhand.com',
      description: 'Сайт и Telegram-бот для арт-студии.',
    },
  ],
};
