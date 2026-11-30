// Run: pnpm test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { describeSynthetic } from './synthetic.ts';
import { label } from './labels.ts';

const now = new Date('2026-11-29T05:00:00Z'); // 11:00 in Dhaka

test('a software alert names the window, the minutes and the programs', () => {
  const d = { bucket_start: '2026-11-29T04:20:00Z', synthetic_samples: 12, unattributed_samples: 0, synthetic_sources: [{ source: 'python3.11', events: 480 }] };
  assert.equal(describeSynthetic(d, 'Asia/Dhaka', now),
    'In the 10 minutes from 10:20 AM today, software, not a person, made about 6 minutes of keyboard or mouse input, by python3.11. That time is not counted as activity.');
});

test('input WorkBeat could not see is said, alone or after the programs', () => {
  assert.equal(describeSynthetic({ bucket_start: '2026-11-29T04:20:00Z', unattributed_samples: 3 }, 'Asia/Dhaka', now),
    'In the 10 minutes from 10:20 AM today, some input came from a source WorkBeat could not see, so it may be software too.');
  assert.match(describeSynthetic({ synthetic_samples: 1, unattributed_samples: 3, synthetic_sources: [] }, 'UTC', now),
    /^Software, not a person, made about 1 minute of keyboard or mouse input\. That time is not counted as activity\. Some input came from a source/);
});

test('a detail of the wrong shape still reads plainly', () => {
  assert.equal(describeSynthetic({ synthetic_sources: 'x' }, 'UTC', now), 'Software, not a person, used the keyboard or mouse.');
});

test('the alert and the permission have people words', () => {
  assert.equal(label('alert', 'synthetic_input'), 'Activity from software, not a person');
  assert.equal(label('macPermission', 'input_monitoring'), 'Input Monitoring');
});
