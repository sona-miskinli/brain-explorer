import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import App from '../src/App.tsx';

describe('App', () => {
  it('renders the site title', () => {
    expect(renderToString(<App />)).toContain('Brain Explorer');
  });
});
