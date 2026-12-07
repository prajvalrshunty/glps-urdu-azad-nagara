import { FilterXSS } from 'xss';

const plainTextFilter = new FilterXSS({
  whiteList: {},
  stripIgnoreTag: true,
  stripIgnoreTagBody: ['script', 'style'],
});

const richTextFilter = new FilterXSS({
  whiteList: {
    p: [],
    br: [],
    strong: [],
    em: [],
    ul: [],
    ol: [],
    li: [],
    h3: [],
    h4: [],
    a: ['href', 'target', 'rel'],
  },
  stripIgnoreTag: true,
  stripIgnoreTagBody: ['script', 'style'],
});

export function sanitizePlainText(input: string): string {
  return plainTextFilter.process(input).trim();
}

export function sanitizeRichText(input: string): string {
  return richTextFilter.process(input).trim();
}
