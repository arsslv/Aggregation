import SectionGrid from '../../../src/components/SectionGrid';

const sections = [
  {title: 'AVKL', icon: '🛒', to: '/avkl/', description: 'Всё для AVKL'},
];

export default function PrivateSectionGrid() {
  return <SectionGrid sections={sections} />;
}
