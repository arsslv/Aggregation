import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  privateSidebar: [
    {
      type: 'category',
      label: 'AVKL',
      collapsed: false,
      link: {type: 'generated-index', slug: '/avkl'},
      customProps: {icon: '', hideDescription: true},
      items: [
        {
          type: 'doc', 
          id: 'plan_analysis', 
          label: 'План исследования',
          customProps: {
            hideDescription: true,
          },
        },
      ],
    },
  ],
};

export default sidebars;
