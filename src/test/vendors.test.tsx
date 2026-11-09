import { launchCopy } from '@/lib/launch-copy';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// The directory renders TanStack <Link>s inside dialogs; unit tests have no router
// context, so stub the router bits the component uses.
vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-router')>();
  return {
    ...actual,
    Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a>,
    useNavigate: () => async () => undefined,
  };
});
import { VendorDirectory } from '@/components/VendorDirectory';
import { I18nProvider, dictionaries, useI18n } from '@/lib/i18n';
import { directoryCopy, sampleVendors } from '@/lib/vendors';

afterEach(cleanup);

const makeClient = () => new QueryClient({ defaultOptions: { queries: { retry: false } } });

function Harness() {
  const { setLang } = useI18n();
  return <><button onClick={() => setLang('el')}>EL</button><button onClick={() => setLang('it')}>IT</button><VendorDirectory /></>;
}

function renderWithProviders(ui: React.ReactElement) {
  return render(<QueryClientProvider client={makeClient()}>{ui}</QueryClientProvider>);
}

describe('Professional directory', () => {
  it('has complete translated sample profiles and commission text', () => {
    for (const lang of ['en', 'el', 'it'] as const) {
      expect(dictionaries[lang].vendors.cats).toHaveLength(19);
      expect(directoryCopy[lang].commission).toContain('5%');
      expect(Object.values(directoryCopy[lang]).every(v => v.trim().length > 0)).toBe(true);
      expect(sampleVendors).toHaveLength(20);
      sampleVendors.forEach(v => {
        expect(v.description[lang].length).toBeGreaterThan(80);
        expect(v.location[lang].length).toBeGreaterThan(0);
        expect(v.images.length).toBeGreaterThan(1);
      });
    }
  });

  it('filters all six categories and updates content in Greek and Italian', () => {
    localStorage.setItem('kalesma-lang', 'en');
    renderWithProviders(<I18nProvider><Harness /></I18nProvider>);
    expect(screen.getAllByRole('article')).toHaveLength(20);
    dictionaries.en.vendors.cats.forEach((cat, i) => {
      fireEvent.click(screen.getByRole('button', { name: cat }));
      expect(screen.getAllByRole('article')).toHaveLength(sampleVendors.filter(v => v.categories.includes(i)).length);
    });
    fireEvent.click(screen.getByRole('button', { name: 'All' }));
    fireEvent.click(screen.getByRole('button', { name: 'EL' }));
    expect(screen.getAllByRole('button', { name: directoryCopy.el.request })).toHaveLength(20);
    const firstVendor = sampleVendors[0];
    if (!firstVendor) throw new Error('Missing sample vendor');
    expect(screen.getByText(firstVendor.description.el)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'IT' }));
    expect(screen.getAllByRole('button', { name: directoryCopy.it.request })).toHaveLength(20);
    expect(screen.getByText(firstVendor.description.it)).toBeInTheDocument();
  });

  it('opens galleries, advances images and shows the request form for signed-in users', () => {
    localStorage.setItem('kalesma-lang', 'en');
    vi.mock('@/lib/auth', () => ({ useSession: () => ({ session: { user: { id: 'u1' } } }) }));
    renderWithProviders(<I18nProvider><VendorDirectory /></I18nProvider>);
    fireEvent.click(screen.getAllByRole('button', { name: 'Gallery' })[0] as HTMLElement);
    const dialog = within(screen.getByRole('dialog'));
    expect(dialog.getByText('1 / 3')).toBeInTheDocument();
    fireEvent.click(dialog.getByRole('button', { name: 'Next image' }));
    expect(dialog.getByText('2 / 3')).toBeInTheDocument();
    fireEvent.click(dialog.getByRole('button', { name: 'Previous image' }));
    expect(dialog.getByText('1 / 3')).toBeInTheDocument();
    fireEvent.click(dialog.getByRole('button', { name: directoryCopy.en.request }));
    // Sample profiles never accept a real request: only an informational message.
    expect(dialog.getByText(launchCopy.en.sampleRequest)).toBeInTheDocument();
    expect(dialog.queryByLabelText('Tell us what you need')).toBeNull();
    expect(screen.queryByRole('dialog')).not.toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
describe('new professional categories', () => {
  it('adds invitations, bridal and rings in all three languages', () => {
    expect(dictionaries.el.vendors.cats.slice(10, 13)).toEqual(['Προσκλητήρια & Εκτυπώσεις', 'Νυφικά & Κοστούμια', 'Βέρες & Κοσμήματα']);
    expect(dictionaries.en.vendors.cats.slice(10, 13)).toHaveLength(3);
    expect(dictionaries.it.vendors.cats.slice(10, 13)).toHaveLength(3);
  });
});

const newCategories = [
  ['photo-booth', 13], ['wedding-planner', 14], ['mobile-bar', 15],
  ['wedding-transport', 16], ['live-music', 17], ['fireworks', 18],
] as const;
describe('requested six category mappings', () => {
  it.each(newCategories)('%s has its own category and localized sample', (id, index) => {
    const vendor = sampleVendors.find(v => v.id === id);
    expect(vendor?.categories).toEqual([index]);
    for (const lang of ['el', 'en', 'it'] as const) {
      expect(dictionaries[lang].vendors.cats[index]?.length).toBeGreaterThan(0);
      expect(vendor?.description[lang].length).toBeGreaterThan(80);
    }
  });
});
