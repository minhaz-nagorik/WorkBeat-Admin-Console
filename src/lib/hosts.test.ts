// Run: pnpm test (node --test, native TS type stripping).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bareHost, isOwnHost, siteUrl } from './hosts.ts';

test('own hosts pass without a lookup; custom domains do not', () => {
  for (const h of ['localhost', '127.0.0.1', 'tryworkbeat.com', 'acme.tryworkbeat.com', 'wb-git-main.vercel.app', '']) assert.equal(isOwnHost(h, ''), true, h);
  for (const h of ['acme.localhost', 'monitor.acme.com', 'tryworkbeat.com.evil.com', 'eviltryworkbeat.com']) assert.equal(isOwnHost(h, ''), false, h);
  assert.equal(isOwnHost('console.example.net', 'x.test, console.example.net'), true);
});

test('the port is not part of the host', () => {
  assert.equal(bareHost('Acme.Localhost:3001'), 'acme.localhost');
  assert.equal(bareHost(null), '');
});

test('only plain websites and website paths become links', () => {
  assert.equal(siteUrl('facebook.com'), 'https://facebook.com');
  assert.equal(siteUrl('m.facebook.com'), 'https://m.facebook.com');
  assert.equal(siteUrl('youtube.com/shorts'), 'https://youtube.com/shorts');
  assert.equal(siteUrl('xn--80ak6aa92e.com'), 'https://xn--80ak6aa92e.com');
  for (const s of ['Microsoft Word', 'Slack', 'https://x.com', 'javascript:alert(1)', '.x.com', 'x.com:8080', '10.0.0.1', 'localhost', '*.bank', 'x.com/"><b', ''])
    assert.equal(siteUrl(s), null, s);
});
