import { useState } from "react";
import { useRoute } from "wouter";
import { Layout } from "@/components/Layout";
import { useClient } from "@/hooks/use-clients";
import { useGenerateCampaign } from "@/hooks/use-campaigns";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Sparkles, Target, Zap, LayoutTemplate, Copy } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";

export default function ClientDetails() {
  const [, params] = useRoute("/clients/:id");
  const clientId = params ? parseInt(params.id) : 0;
  const { data: client, isLoading: isClientLoading } = useClient(clientId);
  const { mutate: generateCampaign, isPending: isGenerating, data: campaignResult } = useGenerateCampaign();
  const { toast } = useToast();

  const [generatedContent, setGeneratedContent] = useState<any>(null);

  const handleGenerate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    generateCampaign({
      clientId,
      product: formData.get("product") as string,
      goal: formData.get("goal") as "Leads" | "Sales",
    }, {
      onSuccess: (data) => {
        setGeneratedContent(data.generatedContent);
      }
    });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Copied to clipboard" });
  };

  if (isClientLoading) {
    return (
      <Layout>
        <div className="h-20 w-1/3 bg-muted/50 rounded-xl animate-pulse mb-8" />
        <div className="h-64 w-full bg-muted/50 rounded-2xl animate-pulse" />
      </Layout>
    );
  }

  if (!client) return <Layout><div>Client not found</div></Layout>;

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-4xl font-bold font-display tracking-tight text-foreground">{client.name}</h1>
        <div className="flex items-center gap-4 mt-2 text-muted-foreground">
          <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-medium">
            {client.industry}
          </span>
          <span>{client.businessType}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Input Form */}
        <div className="lg:col-span-1">
          <Card className="rounded-2xl shadow-sm border-border h-fit sticky top-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                New Campaign
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleGenerate} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="product">Product / Offer</Label>
                  <Input 
                    id="product" 
                    name="product" 
                    placeholder="e.g. Summer Sale Bundle" 
                    required 
                    className="rounded-xl"
                  />
                  <p className="text-xs text-muted-foreground">What are you promoting?</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="goal">Campaign Goal</Label>
                  <Select name="goal" required defaultValue="Leads">
                    <SelectTrigger className="rounded-xl">
                      <SelectValue placeholder="Select goal" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Leads">Generate Leads</SelectItem>
                      <SelectItem value="Sales">Drive Sales</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button 
                  type="submit" 
                  disabled={isGenerating} 
                  className="w-full h-12 rounded-xl text-base font-semibold shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all bg-gradient-to-r from-primary to-primary/90"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Generating Magic...
                    </>
                  ) : (
                    <>
                      <Zap className="mr-2 h-5 w-5" />
                      Generate Strategy
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Results Area */}
        <div className="lg:col-span-2 space-y-6">
          <AnimatePresence mode="wait">
            {!generatedContent && !isGenerating && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-muted/30 border border-dashed border-border rounded-2xl p-12 text-center"
              >
                <div className="h-16 w-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-bold font-display mb-2">Ready to Generate</h3>
                <p className="text-muted-foreground max-w-md mx-auto">
                  Enter your product and goal details on the left to generate a comprehensive AI marketing strategy.
                </p>
              </motion.div>
            )}

            {isGenerating && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="bg-card border border-border rounded-2xl p-12 text-center shadow-lg"
              >
                <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Loader2 className="h-8 w-8 text-primary animate-spin" />
                </div>
                <h3 className="text-xl font-bold font-display mb-2">Analyzing Market Data...</h3>
                <p className="text-muted-foreground">Our AI is crafting the perfect hooks and angles for {client.industry}.</p>
              </motion.div>
            )}

            {generatedContent && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="space-y-6"
              >
                {/* Hooks Section */}
                <div className="bg-card rounded-2xl border border-border shadow-sm p-6">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600">
                      <Target className="h-5 w-5" />
                    </div>
                    <h3 className="text-xl font-bold font-display">Viral Hooks</h3>
                  </div>
                  <div className="grid gap-4">
                    {generatedContent.hooks?.map((hook: string, i: number) => (
                      <div key={i} className="group relative bg-muted/30 p-4 rounded-xl hover:bg-muted/50 transition-colors">
                        <p className="font-medium text-lg pr-8">"{hook}"</p>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => copyToClipboard(hook)}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Ad Angles Section */}
                <div className="bg-card rounded-2xl border border-border shadow-sm p-6">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="h-10 w-10 rounded-lg bg-purple-100 flex items-center justify-center text-purple-600">
                      <LayoutTemplate className="h-5 w-5" />
                    </div>
                    <h3 className="text-xl font-bold font-display">Ad Angles</h3>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    {generatedContent.angles?.map((angle: any, i: number) => (
                      <div key={i} className="bg-muted/30 p-5 rounded-xl border border-transparent hover:border-primary/20 transition-all">
                        <h4 className="font-bold text-foreground mb-2">{angle.title}</h4>
                        <p className="text-sm text-muted-foreground leading-relaxed">{angle.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </Layout>
  );
}
