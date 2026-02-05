import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { openai } from "./replit_integrations/audio/client"; // Reusing the OpenAI client config
import { registerChatRoutes } from "./replit_integrations/chat";

const JWT_SECRET = process.env.SESSION_SECRET || "default_secret_key_change_me";

// Middleware to verify JWT
const authenticateToken = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ message: "Unauthorized" });

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) return res.status(401).json({ message: "Invalid token" });
    (req as any).user = user;
    next();
  });
};

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Auth Routes
  app.post(api.auth.signup.path, async (req, res) => {
    try {
      const input = api.auth.signup.input.parse(req.body);
      
      const existingUser = await storage.getUserByEmail(input.email);
      if (existingUser) {
        return res.status(400).json({ message: "Email already in use" });
      }

      const hashedPassword = await bcrypt.hash(input.password, 10);
      const user = await storage.createUser({ ...input, password: hashedPassword });
      
      const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '24h' });
      
      res.status(201).json({ token, user });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.post(api.auth.login.path, async (req, res) => {
    try {
      const { email, password } = req.body;
      const user = await storage.getUserByEmail(email);
      
      if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '24h' });
      res.json({ token, user });
    } catch (err) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Client Routes
  app.get(api.clients.list.path, authenticateToken, async (req, res) => {
    const userId = (req as any).user.id;
    const clients = await storage.getClients(userId);
    res.json(clients);
  });

  app.post(api.clients.create.path, authenticateToken, async (req, res) => {
    try {
      const input = api.clients.create.input.parse(req.body);
      const userId = (req as any).user.id;
      
      // Plan limits
      const user = await storage.getUser(userId);
      const clients = await storage.getClients(userId);
      
      const limits: Record<string, number> = {
        basic: 3,
        standard: 10,
        premium: Infinity
      };
      
      const limit = limits[user?.plan || "basic"];
      if (clients.length >= limit) {
        return res.status(403).json({ message: `Plan limit reached (${limit} clients). Upgrade to add more.` });
      }

      const client = await storage.createClient({ ...input, userId });
      res.status(201).json(client);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.get(api.clients.get.path, authenticateToken, async (req, res) => {
    const client = await storage.getClient(Number(req.params.id));
    if (!client) return res.status(404).json({ message: "Client not found" });
    
    // Simple ownership check
    if (client.userId !== (req as any).user.id) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    res.json(client);
  });

  // Campaign Routes
  app.post(api.campaigns.generate.path, authenticateToken, async (req, res) => {
    try {
      const input = api.campaigns.generate.input.parse(req.body);
      const client = await storage.getClient(input.clientId);
      
      if (!client || client.userId !== (req as any).user.id) {
        return res.status(401).json({ message: "Unauthorized access to client" });
      }

      // Generate content with OpenAI
      const prompt = `
        Generate a marketing campaign for:
        Product: ${input.product}
        Goal: ${input.goal}
        Industry: ${client.industry}
        Business Type: ${client.businessType}
        
        Return ONLY a valid JSON object with the following structure:
        {
          "campaignIdeas": ["idea1", "idea2", "idea3"],
          "angles": ["angle1", "angle2", "angle3"],
          "hooks": ["hook1", "hook2", "hook3"],
          "creativeDirections": ["direction1", "direction2", "direction3"]
        }
      `;

      const response = await openai.chat.completions.create({
        model: "gpt-5.1",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      });

      const responseText = response.choices[0].message.content || "{}";
      let content;
      try {
        content = JSON.parse(responseText);
        // Ensure all required fields exist
        content = {
          campaignIdeas: content.campaignIdeas || [],
          angles: content.angles || [],
          hooks: content.hooks || [],
          creativeDirections: content.creativeDirections || []
        };
      } catch (e) {
        console.error("Failed to parse OpenAI response:", responseText);
        throw new Error("Invalid response from AI");
      }
      
      const campaign = await storage.createCampaign({
        clientId: input.clientId,
        product: input.product,
        goal: input.goal,
        generatedContent: content,
      });

      res.status(201).json(campaign);
    } catch (err) {
      console.error(err);
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Failed to generate campaign" });
      }
    }
  });

  app.get(api.campaigns.get.path, authenticateToken, async (req, res) => {
    const campaign = await storage.getCampaign(Number(req.params.id));
    if (!campaign) return res.status(404).json({ message: "Campaign not found" });
    
    // Check ownership via client
    const client = await storage.getClient(campaign.clientId);
    if (!client || client.userId !== (req as any).user.id) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    res.json(campaign);
  });

  // Chat Routes (Optional, but good to have registered if needed)
  registerChatRoutes(app);

  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const existingUser = await storage.getUserByEmail("demo@agency.com");
  if (!existingUser) {
    const hashedPassword = await bcrypt.hash("password123", 10);
    const user = await storage.createUser({
      email: "demo@agency.com",
      password: hashedPassword,
      agencyName: "Demo Agency",
      plan: "standard"
    });
    
    // Create some demo clients
    await storage.createClient({ userId: user.id, name: "Acme Corp", businessType: "SaaS", industry: "Technology" });
    await storage.createClient({ userId: user.id, name: "Local Bakery", businessType: "Retail", industry: "Food & Beverage" });
    await storage.createClient({ userId: user.id, name: "TechStart", businessType: "Startup", industry: "Fintech" });
    
    console.log("Database seeded with demo user and clients");
  }
}
