## Why

An employee page showed Productive 151%. The card divided productive time by tracked time, but tracked time is app
sessions only while the productivity split also counts website time. An agent uploads an app session when it ends and
a website visit at every URL change, so during a long browser stint, or with App usage off and Website visits on, the
split outgrew tracked time (product owner, 3 Dec 2026).

## What Changes

- The Productive and Unproductive cards show their share of categorized time (productive + neutral + unproductive),
  as the Overview donut already does, so they never pass 100% (A31). Tracked time and its card are unchanged.
- The agents also upload a long app session in pieces (Mac and Windows, same day), so tracked time keeps up; that is
  their change, not this one.

## Capabilities

### Modified Capabilities

- `employee-report`: the share cards' denominator.
