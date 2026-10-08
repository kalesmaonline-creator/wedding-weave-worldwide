import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { VendorDirectory } from '@/components/VendorDirectory';
import { I18nProvider, dictionaries, useI18n } from '@/lib/i18n';
import { directoryCopy, sampleVendors } from '@/lib/vendors';

afterEach(cleanup);

function Harness() {
  const { setLang } = useI18n();
  return <><button onClick={() => setLang('el')}>EL</button><button onClick={() => setLang('it')}>IT</button><VendorDirectory /></>;
}

describe('Professional directory', () => {
  it('has complete translated sample profiles and commission text', () => {
    for (const lang of ['en', 'el', 'it'] as const) {
      expect(dictionaries[lang].vendors.cats).toHaveLength(6);
      expect(directoryCopy[lang].commission).toContain('5%');
      expect(Object.values(directoryCopy[lang]).every(v => v.trim().length > 0)).toBe(true);
      expect(sampleVendors).toHaveLength(5);
      sampleVendors.forEach(v => {
        expect(v.description[lang].length).toBeGreaterThan(80);
        expect(v.location[lang].length).toBeGreaterThan(0);
        expect(v.images.length).toBeGreaterThan(1);
      });
    }
  });

  it('filters all six categories and updates content in Greek and Italian', () => {
    localStorage.setItem('kalesma-lang', 'en');
    render(<I18nProvider><Harness /></I18nProvider>);
    expect(screen.getAllByRole('article')).toHaveLength(5);
    dictionaries.en.vendors.cats.forEach((cat, i) => {
      fireEvent.click(screen.getByRole('button', { name: cat, exact: true }));
      expect(screen.getAllByRole('article')).toHaveLength(sampleVendors.filter(v => v.categories.includes(i)).length);
    });
    fireEvent.click(screen.getByRole('button', { name: 'All', exact: true }));
    fireEvent.click(screen.getByRole('button', { name: 'EL', exact: true }));
    expect(screen.getAllByRole('button', { name: directoryCopy.el.request })).toHaveLength(5);
    expect(screen.getByText(sampleVendors[0]!.description.el)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'IT', exact: true }));
    expect(screen.getAllByRole('button', { name: directoryCopy.it.request })).toHaveLength(5);
    expect(screen.getByText(sampleVendors[0]!.description.it)).toBeInTheDocument();
  });

  it('opens galleries, advances images and validates a clearly labeled request preview', () => {
    localStorage.setItem('kalesma-lang', 'en');
    render(<I18nProvider><VendorDirectory /></I18nProvider>);
    fireEvent.click(screen.getAllByRole('button', { name: 'Gallery', exact: true })[0]!);
    const dialog = within(screen.getByRole('dialog'));
    expect(dialog.getByText('1 / 3')).toBeInTheDocument();
    fireEvent.click(dialog.getByRole('button', { name: 'Next image' }));
    expect(dialog.getByText('2 / 3')).toBeInTheDocument();
    fireEvent.click(dialog.getByRole('button', { name: 'Previous image' }));
    expect(dialog.getByText('1 / 3')).toBeInTheDocument();
    fireEvent.click(dialog.getByRole('button', { name: directoryCopy.en.request }));
    const name = dialog.getByLabelText(dictionaries.en.auth.name);
    expect(name).toBeRequired();
    fireEvent.change(name, { target: { value: 'Maria' } });
    fireEvent.change(dialog.getByLabelText(dictionaries.en.auth.email), { target: { value: 'maria@example.com' } });
    fireEvent.change(dialog.getByLabelText('Event date'), { target: { value: '2026-09-12' } });
    fireEvent.change(dialog.getByLabelText('Tell us what you need'), { target: { value: 'Wedding photography' } });
    fireEvent.click(dialog.getByRole('checkbox'));
    fireEvent.click(dialog.getByRole('button', { name: 'Preview request' }));
    expect(dialog.getByRole('status')).toHaveTextContent('it has not been sent and is not a booking');
    fireEvent.click(dialog.getByRole('button', { name: 'Edit' }));
    expect(dialog.getByLabelText(dictionaries.en.auth.name)).toHaveValue('Maria');
    fireEvent.click(dialog.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});