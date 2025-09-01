import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertUserSchema,
  insertProfileSchema,
  insertMoodEntrySchema,
  insertHabitTrackingSchema,
  insertExpenseSchema,
  insertBudgetSchema,
  insertCommunityGroupSchema,
  insertGroupMessageSchema,
  insertAiConversationSchema,
} from "@shared/schema";
import { z } from "zod";
import IntaSend from "intasend-node";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth routes
  app.post("/api/auth/signup", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      const user = await storage.createUser(userData);
      
      // Create profile
      await storage.createProfile({
        userId: user.id,
        preferences: { theme: "light", notifications: true },
      });

      res.json({ 
        user: { 
          id: user.id, 
          email: user.email, 
          fullName: user.fullName,
          university: user.university,
          isPremium: user.isPremium || false
        } 
      });
    } catch (error) {
      res.status(400).json({ message: "Invalid user data" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      if (!email) {
        return res.status(401).json({ message: "Email is required" });
      }
      
      const user = await storage.getUserByEmail(email);
      
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // For demo purposes, we'll accept any password for existing users
      // In production, you would validate the hashed password here
      res.json({ 
        user: { 
          id: user.id, 
          email: user.email, 
          fullName: user.fullName,
          university: user.university,
          isPremium: user.isPremium || false
        } 
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ message: "Login failed" });
    }
  });

  // User routes
  app.get("/api/users/:id", async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      // Return user data in consistent format
      res.json({
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        university: user.university,
        isPremium: user.isPremium || false,
        username: user.username
      });
    } catch (error) {
      console.error('Get user error:', error);
      res.status(500).json({ message: "Failed to get user" });
    }
  });

  app.get("/api/users/:id/profile", async (req, res) => {
    try {
      const profile = await storage.getProfile(req.params.id);
      res.json(profile || null);
    } catch (error) {
      res.status(500).json({ message: "Failed to get profile" });
    }
  });

  // Mood tracking routes
  app.get("/api/mood/:userId", async (req, res) => {
    try {
      const entries = await storage.getMoodEntries(req.params.userId);
      res.json(entries);
    } catch (error) {
      res.status(500).json({ message: "Failed to get mood entries" });
    }
  });

  app.post("/api/mood", async (req, res) => {
    try {
      const entryData = insertMoodEntrySchema.parse(req.body);
      const entry = await storage.createMoodEntry(entryData);
      res.json(entry);
    } catch (error) {
      res.status(400).json({ message: "Invalid mood entry data" });
    }
  });

  app.get("/api/mood/:userId/stats", async (req, res) => {
    try {
      const days = parseInt(req.query.days as string) || 7;
      const stats = await storage.getMoodStats(req.params.userId, days);
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to get mood stats" });
    }
  });

  // Habit tracking routes
  app.get("/api/habits/:userId/:date", async (req, res) => {
    try {
      const tracking = await storage.getHabitTracking(req.params.userId, req.params.date);
      res.json(tracking || null);
    } catch (error) {
      res.status(500).json({ message: "Failed to get habit tracking" });
    }
  });

  app.post("/api/habits", async (req, res) => {
    try {
      const trackingData = insertHabitTrackingSchema.parse(req.body);
      const tracking = await storage.createHabitTracking(trackingData);
      res.json(tracking);
    } catch (error) {
      res.status(400).json({ message: "Invalid habit tracking data" });
    }
  });

  app.put("/api/habits/:userId/:date", async (req, res) => {
    try {
      const updates = req.body;
      const tracking = await storage.updateHabitTracking(req.params.userId, req.params.date, updates);
      res.json(tracking);
    } catch (error) {
      res.status(400).json({ message: "Failed to update habit tracking" });
    }
  });

  app.get("/api/habits/:userId/stats", async (req, res) => {
    try {
      const days = parseInt(req.query.days as string) || 7;
      const stats = await storage.getHabitStats(req.params.userId, days);
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to get habit stats" });
    }
  });

  // Financial tracking routes
  app.get("/api/expenses/:userId", async (req, res) => {
    try {
      const expenses = await storage.getExpenses(req.params.userId);
      res.json(expenses);
    } catch (error) {
      res.status(500).json({ message: "Failed to get expenses" });
    }
  });

  app.post("/api/expenses", async (req, res) => {
    try {
      const expenseData = insertExpenseSchema.parse(req.body);
      const expense = await storage.createExpense(expenseData);
      res.json(expense);
    } catch (error) {
      res.status(400).json({ message: "Invalid expense data" });
    }
  });

  app.get("/api/expenses/:userId/categories/:month", async (req, res) => {
    try {
      const categories = await storage.getExpensesByCategory(req.params.userId, req.params.month);
      res.json(categories);
    } catch (error) {
      res.status(500).json({ message: "Failed to get expense categories" });
    }
  });

  app.get("/api/budget/:userId/:month", async (req, res) => {
    try {
      const budget = await storage.getBudget(req.params.userId, req.params.month);
      res.json(budget || null);
    } catch (error) {
      res.status(500).json({ message: "Failed to get budget" });
    }
  });

  app.post("/api/budget", async (req, res) => {
    try {
      const budgetData = insertBudgetSchema.parse(req.body);
      const budget = await storage.createBudget(budgetData);
      res.json(budget);
    } catch (error) {
      res.status(400).json({ message: "Invalid budget data" });
    }
  });

  // Community routes
  app.get("/api/groups/:university", async (req, res) => {
    try {
      const groups = await storage.getCommunityGroups(req.params.university);
      res.json(groups);
    } catch (error) {
      res.status(500).json({ message: "Failed to get community groups" });
    }
  });

  app.get("/api/groups/user/:userId", async (req, res) => {
    try {
      const groups = await storage.getUserGroups(req.params.userId);
      res.json(groups);
    } catch (error) {
      res.status(500).json({ message: "Failed to get user groups" });
    }
  });

  app.post("/api/groups", async (req, res) => {
    try {
      const groupData = insertCommunityGroupSchema.parse(req.body);
      const group = await storage.createCommunityGroup(groupData);
      res.json(group);
    } catch (error) {
      res.status(400).json({ message: "Invalid group data" });
    }
  });

  app.post("/api/groups/:groupId/join", async (req, res) => {
    try {
      const { userId } = req.body;
      const member = await storage.joinGroup(req.params.groupId, userId);
      res.json(member);
    } catch (error) {
      res.status(400).json({ message: "Failed to join group" });
    }
  });

  app.get("/api/groups/:groupId/messages", async (req, res) => {
    try {
      const messages = await storage.getGroupMessages(req.params.groupId);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ message: "Failed to get group messages" });
    }
  });

  app.post("/api/groups/:groupId/messages", async (req, res) => {
    try {
      const messageData = insertGroupMessageSchema.parse({
        ...req.body,
        groupId: req.params.groupId,
      });
      const message = await storage.createGroupMessage(messageData);
      res.json(message);
    } catch (error) {
      res.status(400).json({ message: "Invalid message data" });
    }
  });

  // AI conversation routes
  app.get("/api/ai/:userId/conversations", async (req, res) => {
    try {
      const conversations = await storage.getAiConversations(req.params.userId);
      res.json(conversations);
    } catch (error) {
      res.status(500).json({ message: "Failed to get conversations" });
    }
  });

  app.post("/api/ai/conversation", async (req, res) => {
    try {
      const { userId, message } = req.body;
      
      // Simple AI response logic - in production, integrate with actual AI service
      const sentiment = analyzeSentiment(message);
      const response = generateAiResponse(message, sentiment);
      
      const conversation = await storage.createAiConversation({
        userId,
        message,
        response,
        sentiment,
      });
      
      res.json(conversation);
    } catch (error) {
      res.status(400).json({ message: "Failed to create AI conversation" });
    }
  });

  // Payment routes using IntaSend for premium upgrades
  const intaSend = new IntaSend(
    process.env.INTASEND_SECRET_KEY || 'test_token',
    process.env.INTASEND_PUBLISHABLE_KEY || 'test_key',
    process.env.NODE_ENV !== 'production'
  );

  app.post("/api/payment/initiate", async (req, res) => {
    try {
      const { userId, phoneNumber } = req.body;
      
      if (!phoneNumber || !userId) {
        return res.status(400).json({ message: "Phone number and user ID are required" });
      }

      // Format phone number for Kenya (ensure it starts with 254)
      const formattedPhone = phoneNumber.startsWith('254') ? phoneNumber : `254${phoneNumber.substring(1)}`;
      
      const paymentData = {
        phone_number: formattedPhone,
        amount: 250, // KES 250 for premium access
        currency: "KES",
        reference: `PREMIUM_${userId}_${Date.now()}`,
        comment: "Campus Mojo Premium Upgrade",
        redirect_url: `${process.env.FRONTEND_URL || 'http://localhost:5000'}/community?payment=success`
      };

      const collection = intaSend.collection();
      const response = await collection.charge(paymentData);
      
      // Store payment reference for verification
      await storage.createPaymentRecord({
        userId,
        reference: paymentData.reference,
        amount: 250,
        status: 'pending',
        phoneNumber: formattedPhone
      });

      res.json({
        success: true,
        checkout_url: response.url,
        reference: paymentData.reference,
        message: "Payment initiated. Please complete on your phone."
      });
    } catch (error) {
      console.error('Payment initiation error:', error);
      res.status(500).json({ message: "Failed to initiate payment" });
    }
  });

  app.post("/api/payment/mpesa-stk", async (req, res) => {
    try {
      const { userId, phoneNumber } = req.body;
      
      if (!phoneNumber || !userId) {
        return res.status(400).json({ message: "Phone number and user ID are required" });
      }

      // Format phone number for Kenya
      const formattedPhone = phoneNumber.startsWith('254') ? phoneNumber : `254${phoneNumber.substring(1)}`;
      
      const paymentData = {
        phone_number: formattedPhone,
        amount: 250,
        currency: "KES",
        reference: `PREMIUM_${userId}_${Date.now()}`,
        comment: "Campus Mojo Premium Access"
      };

      const collection = intaSend.collection();
      const response = await collection.mpesaStkPush({
        phone_number: formattedPhone,
        amount: 250,
        api_ref: paymentData.reference,
        narrative: "Campus Mojo Premium Access"
      });
      
      // Store payment reference
      await storage.createPaymentRecord({
        userId,
        reference: paymentData.reference,
        amount: 250,
        status: 'pending',
        phoneNumber: formattedPhone
      });

      res.json({
        success: true,
        reference: paymentData.reference,
        message: "STK push sent to your phone. Please enter your MPesa PIN to complete payment.",
        ...response
      });
    } catch (error) {
      console.error('MPesa STK error:', error);
      res.status(500).json({ message: "Failed to send STK push" });
    }
  });

  app.get("/api/payment/status/:reference", async (req, res) => {
    try {
      const reference = req.params.reference;
      const collection = intaSend.collection();
      const response = await collection.status({ invoice_id: reference });
      
      // Update payment status in our database
      if (response.invoice && response.invoice.state === 'COMPLETE') {
        await storage.updatePaymentStatus(reference, 'completed');
        
        // Upgrade user to premium
        const userId = reference.split('_')[1];
        await storage.upgradeUserToPremium(userId);
      } else if (response.invoice && response.invoice.state === 'FAILED') {
        await storage.updatePaymentStatus(reference, 'failed');
      }

      res.json(response);
    } catch (error) {
      console.error('Payment status error:', error);
      res.status(500).json({ message: "Failed to check payment status" });
    }
  });

  // Webhook to handle payment notifications from IntaSend
  app.post("/api/payment/webhook", async (req, res) => {
    try {
      const payload = req.body;
      
      if (payload.invoice && payload.invoice.state === 'COMPLETE') {
        const reference = payload.invoice.invoice_id;
        await storage.updatePaymentStatus(reference, 'completed');
        
        // Extract user ID from reference and upgrade to premium
        const userId = reference.split('_')[1];
        if (userId) {
          await storage.upgradeUserToPremium(userId);
        }
      }

      res.json({ status: 'received' });
    } catch (error) {
      console.error('Webhook error:', error);
      res.status(500).json({ message: "Webhook processing failed" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Simple AI logic - replace with actual AI service integration
function analyzeSentiment(message: string): string {
  const lowerMessage = message.toLowerCase();
  const positiveWords = ['good', 'great', 'happy', 'excited', 'amazing', 'wonderful'];
  const negativeWords = ['bad', 'sad', 'stressed', 'worried', 'anxious', 'tired', 'exhausted'];
  
  const positiveCount = positiveWords.filter(word => lowerMessage.includes(word)).length;
  const negativeCount = negativeWords.filter(word => lowerMessage.includes(word)).length;
  
  if (positiveCount > negativeCount) return 'positive';
  if (negativeCount > positiveCount) return 'negative';
  return 'neutral';
}

function generateAiResponse(message: string, sentiment: string): string {
  const responses = {
    positive: [
      "That's wonderful to hear! It sounds like you're doing well. Keep up the positive momentum!",
      "I'm glad you're feeling good! What's been helping you maintain this positive outlook?",
      "Your positive energy is great! Remember to celebrate these good moments."
    ],
    negative: [
      "I understand you're going through a tough time. Remember that it's okay to feel this way, and you're not alone.",
      "It sounds challenging. Would you like to talk about what's been bothering you, or explore some coping strategies?",
      "Thank you for sharing how you're feeling. Sometimes talking about it can help. What's one small thing that might make today a bit better?"
    ],
    neutral: [
      "Thanks for checking in! How has your day been so far?",
      "I appreciate you sharing. Is there anything specific on your mind today?",
      "How are you taking care of yourself today? Any wins, no matter how small?"
    ]
  };

  const categoryResponses = responses[sentiment as keyof typeof responses];
  return categoryResponses[Math.floor(Math.random() * categoryResponses.length)];
}
