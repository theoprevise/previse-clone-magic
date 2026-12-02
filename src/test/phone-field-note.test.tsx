import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import PhoneFieldNote, { PHONE_FIELD_NOTE } from '@/components/PhoneFieldNote';

const listSourceFiles = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? listSourceFiles(join(dir, entry.name)) : [join(dir, entry.name)],
  );

describe('phone field reassurance', () => {
  it('tells visitors the number is used for a call about financing options', () => {
    render(<PhoneFieldNote id="phone-note" />);
    expect(screen.getByText(/we'll call to discuss your financing options/i)).toBeDefined();
    expect(PHONE_FIELD_NOTE).not.toMatch(/guarantee|best rate|lowest rate/i);
  });

  it('sits beside every phone field on the site', () => {
    const phoneFiles = listSourceFiles('src')
      .filter((file) => /\.(tsx|ts)$/.test(file) && !file.includes('.test.'))
      .filter((file) => readFileSync(file, 'utf8').includes('type="tel"'));

    expect(phoneFiles.length).toBeGreaterThan(0);

    for (const file of phoneFiles) {
      const source = readFileSync(file, 'utf8');
      expect(source, `${file} must show the phone reassurance`).toContain('PhoneFieldNote');
      expect(source, `${file} must link the note to its phone field`).toContain('aria-describedby={phoneNoteId}');
    }
  });
});
