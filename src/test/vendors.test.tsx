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
      expect(dictionaries[lang].vendors.cats).toHaveLength(13);
      expect(directoryCopy[lang].commission).toContain('5%');
      expect(Object.values(directoryCopy[lang]).every(v => v.trim().length > 0)).toBe(true);
      expect(sampleVendors).toHaveLength(13);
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
    expect(screen.getAllByRole('article')).toHaveLength(13);
    dictionaries.en.vendors.cats.forEach((cat, i) => {
      fireEvent.click(screen.getByRole('button', { name: cat }));
      expect(screen.getAllByRole('article')).toHaveLength(sampleVendors.filter(v => v.categories.includes(i)).length);
    });
    fireEvent.click(screen.getByRole('button', { name: 'All' }));
    fireEvent.click(screen.getByRole('button', { name: 'EL' }));
    expect(screen.getAllByRole('button', { name: directoryCopy.el.request })).toHaveLength(13);
    expect(screen.getByText(sampleVendors[0]!.description.el)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'IT' }));
    expect(screen.getAllByRole('button', { name: directoryCopy.it.request })).toHaveLength(13);
    expect(screen.getByText(sampleVendors[0]!.description.it)).toBeInTheDocument();
  });

  it('opens galleries, advances images and shows the request form for signed-in users', () => {
    localStorage.setItem('kalesma-lang', 'en');
    vi.mock('@/lib/auth', () => ({ useSession: () => ({ session: { user: { id: 'u1' } } }) }));
    renderWithProviders(<I18nProvider><VendorDirectory /></I18nProvider>);
    fireEvent.click(screen.getAllByRole('button', { name: 'Gallery' })[0]!);
    const dialog = within(screen.getByRole('dialog'));
    expect(dialog.getByText('1 / 3')).toBeInTheDocument();
    fireEvent.click(dialog.getByRole('button', { name: 'Next image' }));
    expect(dialog.getByText('2 / 3')).toBeInTheDocument();
    fireEvent.click(dialog.getByRole('button', { name: 'Previous image' }));
    expect(dialog.getByText('1 / 3')).toBeInTheDocument();
    fireEvent.click(dialog.getByRole('button', { name: directoryCopy.en.request }));
    // Sample interactions must stay clearly labeled as previews, never as delivery.
    expect(dialog.getByText(directoryCopy.en.demoForm)).toBeInTheDocument();
    expect(dialog.getByLabelText('Event date')).toBeRequired();
    expect(dialog.getByLabelText('Tell us what you need')).toBeRequired();
    expect(screen.queryByRole('dialog')).not.toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
describe('new professional categories', () => {
  it('adds invitations, bridal and rings in all three languages', () => {
    expect(dictionaries.el.vendors.cats.slice(10)).toEqual(['Προσκλητήρια & Εκτυπώσεις', 'Νυφικά & Κοστούμια', 'Βέρες & Κοσμήματα']);
    expect(dictionaries.en.vendors.cats.slice(10)).toHaveLength(3);
    expect(dictionaries.it.vendors.cats.slice(10)).toHaveLength(3);
  });
});
