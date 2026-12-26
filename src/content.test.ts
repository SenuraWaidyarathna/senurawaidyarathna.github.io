import { expect, it } from 'vitest'
import { github, work, metrics, linkedin, toolkit } from './content'
it('matches the project and test counts to the personal and team work', () => {
  expect(metrics.map(([n]) => n)).toEqual([4, 19, 2])
  expect(
    work
      .filter((p) => p.tests)
      .every((p) => p.testUrl?.startsWith(github + '/')),
  ).toBe(true)
  expect(
    work
      .filter((p) => p.credit.includes('ORAYEN'))
      .every((p) => p.links[0][1].includes('case-studies.md#')),
  ).toBe(true)
})
it('keeps project links on personal, HTTPS destinations', () => {
  for (const url of [
    linkedin,
    github,
    ...work.flatMap((p) => p.links.map((l) => l[1])),
  ]) {
    expect(new URL(url).protocol).toBe('https:')
    expect(
      [
        github + '/',
        github,
        linkedin,
        'https://senurawaidyarathna.github.io/',
      ].some((base) => url.startsWith(base)),
    ).toBe(true)
  }
})
it('lists distinct tools including coursework and deployed applications', () => {
  expect(new Set(toolkit).size).toBe(toolkit.length)
  expect(toolkit).toEqual(
    expect.arrayContaining([
      'C++',
      'Python',
      'Java',
      'React',
      'Git',
      'Cloudflare',
      'Supabase',
    ]),
  )
})
