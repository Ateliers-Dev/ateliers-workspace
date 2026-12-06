import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  workspaceDocsSidebar: [
    {
      type: 'category',
      label: 'Workspace 共通基準',
      items: [
        {type: 'doc', id: 'design/document-design-principles'},
        {type: 'doc', id: 'references/document-content-guidance'},
        {type: 'doc', id: 'workflows/implementation-workflow'},
        {type: 'doc', id: 'workflows/review-workflow'},
        {type: 'doc', id: 'policies/review-quality-policy'},
        {type: 'doc', id: 'policies/ai-collaboration-policy'},
        {type: 'doc', id: 'policies/continuous-improvement-policy'},
      ],
    },
  ],
};

export default sidebars;
