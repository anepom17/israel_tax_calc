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

// Строки, начинающиеся с «TODO», на странице не показываются:
// пока текст не вписан, блок остаётся без имени и описания.
export const about: AboutContent = {
  name: 'TODO: имя автора',
  paragraphs: [
    'TODO: кто вы и чем занимаетесь.',
    'TODO: зачем сделали этот калькулятор.',
    'TODO: с какими вопросами вам можно писать.',
  ],
  // Взято из адреса репозитория; поправьте или оставьте пустым, чтобы скрыть ссылку.
  githubUrl: 'https://github.com/anepom17',
  projects: [],
};
