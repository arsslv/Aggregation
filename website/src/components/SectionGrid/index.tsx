import Link from '@docusaurus/Link';
import styles from './styles.module.css';

type Section = {
  title: string;
  icon: string;
  to: string;
  description: string;
};

const publicSections: Section[] = [
  {title: 'Полезное', icon: '🔗', to: '/useful/', description: 'Ссылки, видео, цитаты и лайфхаки'},
  {title: 'Чтение', icon: '📚', to: '/reading/', description: 'Списки книг и заметки о прочитанном'},
  {title: 'Память', icon: '🧠', to: '/memory/', description: 'Чертоги разума'},
  {title: 'Карьера', icon: '💼', to: '/career/', description: 'Рабочие заметки по профессиям и гайды'},
  {title: 'Планы', icon: '🗓️', to: '/plans/', description: 'Что делаю сейчас и что хочу сделать'},
  {title: 'Курсы', icon: '🎓', to: '/courses/', description: 'Что планирую пройти, прохожу и уже закончил'},
  {title: 'Стихотворения', icon: '🖋️', to: '/poetry/', description: 'Список выученных стихотворений'},
];

export default function SectionGrid({sections = publicSections}: {sections?: readonly Section[]}) {
  return (
    <nav aria-label="Разделы сайта">
      <ul className={styles.grid}>
        {sections.map(({title, icon, to, description}) => (
          <li key={to}>
            <Link to={to} className={styles.card}>
              <span className={styles.icon} aria-hidden="true">{icon}</span>
              <span className={styles.title}>{title}</span>
              <span className={styles.description}>{description}</span>
              <span className={styles.arrow} aria-hidden="true">→</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
