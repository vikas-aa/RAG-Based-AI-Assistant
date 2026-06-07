declare module 'react-syntax-highlighter' {
  import { ComponentType, CSSProperties, ReactNode } from 'react';

  interface SyntaxHighlighterProps {
    children?: ReactNode;
    className?: string;
    customStyle?: CSSProperties;
    language?: string;
    PreTag?: keyof JSX.IntrinsicElements;
    style?: Record<string, CSSProperties>;
  }

  export const Prism: ComponentType<SyntaxHighlighterProps>;
}

declare module 'react-syntax-highlighter/dist/esm/styles/prism' {
  import { CSSProperties } from 'react';

  export const oneDark: Record<string, CSSProperties>;
}
