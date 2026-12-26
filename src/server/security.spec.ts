import { Request, Response as ExpressResponse } from 'express';
import {
  NONCE_PLACEHOLDER,
  isAllowedHost,
  safeErrorHandler,
  securityHeaders,
  withCsp,
} from './security';

const page = (body: string | null, init: ResponseInit = {}) =>
  new Response(body, { headers: { 'content-type': 'text/html;charset=UTF-8' }, ...init });
const nonceOf = (res: Response) =>
  /'nonce-([^']+)'/.exec(res.headers.get('content-security-policy') ?? '')?.[1];

describe('withCsp', () => {
  it('should put the same nonce in the page and in the policy', async () => {
    const res = await withCsp(page(`<script nonce="${NONCE_PLACEHOLDER}"></script>`));
    expect(await res.text()).toBe(`<script nonce="${nonceOf(res)}"></script>`);
  });
  it('should keep the status of the page', async () => {
    expect((await withCsp(page('x', { status: 404 }))).status).toBe(404);
  });

  it('should never repeat a nonce', async () => {
    const [a, b] = await Promise.all([withCsp(page('a')), withCsp(page('b'))]);
    expect(nonceOf(a)).not.toBe(nonceOf(b));
  });
  it('should not allow inline scripts', async () => {
    const csp = (await withCsp(page('x'))).headers.get('content-security-policy')!;
    expect(csp.split('; ').find((d) => d.startsWith('script-src'))).not.toContain('unsafe');
  });
  it.each([
    ['a redirect without body', page(null, { status: 302 })],
    ['JSON', new Response('{}', { headers: { 'content-type': 'application/json' } })],
    ['no content type', new Response(new Uint8Array([1]))],
  ])('should not touch %s', async (_, res) => {
    expect(await withCsp(res)).toBe(res);
  });
});

describe('isAllowedHost', () => {
  const allowed = ['localhost', 'tienda.do'];

  it('should accept a known host with or without port', () => {
    expect(isAllowedHost('tienda.do', allowed)).toBe(true);
    expect(isAllowedHost('localhost:4000', allowed)).toBe(true);
  });
  it.each([undefined, '', 'evil.com', 'tienda.do.evil.com', 'evil.com:tienda.do', 'xtienda.do'])(
    'should reject "%s"',
    (host) => expect(isAllowedHost(host, allowed)).toBe(false),
  );
});

describe('securityHeaders', () => {
  const run = (secure: boolean) => {
    const set = vi.fn();
    const next = vi.fn();
    securityHeaders({ secure } as Request, { set } as unknown as ExpressResponse, next);
    expect(next).toHaveBeenCalledOnce();
    return JSON.stringify(set.mock.calls);
  };

  it('should forbid framing and force HTTPS', () => {
    expect(run(true)).toMatch(/DENY.*Strict-Transport-Security/);
  });
  it('should not force HTTPS on plain http', () => {
    expect(run(false)).not.toContain('Strict-Transport-Security');
  });
});

describe('safeErrorHandler', () => {
  function run(error: unknown, headersSent = false) {
    const res = { headersSent, status: vi.fn(), type: vi.fn(), send: vi.fn() };
    res.status.mockReturnValue(res);
    res.type.mockReturnValue(res);
    const next = vi.fn();
    safeErrorHandler(error, {} as Request, res as unknown as ExpressResponse, next);
    return { res, next };
  }

  beforeEach(() => vi.spyOn(console, 'error').mockImplementation(() => undefined));
  afterEach(() => vi.restoreAllMocks());

  it('should hide the details of a failure but log them', () => {
    const { res } = run(new Error('C:/secreto/server.mjs'));
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.send.mock.calls[0][0]).not.toContain('secreto');
    expect(console.error).toHaveBeenCalled();
  });
  it('should answer 400 to a malformed address', () => {
    expect(run(new URIError('URI malformed')).res.status).toHaveBeenCalledWith(400);
  });
  it('should not write twice when the response already started', () => {
    const { res, next } = run(new Error('x'), true);
    expect(res.send).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalled();
  });
});
