declare namespace gdjs {
  type PreviewElementStyle = {
    [
      Property in keyof CSSStyleDeclaration as CSSStyleDeclaration[Property] extends string
        ? Property
        : never
    ]?: string;
  } & { '-webkit-mask'?: string };

  interface PreviewElementAttributes {
    class?: string;
    id?: string;
    title?: string;
    style?: PreviewElementStyle;
    onClick?: (event: MouseEvent) => void;
  }

  type PreviewImageAttributes = PreviewElementAttributes &
    Partial<Pick<HTMLImageElement, 'alt' | 'height' | 'src' | 'width'>>;
}

// The preview's h factories create native HTML elements.
declare namespace JSX {
  type Element = HTMLElement;
  type IntrinsicElements = {
    [Tag in keyof HTMLElementTagNameMap]: Tag extends 'img'
      ? gdjs.PreviewImageAttributes
      : gdjs.PreviewElementAttributes;
  };
}
