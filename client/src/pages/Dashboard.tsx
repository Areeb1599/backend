import { Layout } from "@/components/Layout";
import { StatCard } from "@/components/StatCard";
import { Users, Zap, TrendingUp, Plus } from "lucide-react";
import { useClients } from "@/hooks/use-clients";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  const { data: clients, isLoading } = useClients();

  // Mock data for stats - in real app, fetch from backend
  const totalClients = clients?.length || 0;
  const activeCampaigns = 12; // Example
  const totalLeads = 438; // Example

  return (
    <Layout>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-4xl font-bold font-display tracking-tight text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-2 text-lg">Overview of your agency's performance.</p>
        </div>
        <Link href="/clients">
          <Button size="lg" className="rounded-xl shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all gap-2">
            <Plus className="w-5 h-5" />
            New Client
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <StatCard 
          title="Total Clients" 
          value={isLoading ? "-" : totalClients} 
          icon={Users}
          trend="+2"
          trendUp={true}
        />
        <StatCard 
          title="Active Campaigns" 
          value={activeCampaigns} 
          icon={Zap}
          trend="+15%"
          trendUp={true}
        />
        <StatCard 
          title="Total Leads Generated" 
          value={totalLeads} 
          icon={TrendingUp}
          trend="+8%"
          trendUp={true}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold font-display">Recent Clients</h3>
            <Link href="/clients" className="text-sm font-medium text-primary hover:underline">View all</Link>
          </div>
          
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-muted/50 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : clients && clients.length > 0 ? (
            <div className="space-y-3">
              {clients.slice(0, 5).map((client) => (
                <Link key={client.id} href={`/clients/${client.id}`}>
                  <div className="flex items-center justify-between p-4 rounded-xl bg-muted/30 hover:bg-muted/70 transition-colors cursor-pointer group">
                    <div>
                      <p className="font-semibold text-foreground group-hover:text-primary transition-colors">{client.name}</p>
                      <p className="text-sm text-muted-foreground">{client.industry}</p>
                    </div>
                    <div className="h-8 w-8 rounded-full bg-background border border-border flex items-center justify-center text-muted-foreground">
                      <Users className="h-4 w-4" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-muted/20 rounded-xl border border-dashed border-border">
              <p className="text-muted-foreground mb-4">No clients yet</p>
              <Link href="/clients">
                <Button variant="outline" className="rounded-lg">Add your first client</Button>
              </Link>
            </div>
          )}
        </div>

        <div className="bg-gradient-to-br from-primary/5 to-accent/5 rounded-2xl border border-primary/10 p-6 flex flex-col justify-center items-center text-center">
          <div className="h-16 w-16 bg-gradient-to-tr from-primary to-accent rounded-2xl flex items-center justify-center mb-6 shadow-xl shadow-primary/20">
            <Zap className="h-8 w-8 text-white" />
          </div>
          <h3 className="text-2xl font-bold font-display mb-2">Create New Campaign</h3>
          <p className="text-muted-foreground mb-8 max-w-sm">
            Use our AI to generate high-converting ad angles, hooks, and creative ideas in seconds.
          </p>
          <Link href="/clients">
            <Button size="lg" className="w-full sm:w-auto rounded-xl shadow-lg shadow-primary/20">
              Start Generation
            </Button>
          </Link>
        </div>
      </div>
    </Layout>
  );
}
