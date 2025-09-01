import { 
  type User, 
  type InsertUser,
  type Profile,
  type InsertProfile,
  type MoodEntry,
  type InsertMoodEntry,
  type HabitTracking,
  type InsertHabitTracking,
  type Expense,
  type InsertExpense,
  type Budget,
  type InsertBudget,
  type CommunityGroup,
  type InsertCommunityGroup,
  type GroupMember,
  type InsertGroupMember,
  type GroupMessage,
  type InsertGroupMessage,
  type AiConversation,
  type InsertAiConversation,
  type PaymentRecord,
  type InsertPaymentRecord
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User management
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User>;

  // Profile management
  getProfile(userId: string): Promise<Profile | undefined>;
  createProfile(profile: InsertProfile): Promise<Profile>;
  updateProfile(userId: string, updates: Partial<Profile>): Promise<Profile>;

  // Mood tracking
  getMoodEntries(userId: string, limit?: number): Promise<MoodEntry[]>;
  createMoodEntry(entry: InsertMoodEntry): Promise<MoodEntry>;
  getMoodStats(userId: string, days: number): Promise<{ average: number; count: number }>;

  // Habit tracking
  getHabitTracking(userId: string, date: string): Promise<HabitTracking | undefined>;
  createHabitTracking(tracking: InsertHabitTracking): Promise<HabitTracking>;
  updateHabitTracking(userId: string, date: string, updates: Partial<HabitTracking>): Promise<HabitTracking>;
  getHabitStats(userId: string, days: number): Promise<HabitTracking[]>;

  // Financial tracking
  getExpenses(userId: string, limit?: number): Promise<Expense[]>;
  createExpense(expense: InsertExpense): Promise<Expense>;
  getExpensesByCategory(userId: string, month: string): Promise<{ category: string; total: number }[]>;
  getBudget(userId: string, month: string): Promise<Budget | undefined>;
  createBudget(budget: InsertBudget): Promise<Budget>;
  updateBudget(userId: string, month: string, updates: Partial<Budget>): Promise<Budget>;

  // Community groups
  getCommunityGroups(university: string): Promise<CommunityGroup[]>;
  getUserGroups(userId: string): Promise<(CommunityGroup & { memberCount: number })[]>;
  createCommunityGroup(group: InsertCommunityGroup): Promise<CommunityGroup>;
  joinGroup(groupId: string, userId: string): Promise<GroupMember>;
  getGroupMessages(groupId: string, limit?: number): Promise<(GroupMessage & { userName: string })[]>;
  createGroupMessage(message: InsertGroupMessage): Promise<GroupMessage>;

  // AI conversations
  getAiConversations(userId: string, limit?: number): Promise<AiConversation[]>;
  createAiConversation(conversation: InsertAiConversation): Promise<AiConversation>;

  // Payment processing
  createPaymentRecord(payment: InsertPaymentRecord): Promise<PaymentRecord>;
  updatePaymentStatus(reference: string, status: string): Promise<PaymentRecord | undefined>;
  upgradeUserToPremium(userId: string): Promise<User>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private profiles: Map<string, Profile>;
  private moodEntries: Map<string, MoodEntry>;
  private habitTracking: Map<string, HabitTracking>;
  private expenses: Map<string, Expense>;
  private budgets: Map<string, Budget>;
  private communityGroups: Map<string, CommunityGroup>;
  private groupMembers: Map<string, GroupMember>;
  private groupMessages: Map<string, GroupMessage>;
  private aiConversations: Map<string, AiConversation>;
  private paymentRecords: Map<string, PaymentRecord>;

  constructor() {
    this.users = new Map();
    this.profiles = new Map();
    this.moodEntries = new Map();
    this.habitTracking = new Map();
    this.expenses = new Map();
    this.budgets = new Map();
    this.communityGroups = new Map();
    this.groupMembers = new Map();
    this.groupMessages = new Map();
    this.aiConversations = new Map();
    this.paymentRecords = new Map();
    
    // Add demo user
    this.initializeDemoData();
  }

  private async initializeDemoData() {
    // Create multiple demo users for testing
    const demoUsers = [
      {
        email: "amina@example.com",
        username: "amina_mwangi",
        fullName: "Amina Mwangi",
        university: "University of Nairobi",
        isPremium: true,
      },
      {
        email: "john@example.com", 
        username: "john_doe",
        fullName: "John Doe",
        university: "Kenyatta University",
        isPremium: false,
      },
      {
        email: "test@example.com",
        username: "test_user",
        fullName: "Test User", 
        university: "University of Nairobi",
        isPremium: false,
      }
    ];

    for (const userData of demoUsers) {
      const user = await this.createUser(userData);
      
      await this.createProfile({
        userId: user.id,
        bio: "Student passionate about technology and wellness",
        preferences: { theme: "light", notifications: true },
      });

      // Add some demo data
      const today = new Date().toISOString().split('T')[0];
      await this.createHabitTracking({
        userId: user.id,
        date: today,
        sleepHours: Math.floor(Math.random() * 3) + 6, // 6-8 hours
        exerciseMinutes: Math.floor(Math.random() * 30) + 15, // 15-45 minutes
        waterGlasses: Math.floor(Math.random() * 4) + 6, // 6-10 glasses
        meditationMinutes: Math.floor(Math.random() * 20) + 5, // 5-25 minutes
      });

      await this.createMoodEntry({
        userId: user.id,
        rating: Math.floor(Math.random() * 3) + 3, // 3-5 rating
        notes: "Feeling good and ready for the day!",
      });

      // Add some financial data
      if (Math.random() > 0.5) {
        await this.createExpense({
          userId: user.id,
          amount: Math.floor(Math.random() * 50000) + 10000, // 100-600 KES in cents
          category: ["Food & Dining", "Transport", "Academic Materials"][Math.floor(Math.random() * 3)],
          description: "Daily expense"
        });
      }
    }

    // Create community group
    const firstUser = demoUsers[0];
    const firstUserRecord = await this.getUserByEmail(firstUser.email);
    if (firstUserRecord) {
      const group = await this.createCommunityGroup({
        name: "Campus Wellness Circle",
        description: "A supportive community for university students",
        university: "University of Nairobi",
        createdBy: firstUserRecord.id,
      });

      await this.joinGroup(group.id, firstUserRecord.id);
    }
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id, 
      createdAt: new Date(),
      isPremium: insertUser.isPremium || false,
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User> {
    const user = this.users.get(id);
    if (!user) throw new Error("User not found");
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getProfile(userId: string): Promise<Profile | undefined> {
    return Array.from(this.profiles.values()).find(profile => profile.userId === userId);
  }

  async createProfile(insertProfile: InsertProfile): Promise<Profile> {
    const id = randomUUID();
    const profile: Profile = { 
      ...insertProfile, 
      id,
      bio: insertProfile.bio || null,
      phone: insertProfile.phone || null,
      avatar: insertProfile.avatar || null,
      preferences: insertProfile.preferences || {}
    };
    this.profiles.set(id, profile);
    return profile;
  }

  async updateProfile(userId: string, updates: Partial<Profile>): Promise<Profile> {
    const profile = Array.from(this.profiles.values()).find(p => p.userId === userId);
    if (!profile) throw new Error("Profile not found");
    const updatedProfile = { ...profile, ...updates };
    this.profiles.set(profile.id, updatedProfile);
    return updatedProfile;
  }

  async getMoodEntries(userId: string, limit = 30): Promise<MoodEntry[]> {
    return Array.from(this.moodEntries.values())
      .filter(entry => entry.userId === userId)
      .sort((a, b) => new Date(b.timestamp!).getTime() - new Date(a.timestamp!).getTime())
      .slice(0, limit);
  }

  async createMoodEntry(insertEntry: InsertMoodEntry): Promise<MoodEntry> {
    const id = randomUUID();
    const entry: MoodEntry = { 
      ...insertEntry, 
      id, 
      timestamp: new Date(),
      notes: insertEntry.notes || null
    };
    this.moodEntries.set(id, entry);
    return entry;
  }

  async getMoodStats(userId: string, days: number): Promise<{ average: number; count: number }> {
    const entries = await this.getMoodEntries(userId, days);
    if (entries.length === 0) return { average: 0, count: 0 };
    
    const average = entries.reduce((sum, entry) => sum + entry.rating, 0) / entries.length;
    return { average: Math.round(average * 10) / 10, count: entries.length };
  }

  async getHabitTracking(userId: string, date: string): Promise<HabitTracking | undefined> {
    return Array.from(this.habitTracking.values())
      .find(tracking => tracking.userId === userId && tracking.date === date);
  }

  async createHabitTracking(insertTracking: InsertHabitTracking): Promise<HabitTracking> {
    const id = randomUUID();
    const tracking: HabitTracking = { 
      ...insertTracking, 
      id,
      sleepHours: insertTracking.sleepHours || null,
      exerciseMinutes: insertTracking.exerciseMinutes || null,
      waterGlasses: insertTracking.waterGlasses || null,
      meditationMinutes: insertTracking.meditationMinutes || null
    };
    this.habitTracking.set(id, tracking);
    return tracking;
  }

  async updateHabitTracking(userId: string, date: string, updates: Partial<HabitTracking>): Promise<HabitTracking> {
    const tracking = await this.getHabitTracking(userId, date);
    if (!tracking) {
      return this.createHabitTracking({ userId, date, ...updates });
    }
    const updatedTracking = { ...tracking, ...updates };
    this.habitTracking.set(tracking.id, updatedTracking);
    return updatedTracking;
  }

  async getHabitStats(userId: string, days: number): Promise<HabitTracking[]> {
    const endDate = new Date();
    const startDate = new Date(endDate.getTime() - (days - 1) * 24 * 60 * 60 * 1000);
    
    return Array.from(this.habitTracking.values())
      .filter(tracking => {
        if (tracking.userId !== userId) return false;
        const trackingDate = new Date(tracking.date);
        return trackingDate >= startDate && trackingDate <= endDate;
      })
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }

  async getExpenses(userId: string, limit = 100): Promise<Expense[]> {
    return Array.from(this.expenses.values())
      .filter(expense => expense.userId === userId)
      .sort((a, b) => new Date(b.date!).getTime() - new Date(a.date!).getTime())
      .slice(0, limit);
  }

  async createExpense(insertExpense: InsertExpense): Promise<Expense> {
    const id = randomUUID();
    const expense: Expense = { 
      ...insertExpense, 
      id, 
      date: new Date(),
      description: insertExpense.description || null
    };
    this.expenses.set(id, expense);
    return expense;
  }

  async getExpensesByCategory(userId: string, month: string): Promise<{ category: string; total: number }[]> {
    const expenses = Array.from(this.expenses.values())
      .filter(expense => {
        if (expense.userId !== userId) return false;
        const expenseMonth = expense.date!.toISOString().slice(0, 7);
        return expenseMonth === month;
      });

    const categories = new Map<string, number>();
    expenses.forEach(expense => {
      const current = categories.get(expense.category) || 0;
      categories.set(expense.category, current + expense.amount);
    });

    return Array.from(categories.entries()).map(([category, total]) => ({ category, total }));
  }

  async getBudget(userId: string, month: string): Promise<Budget | undefined> {
    return Array.from(this.budgets.values())
      .find(budget => budget.userId === userId && budget.month === month);
  }

  async createBudget(insertBudget: InsertBudget): Promise<Budget> {
    const id = randomUUID();
    const budget: Budget = { ...insertBudget, id };
    this.budgets.set(id, budget);
    return budget;
  }

  async updateBudget(userId: string, month: string, updates: Partial<Budget>): Promise<Budget> {
    const budget = await this.getBudget(userId, month);
    if (!budget) {
      return this.createBudget({ userId, month, ...updates } as InsertBudget);
    }
    const updatedBudget = { ...budget, ...updates };
    this.budgets.set(budget.id, updatedBudget);
    return updatedBudget;
  }

  async getCommunityGroups(university: string): Promise<CommunityGroup[]> {
    return Array.from(this.communityGroups.values())
      .filter(group => group.university === university);
  }

  async getUserGroups(userId: string): Promise<(CommunityGroup & { memberCount: number })[]> {
    const userMemberships = Array.from(this.groupMembers.values())
      .filter(member => member.userId === userId);
    
    return userMemberships.map(membership => {
      const group = this.communityGroups.get(membership.groupId)!;
      const memberCount = Array.from(this.groupMembers.values())
        .filter(member => member.groupId === group.id).length;
      return { ...group, memberCount };
    });
  }

  async createCommunityGroup(insertGroup: InsertCommunityGroup): Promise<CommunityGroup> {
    const id = randomUUID();
    const group: CommunityGroup = { 
      ...insertGroup, 
      id, 
      createdAt: new Date(),
      description: insertGroup.description || null,
      isPrivate: insertGroup.isPrivate || null
    };
    this.communityGroups.set(id, group);
    return group;
  }

  async joinGroup(groupId: string, userId: string): Promise<GroupMember> {
    const id = randomUUID();
    const member: GroupMember = {
      id,
      groupId,
      userId,
      role: "member",
      joinedAt: new Date(),
    };
    this.groupMembers.set(id, member);
    return member;
  }

  async getGroupMessages(groupId: string, limit = 50): Promise<(GroupMessage & { userName: string })[]> {
    const messages = Array.from(this.groupMessages.values())
      .filter(message => message.groupId === groupId)
      .sort((a, b) => new Date(a.timestamp!).getTime() - new Date(b.timestamp!).getTime())
      .slice(-limit);

    return messages.map(message => {
      const user = this.users.get(message.userId)!;
      return { ...message, userName: user.fullName };
    });
  }

  async createGroupMessage(insertMessage: InsertGroupMessage): Promise<GroupMessage> {
    const id = randomUUID();
    const message: GroupMessage = { 
      ...insertMessage, 
      id, 
      timestamp: new Date(),
    };
    this.groupMessages.set(id, message);
    return message;
  }

  async getAiConversations(userId: string, limit = 20): Promise<AiConversation[]> {
    return Array.from(this.aiConversations.values())
      .filter(conversation => conversation.userId === userId)
      .sort((a, b) => new Date(b.timestamp!).getTime() - new Date(a.timestamp!).getTime())
      .slice(0, limit);
  }

  async createAiConversation(insertConversation: InsertAiConversation): Promise<AiConversation> {
    const id = randomUUID();
    const conversation: AiConversation = { 
      ...insertConversation, 
      id, 
      timestamp: new Date(),
      sentiment: insertConversation.sentiment || null
    };
    this.aiConversations.set(id, conversation);
    return conversation;
  }

  async createPaymentRecord(insertPayment: InsertPaymentRecord): Promise<PaymentRecord> {
    const id = randomUUID();
    const payment: PaymentRecord = {
      ...insertPayment,
      id,
      status: insertPayment.status || 'pending',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.paymentRecords.set(id, payment);
    return payment;
  }

  async updatePaymentStatus(reference: string, status: string): Promise<PaymentRecord | undefined> {
    const payment = Array.from(this.paymentRecords.values())
      .find(p => p.reference === reference);
    
    if (payment) {
      payment.status = status;
      payment.updatedAt = new Date();
      this.paymentRecords.set(payment.id, payment);
      return payment;
    }
    return undefined;
  }

  async upgradeUserToPremium(userId: string): Promise<User> {
    const user = this.users.get(userId);
    if (!user) {
      throw new Error('User not found');
    }
    
    user.isPremium = true;
    this.users.set(userId, user);
    return user;
  }
}

export const storage = new MemStorage();
