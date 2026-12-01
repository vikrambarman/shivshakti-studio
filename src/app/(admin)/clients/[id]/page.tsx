import { auth } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Mail, Phone, MapPin, Building2, FileText, FolderKanban, Package, Receipt } from "lucide-react";
import Link from "next/link";
import { EditClientDialog } from "@/components/shared/edit-client-dialog"; // Niche banayenge

// ✅ Next.js 15/16 Params Fix
export default async function ClientDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  const session = await auth();
  if (!session || session.user.role === "CLIENT") redirect("/overview");

  const client = await db.client.findUnique({
    where: { id },
    include: {
      projects: { orderBy: { createdAt: "desc" }, take: 5 },
      subscriptions: { 
        include: { masterService: true }, 
        orderBy: { expiryDate: "asc" } 
      },
      invoices: { orderBy: { createdAt: "desc" }, take: 5 },
    },
  });

  if (!client) notFound();

  const totalDue = client.invoices.reduce((sum, inv) => sum + (inv.totalAmount - inv.amountPaid), 0);

  return (
    <>
      <div className="space-y-6 page-transition">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">{client.companyName}</h1>
            <p className="text-white/60">{client.contactPerson} · Added {formatDate(client.createdAt)}</p>
          </div>
          <EditClientDialog client={client} />
        </div>

        {/* Contact Info Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <InfoCard icon={Mail} label="Email" value={client.email} />
          <InfoCard icon={Phone} label="Phone" value={client.phone} />
          <InfoCard icon={Building2} label="GSTIN" value={client.gstin || "N/A"} />
          <InfoCard icon={MapPin} label="Address" value={`${client.city || ""}, ${client.state || ""}`} />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Projects */}
          <Card className="glass-card border-white/10 bg-white/5">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-white flex items-center gap-2">
                <FolderKanban className="h-5 w-5 text-indigo-400" /> Projects
              </CardTitle>
              <Link href="/projects" className="text-xs text-indigo-400 hover:text-indigo-300">View all</Link>
            </CardHeader>
            <CardContent>
              {client.projects.length === 0 ? (
                <p className="text-sm text-white/50">No projects yet.</p>
              ) : (
                <div className="space-y-3">
                  {client.projects.map((p) => (
                    <Link key={p.id} href={`/projects/${p.id}`} className="block">
                      <div className="flex items-center justify-between p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                        <div>
                          <p className="text-sm font-medium text-white">{p.name}</p>
                          <p className="text-xs text-white/50">{p.status.replace("_", " ")}</p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Subscriptions */}
          <Card className="glass-card border-white/10 bg-white/5">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-white flex items-center gap-2">
                <Package className="h-5 w-5 text-emerald-400" /> Active Services
              </CardTitle>
              <Link href="/subscriptions" className="text-xs text-emerald-400 hover:text-emerald-300">View all</Link>
            </CardHeader>
            <CardContent>
              {client.subscriptions.length === 0 ? (
                <p className="text-sm text-white/50">No active services.</p>
              ) : (
                <div className="space-y-3">
                  {client.subscriptions.map((s) => (
                    <div key={s.id} className="flex items-center justify-between p-3 rounded-lg bg-white/5">
                      <div>
                        <p className="text-sm font-medium text-white">{s.masterService.name}</p>
                        <p className="text-xs text-white/50">Expires {formatDate(s.expiryDate)}</p>
                      </div>
                      <span className="text-sm font-bold text-white">{formatCurrency(s.customPrice ?? s.masterService.basePrice)}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Invoices */}
          <Card className="glass-card border-white/10 bg-white/5 lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-white flex items-center gap-2">
                <Receipt className="h-5 w-5 text-amber-400" /> Recent Invoices
              </CardTitle>
              <div className="text-right">
                <p className="text-xs text-white/50">Total Outstanding</p>
                <p className="text-lg font-bold text-amber-400">{formatCurrency(totalDue)}</p>
              </div>
            </CardHeader>
            <CardContent>
              {client.invoices.length === 0 ? (
                <p className="text-sm text-white/50">No invoices generated yet.</p>
              ) : (
                <div className="space-y-2">
                  {client.invoices.map((inv) => (
                    <Link key={inv.id} href={`/billing/${inv.id}`} className="block">
                      <div className="flex items-center justify-between p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                        <div>
                          <p className="text-sm font-medium text-white">{inv.invoiceNumber}</p>
                          <p className="text-xs text-white/50">{formatDate(inv.createdAt)}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold text-white">{formatCurrency(inv.totalAmount)}</p>
                          <span className={`text-xs ${inv.status === "PAID" ? "text-emerald-400" : "text-amber-400"}`}>
                            {inv.status}
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}

function InfoCard({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <Card className="glass-card border-white/10 bg-white/5">
      <CardContent className="p-4 flex items-center gap-4">
        <div className="h-10 w-10 rounded-lg bg-indigo-500/20 flex items-center justify-center">
          <Icon className="h-5 w-5 text-indigo-400" />
        </div>
        <div>
          <p className="text-xs text-white/50">{label}</p>
          <p className="text-sm font-medium text-white truncate">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}