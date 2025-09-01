declare module 'xss-clean' {
  import { RequestHandler } from 'express';

  function xss(options?: {
    whiteList?: Record<string, string[]>;
    stripIgnoreTag?: boolean;
    stripIgnoreTagBody?: string[];
  }): RequestHandler;

  export = xss;
}
