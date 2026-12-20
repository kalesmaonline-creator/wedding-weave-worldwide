import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Check, Copy, Loader2, Play, Sparkles, X } from "lucide-react";
import { useEffect, useState } from "react";
import { PageShell } from "@/components/site";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  approveSalesEmail, dismissSalesDraft, draftRewardMessage, generateB2bProposals, getSalesDashboard, markSalesProposalSent, quickSalesReply,
  runSalesManagerNow, setB2bStage, updateSalesSettings,
} from "@/lib/sales-manager.functions";
import {
  B2B_CATEGORIES, B2B_CITIES, B2B_STAGES, B2B_STAGE_LABEL, MAX_DAILY_CAP, QUICK_REPLY_MAX, SALES_KIND_LABEL, SALES_LANG_LABEL, SALES_STATUS_LABEL, TRIGGER_LABEL,
  reasonLabel, type B2bStage,
} from "@/lib/sales-manager";

export const Route = createFileRoute("/_authenticated/admin_/sales-manager")({
  head: () => ({ meta: [{ title: "AI Sales Manager — Kalesma" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: SalesManagerPage,
});

type Dashboard = Awaited<ReturnType<typeof getSalesDashboard>>;
type LogRow = Dashboard["logs"][number];
const DASHBOARD_KEY = ["sales-manager-dashboard"];
const SENDABLE_KINDS = ["couple", "vendor_welcome", "reward"];
const fmt = (iso: string | null | undefined) => (iso ? new Date(iso).toLocaleString("el-GR", { dateStyle: "short", timeStyle: "short" }) : "—");

function CopyButton({ value }: { value: string }) {
  const [done, setDone] = useState(false);
  return (
    <Button type="button" size="sm" variant="outline" onClick={async () => {
      try { await navigator.clipboard.writeText(value); setDone(true); setTimeout(() => setDone(false), 1500); } catch { setDone(false); }
    }}>
      {done ? <Check className="mr-1 h-4 w-4" /> : <Copy className="mr-1 h-4 w-4" />}{done ? "Αντιγράφηκε" : "Αντιγραφή"}
    </Button>
  );
}

function SalesManagerPage() {
  const queryClient = useQueryClient();
  const load = useServerFn(getSalesDashboard);
  const save = useServerFn(updateSalesSettings);
  const runNow = useServerFn(runSalesManagerNow);
  const { data, error, isLoading } = useQuery({ queryKey: DASHBOARD_KEY, queryFn: () => load(), retry: false });
  const refresh = () => queryClient.invalidateQueries({ queryKey: DASHBOARD_KEY });

  const [cap, setCap] = useState("30");
  const [confirmOn, setConfirmOn] = useState(false);
  const [notice, setNotice] = useState("");
  useEffect(() => { if (data) setCap(String(data.settings.dailyCap)); }, [data?.settings.dailyCap]); // eslint-disable-line react-hooks/exhaustive-deps

  const saveSettings = useMutation({
    mutationFn: (v: { autopilot: boolean; dailyCap: number }) => save({ data: v }),
    onSuccess: () => { setNotice("Οι ρυθμίσεις αποθηκεύτηκαν."); void refresh(); },
    onError: () => setNotice("Οι ρυθμίσεις δεν αποθηκεύτηκαν."),
  });
  const run = useMutation({
    mutationFn: () => runNow(),
    onSuccess: (r) => { setNotice(`Ολοκληρώθηκε: ${r.drafts} νέα προσχέδια, ${r.skipped} παραλείφθηκαν, ${r.failed} απέτυχαν.`); void refresh(); },
    onError: () => setNotice("Η εκτέλεση δεν ολοκληρώθηκε."),
  });

  if (isLoading) return <PageShell><div className="p-8"><Loader2 className="h-5 w-5 animate-spin" /></div></PageShell>;
  if (error || !data) {
    return <PageShell><div className="mx-auto max-w-xl p-8"><p className="text-sm">Απαιτείται πρόσβαση διαχειριστή.</p><Link to="/admin" className="text-sm underline">Πίσω στον πίνακα διαχείρισης</Link></div></PageShell>;
  }
  const capNumber = Math.min(MAX_DAILY_CAP, Math.max(0, Math.floor(Number(cap) || 0)));

  return (
    <PageShell>
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>AI Sales Manager</CardTitle>
            <CardDescription>Στέλνει μόνο σε όσους έχουν δώσει συγκατάθεση, με σύνδεσμο διαγραφής. Τα μηνύματα προς επαγγελματίες δεν στέλνονται ποτέ αυτόματα.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-end gap-6">
            <div className="flex items-center gap-3">
              <Switch id="autopilot" checked={data.settings.autopilot} disabled={saveSettings.isPending}
                onCheckedChange={(on) => (on ? setConfirmOn(true) : saveSettings.mutate({ autopilot: false, dailyCap: capNumber }))} />
              <Label htmlFor="autopilot">Auto-Pilot: {data.settings.autopilot ? "ΕΝΕΡΓΟ" : "ΚΛΕΙΣΤΟ"}</Label>
            </div>
            <div className="space-y-1">
              <Label htmlFor="cap">Ημερήσιο όριο αποστολών</Label>
              <div className="flex gap-2">
                <Input id="cap" type="number" min={0} max={MAX_DAILY_CAP} value={cap} onChange={(e) => setCap(e.target.value)} className="w-28" />
                <Button type="button" variant="outline" disabled={saveSettings.isPending} onClick={() => saveSettings.mutate({ autopilot: data.settings.autopilot, dailyCap: capNumber })}>Αποθήκευση</Button>
              </div>
            </div>
            <Button type="button" disabled={run.isPending} onClick={() => run.mutate()}>
              {run.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Play className="mr-2 h-4 w-4" />}Έλεγχος &amp; Αποστολή Τώρα
            </Button>
            <div className="text-sm text-muted-foreground">
              Στάλθηκαν τελευταίο 24ωρο: {data.sentLast24h} / {data.settings.dailyCap}
              {!data.providerReady && <span className="ml-2 text-destructive">Η υπηρεσία αποστολής email δεν είναι ρυθμισμένη.</span>}
            </div>
            {notice && <p className="w-full text-sm" role="status">{notice}</p>}
          </CardContent>
        </Card>

        <AlertDialog open={confirmOn} onOpenChange={setConfirmOn}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Ενεργοποίηση Auto-Pilot;</AlertDialogTitle>
              <AlertDialogDescription>
                Τα προσχέδια για ζευγάρια και νέους επαγγελματίες θα στέλνονται αυτόματα σε όσους έχουν συγκατάθεση, έως {capNumber} την ημέρα και ένα email πωλήσεων ανά άτομο κάθε 7 ημέρες. Ένα email που στάλθηκε δεν ανακαλείται.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Άκυρο</AlertDialogCancel>
              <AlertDialogAction onClick={() => saveSettings.mutate({ autopilot: true, dailyCap: capNumber })}>Ναι, ενεργοποίηση</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <Tabs defaultValue="hot">
          <TabsList className="flex h-auto flex-wrap">
            <TabsTrigger value="hot">Θερμοί Πελάτες (Ζευγάρια)</TabsTrigger>
            <TabsTrigger value="reply">Γρήγορη Απάντηση (Quick Reply AI)</TabsTrigger>
            <TabsTrigger value="history">Ιστορικό Ενεργειών</TabsTrigger>
            <TabsTrigger value="b2b">B2B Hunting</TabsTrigger>
            <TabsTrigger value="crm">B2B CRM</TabsTrigger>
          </TabsList>
          <TabsContent value="hot"><HotLeads data={data} onChange={refresh} /></TabsContent>
          <TabsContent value="b2b"><B2bProposals onChange={refresh} /></TabsContent>
          <TabsContent value="crm"><B2bCrm data={data} onChange={refresh} /></TabsContent>
          <TabsContent value="reply"><QuickReply /></TabsContent>
          <TabsContent value="history"><History logs={data.logs} onChange={refresh} /></TabsContent>
        </Tabs>
      </div>
    </PageShell>
  );
}

function DraftActions({ log, onChange }: { log: LogRow; onChange: () => void }) {
  const approve = useServerFn(approveSalesEmail);
  const dismiss = useServerFn(dismissSalesDraft);
  const [msg, setMsg] = useState("");
  const approveM = useMutation({
    mutationFn: () => approve({ data: { id: log.id } }),
    onSuccess: (r) => { setMsg(r.status === "sent" ? "Στάλθηκε" : reasonLabel(r.reason) || SALES_STATUS_LABEL[r.status] || r.status); onChange(); },
    onError: () => setMsg("Η ενέργεια δεν ολοκληρώθηκε."),
  });
  const dismissM = useMutation({ mutationFn: () => dismiss({ data: { id: log.id } }), onSuccess: onChange, onError: () => setMsg("Η ενέργεια δεν ολοκληρώθηκε.") });
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button size="sm" disabled={approveM.isPending} onClick={() => approveM.mutate()}><Check className="mr-1 h-4 w-4" />Έγκριση και αποστολή</Button>
      <Button size="sm" variant="outline" disabled={dismissM.isPending} onClick={() => dismissM.mutate()}><X className="mr-1 h-4 w-4" />Απόρριψη</Button>
      {msg && <span className="text-xs text-muted-foreground">{msg}</span>}
    </div>
  );
}

function HotLeads({ data, onChange }: { data: Dashboard; onChange: () => void }) {
  if (!data.hot.length) return <p className="py-6 text-sm text-muted-foreground">Δεν υπάρχουν ζευγάρια με σήμα αγοράς αυτή τη στιγμή.</p>;
  return (
    <div className="space-y-3 pt-4">
      {data.hot.map((h) => {
        const log = data.logs.find((l) => l.kind === "couple" && l.recipient_email === h.email);
        const premium = h.reasons.includes(TRIGGER_LABEL.checklist);
        return (
          <Card key={h.ref}>
            <CardContent className="space-y-3 pt-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-medium">{h.name || h.email}</p>
                  <p className="text-xs text-muted-foreground">{h.email} · {h.guestCount} καλεσμένοι</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline">{SALES_LANG_LABEL[h.lang]}</Badge>
                  <Badge variant="secondary">Προτεινόμενο: {premium ? "Premium 119€" : "Basic 59€"}</Badge>
                  {h.pendingOrder && <Badge>Εκκρεμής παραγγελία</Badge>}
                  {h.canEmail ? <Badge variant="outline">Με συγκατάθεση</Badge> : <Badge variant="outline">Χωρίς συγκατάθεση</Badge>}
                  <Badge variant={log?.status === "sent" ? "default" : "outline"}>{log ? SALES_STATUS_LABEL[log.status] ?? log.status : "Χωρίς email"}</Badge>
                </div>
              </div>
              <ul className="list-inside list-disc text-sm text-muted-foreground">{h.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
              {log && (log.status === "draft" || log.status === "queued") && (
                <div className="space-y-2">
                  <p className="text-sm font-medium">{log.subject}</p>
                  <p className="whitespace-pre-wrap text-sm">{log.body}</p>
                  {log.reason && <p className="text-xs text-muted-foreground">{reasonLabel(log.reason)}</p>}
                  <DraftActions log={log} onChange={onChange} />
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

function B2bProposals({ onChange }: { onChange: () => void }) {
  const generate = useServerFn(generateB2bProposals);
  const markSent = useServerFn(markSalesProposalSent);
  const [category, setCategory] = useState<string>(B2B_CATEGORIES[0]);
  const [city, setCity] = useState<string>(B2B_CITIES[0]);
  const [names, setNames] = useState("");
  const [offer, setOffer] = useState<"listing" | "partnership">("listing");
  const [sent, setSent] = useState<Record<string, boolean>>({});
  const gen = useMutation({ mutationFn: () => generate({ data: { category, city, names, offer } }), onSuccess: onChange });
  const mark = useMutation({ mutationFn: (id: string) => markSent({ data: { id } }), onSuccess: (_r, id) => { setSent((s) => ({ ...s, [id]: true })); onChange(); } });
  return (
    <div className="space-y-4 pt-4">
      <Card>
        <CardContent className="grid gap-4 pt-6 md:grid-cols-2">
          <div className="space-y-1">
            <Label>Κατηγορία</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{B2B_CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label>Πόλη</Label>
            <Select value={city} onValueChange={setCity}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{B2B_CITIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1 md:col-span-2">
            <Label htmlFor="names">Επωνυμίες (μία ανά γραμμή, έως 6)</Label>
            <Textarea id="names" rows={4} value={names} onChange={(e) => setNames(e.target.value)} maxLength={1500} />
          </div>
          <div className="space-y-1">
            <Label>Προσφορά</Label>
            <Select value={offer} onValueChange={(v) => setOffer(v as "listing" | "partnership")}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="listing">Καταχώριση</SelectItem>
                <SelectItem value="partnership">Συνεργασία</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-end">
            <Button type="button" disabled={gen.isPending} onClick={() => gen.mutate()}>
              {gen.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}Δημιουργία προτάσεων με AI
            </Button>
          </div>
        </CardContent>
      </Card>
      {gen.isError && <p className="text-sm text-destructive">Η δημιουργία δεν ολοκληρώθηκε.</p>}
      {gen.data?.map((p, i) => (
        <Card key={p.business || i}>
          <CardContent className="space-y-2 pt-6">
            <p className="font-medium">{p.business || `${category} · ${city}`}</p>
            {p.ok ? (
              <>
                <p className="text-sm font-medium">{p.subject}</p>
                <p className="whitespace-pre-wrap text-sm">{p.body}</p>
                <div className="flex flex-wrap gap-2">
                  <CopyButton value={`${p.subject}\n\n${p.body}`} />
                  <Button size="sm" variant="outline" disabled={sent[p.id] || mark.isPending || !p.id} onClick={() => mark.mutate(p.id)}>
                    {sent[p.id] ? "Σημειώθηκε" : "Σημείωση ως στάλθηκε"}
                  </Button>
                </div>
              </>
            ) : <p className="text-sm text-destructive">{reasonLabel(p.reason)}</p>}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function B2bCrm({ data, onChange }: { data: Dashboard; onChange: () => void }) {
  const setStage = useServerFn(setB2bStage);
  const reward = useServerFn(draftRewardMessage);
  const [msg, setMsg] = useState("");
  const stageM = useMutation({ mutationFn: (v: { id: string; stage: B2bStage }) => setStage({ data: v }), onSuccess: onChange, onError: () => setMsg("Η αλλαγή δεν αποθηκεύτηκε.") });
  const rewardM = useMutation({
    mutationFn: (id: string) => reward({ data: { id } }),
    onSuccess: (r) => { setMsg(r.ok ? "Το ευχαριστήριο έτοιμο ως προσχέδιο στο Ιστορικό Ενεργειών." : reasonLabel(r.reason)); onChange(); },
    onError: () => setMsg("Η ενέργεια δεν ολοκληρώθηκε."),
  });
  return (
    <div className="space-y-6 pt-4">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader><TableRow><TableHead>Επωνυμία</TableHead><TableHead>Κατηγορία</TableHead><TableHead>Πόλη</TableHead><TableHead>Στάδιο</TableHead></TableRow></TableHeader>
          <TableBody>
            {data.contacts.map((c) => (
              <TableRow key={c.id}>
                <TableCell>{c.business_name}</TableCell>
                <TableCell>{c.category ?? "—"}</TableCell>
                <TableCell>{c.city ?? "—"}</TableCell>
                <TableCell>
                  <Select value={c.stage} onValueChange={(v) => stageM.mutate({ id: c.id, stage: v as B2bStage })}>
                    <SelectTrigger className="w-52"><SelectValue /></SelectTrigger>
                    <SelectContent>{B2B_STAGES.map((s) => <SelectItem key={s} value={s}>{B2B_STAGE_LABEL[s]}</SelectItem>)}</SelectContent>
                  </Select>
                </TableCell>
              </TableRow>
            ))}
            {!data.contacts.length && <TableRow><TableCell colSpan={4} className="text-muted-foreground">Δεν υπάρχουν επαγγελματίες ακόμα.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </div>
      <div className="space-y-2">
        <h3 className="font-medium">Κορυφαίοι συνεργάτες</h3>
        {msg && <p className="text-sm" role="status">{msg}</p>}
        {data.top.length === 0 && <p className="text-sm text-muted-foreground">Κανένας συνεργάτης δεν έχει φέρει ακόμα ζευγάρια.</p>}
        {data.top.map((p) => (
          <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border p-3 text-sm">
            <span>{p.name} · κωδικός {p.code} · {p.purchases} αγορές · {p.signups} εγγραφές</span>
            <Button size="sm" variant="outline" disabled={rewardM.isPending} onClick={() => rewardM.mutate(p.id)}>Ευχαριστήριο μήνυμα</Button>
          </div>
        ))}
      </div>
    </div>
  );
}

function QuickReply() {
  const reply = useServerFn(quickSalesReply);
  const [message, setMessage] = useState("");
  const [lang, setLang] = useState<"auto" | "el" | "en" | "it">("auto");
  const m = useMutation({ mutationFn: () => reply({ data: { message, lang } }) });
  return (
    <div className="space-y-3 pt-4">
      <Label htmlFor="client-message">Μήνυμα πελάτη (WhatsApp ή email)</Label>
      <Textarea id="client-message" rows={6} value={message} maxLength={QUICK_REPLY_MAX} onChange={(e) => setMessage(e.target.value)} />
      <div className="space-y-1">
        <Label>Γλώσσα απάντησης</Label>
        <Select value={lang} onValueChange={(v) => setLang(v as "auto" | "el" | "en" | "it")}>
          <SelectTrigger className="w-64"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="auto">Αυτόματα (όπως το μήνυμα)</SelectItem>
            <SelectItem value="el">Ελληνικά</SelectItem>
            <SelectItem value="en">Αγγλικά</SelectItem>
            <SelectItem value="it">Ιταλικά</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <Button type="button" disabled={m.isPending || message.trim().length < 5} onClick={() => m.mutate()}>
        {m.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}Παραγωγή απάντησης
      </Button>
      {m.isError && <p className="text-sm text-destructive">Η απάντηση δεν δημιουργήθηκε.</p>}
      {m.data && (m.data.ok ? (
        <Card><CardContent className="space-y-3 pt-6"><Badge variant="outline">{SALES_LANG_LABEL[m.data.lang]}</Badge><p className="whitespace-pre-wrap text-sm">{m.data.reply}</p><CopyButton value={m.data.reply} /></CardContent></Card>
      ) : <p className="text-sm text-destructive">{reasonLabel(m.data.reason)}</p>)}
    </div>
  );
}

function History({ logs, onChange }: { logs: LogRow[]; onChange: () => void }) {
  const [kind, setKind] = useState("all");
  const [status, setStatus] = useState("all");
  const [from, setFrom] = useState("");
  const rows = logs.filter((l) => (kind === "all" || l.kind === kind) && (status === "all" || l.status === status) && (!from || l.created_at >= from));
  return (
    <div className="space-y-4 pt-4">
      <div className="flex flex-wrap items-end gap-4">
        <div className="space-y-1">
          <Label>Τύπος</Label>
          <Select value={kind} onValueChange={setKind}>
            <SelectTrigger className="w-52"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="all">Όλοι</SelectItem>{Object.entries(SALES_KIND_LABEL).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label>Κατάσταση</Label>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="all">Όλες</SelectItem>{Object.entries(SALES_STATUS_LABEL).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="from">Από ημερομηνία</Label>
          <Input id="from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="w-44" />
        </div>
      </div>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader><TableRow><TableHead>Ημερομηνία</TableHead><TableHead>Τύπος</TableHead><TableHead>Παραλήπτης</TableHead><TableHead>Θέμα</TableHead><TableHead>Κατάσταση</TableHead><TableHead /></TableRow></TableHeader>
          <TableBody>
            {rows.map((l) => (
              <TableRow key={l.id}>
                <TableCell className="whitespace-nowrap">{fmt(l.created_at)}</TableCell>
                <TableCell>{SALES_KIND_LABEL[l.kind] ?? l.kind}</TableCell>
                <TableCell>{l.recipient_name || l.recipient_email || "—"}</TableCell>
                <TableCell className="max-w-xs truncate">{l.subject ?? "—"}</TableCell>
                <TableCell>
                  <Badge variant="outline">{SALES_STATUS_LABEL[l.status] ?? l.status}</Badge>
                  {l.reason && <p className="mt-1 text-xs text-muted-foreground">{reasonLabel(l.reason)}</p>}
                </TableCell>
                <TableCell>{SENDABLE_KINDS.includes(l.kind) && l.recipient_email && (l.status === "draft" || l.status === "queued") ? <DraftActions log={l} onChange={onChange} /> : null}</TableCell>
              </TableRow>
            ))}
            {!rows.length && <TableRow><TableCell colSpan={6} className="text-muted-foreground">Δεν υπάρχουν καταγραφές.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
