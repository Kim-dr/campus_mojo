# Campus Mojo 🎓💚

**A comprehensive wellness platform designed specifically for East African university students (18-26 years old)**

Campus Mojo addresses the unique mental, physical, financial, and social health challenges faced by university students through AI-powered features, habit tracking, community support, and financial wellness tools.

## 🌐 Live Demo

**🚀 [Visit Campus Mojo Live App] (https://campus-mojo-kagasikimberly.replit.app/auth)

### Demo Accounts
- **Premium User**: Use "Demo: Amina (Premium User)" button or login with `amina@example.com`
- **Regular User**: Use "Demo: Regular User" button or login with `test@example.com`

## 🎯 Target Audience

- **Age Group**: 18-26 year old university students
- **Region**: East Africa (Kenya, Uganda, Tanzania)
- **Focus**: Students facing academic stress, financial constraints, and social adjustment challenges

## ✨ Features

### 🧠 Mental Health & Wellness
- **Mood Tracking**: Daily mood monitoring with emoji-based rating system
- **AI Chat Support**: Conversational AI for wellness guidance and mental health support
- **Progress Analytics**: Weekly and monthly mood trends with insights

### 🏃‍♂️ Habit Tracking
- **Multi-Category Tracking**: Sleep, exercise, water intake, and meditation
- **Visual Progress**: Color-coded progress indicators and weekly streaks
- **Historical Data**: Browse past habit data with date picker navigation
- **Goal Setting**: Customizable daily targets for each habit category

### 💰 Financial Wellness
- **Expense Tracking**: Monitor spending with category-based organization
- **Budget Management**: Set and track monthly budgets
- **Financial Analytics**: Spending insights and budget progress visualization
- **Currency Support**: Kenyan Shilling (KES) with local context

### 👥 Community Features
- **University Groups**: Join groups based on your university
- **Premium Access**: KES 250 subscription for community features
- **Peer Support**: Connect with fellow students for mutual support
- **Group Discovery**: Find and join relevant wellness communities

### 💳 Payment Integration
- **MPesa Integration**: Seamless mobile money payments via IntaSend
- **Live Payments**: Real KES 250 transactions for premium access
- **Instant Activation**: Immediate premium access after payment
- **Secure Processing**: Industry-standard payment security

## 🛠 Technology Stack

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for fast development and optimized builds
- **Styling**: Tailwind CSS with custom design system
- **UI Components**: Shadcn/ui built on Radix UI primitives
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query for server state + React Context for auth
- **Form Handling**: React Hook Form with Zod validation

### Backend
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript in ESM mode
- **Database**: PostgreSQL with Neon Database cloud hosting
- **ORM**: Drizzle ORM for type-safe database operations
- **Authentication**: Custom JWT-based auth with session persistence
- **Payment Processing**: IntaSend API for MPesa transactions

### Infrastructure & Deployment
- **Hosting**: Replit Deployments with automatic scaling
- **Database**: Neon PostgreSQL with connection pooling
- **Environment**: Secure environment variable management
- **Monitoring**: Built-in health checks and logging

## 🏗 Architecture

### Database Schema
```typescript
// Core user management
- users: User profiles and authentication
- profiles: Extended user information
- sessions: Authentication sessions

// Wellness tracking
- mood_entries: Daily mood tracking data
- habit_tracking: Multi-category habit monitoring
- expenses: Financial transaction records
- budgets: Monthly budget planning

// Community features
- groups: University-based communities
- group_members: Membership management
- ai_conversations: Chat history with AI

// Payment processing
- payments: Transaction records for premium access
```

### API Architecture
- RESTful API design with consistent response formats
- Type-safe request/response validation using Zod schemas
- Comprehensive error handling and logging
- Performance monitoring for all endpoints

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ installed
- PostgreSQL database (or use Neon Database)
- IntaSend account for payment processing

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Kim-dr/VIBE_CODING_4_3_2.git
   cd VIBE_CODING_4_3_2
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   Create a `.env` file with:
   ```env
   DATABASE_URL=your_postgresql_connection_string
   INTASEND_PUBLISHABLE_KEY=your_intasend_publishable_key
   INTASEND_SECRET_KEY=your_intasend_secret_key
   ```

4. **Database Setup**
   ```bash
   # Run database migrations
   npm run db:migrate
   
   # Seed with demo data (optional)
   npm run db:seed
   ```

5. **Start Development Server**
   ```bash
   npm run dev
   ```

   The app will be available at `http://localhost:5000`

### Production Deployment

The app is configured for deployment on Replit with automatic:
- Build optimization
- Environment variable management
- Health checks and monitoring
- SSL/TLS certificate handling

## 🎨 Design Philosophy

### Nintendo-Inspired Aesthetic
- **Playful Colors**: Vibrant, energetic color palette
- **Friendly Interface**: Approachable and non-intimidating design
- **Gamification**: Progress indicators and achievement-style feedback
- **Mobile-First**: Optimized for smartphone usage patterns

### Cultural Considerations
- **Local Currency**: KES (Kenyan Shilling) integration
- **Mobile Payments**: MPesa as primary payment method
- **University Context**: Features tailored to East African educational systems
- **Accessibility**: Simple language and intuitive navigation

## 💡 Business Model

### Freemium Approach
- **Free Tier**: Full access to personal wellness features
  - Mood tracking
  - Habit monitoring
  - Financial management
  - AI chat support

- **Premium Tier**: KES 250/month for community features
  - Join university groups
  - Peer support networks
  - Advanced analytics
  - Priority AI support

### Revenue Streams
- Monthly premium subscriptions
- University partnership programs
- Wellness content partnerships
- Corporate wellness packages

## 🔒 Security & Privacy

- **Data Encryption**: All sensitive data encrypted at rest and in transit
- **Payment Security**: PCI-compliant payment processing via IntaSend
- **User Privacy**: Minimal data collection with transparent privacy policy
- **Session Management**: Secure authentication with automatic session expiry

## 📊 Performance

- **Page Load**: < 2 seconds on 3G connections
- **Mobile Optimized**: Progressive Web App capabilities
- **Offline Support**: Core features available without internet
- **Battery Efficient**: Optimized for mobile device power consumption

## 🤝 Contributing

We welcome contributions from developers passionate about student wellness and mental health technology.

### Development Guidelines
- Follow TypeScript best practices
- Maintain mobile-first responsive design
- Write comprehensive tests for new features
- Document API changes and database migrations

## 📈 Future Roadmap

- **Enhanced AI**: More sophisticated wellness recommendations
- **Telehealth Integration**: Connect with mental health professionals
- **Gamification**: Achievement system and wellness challenges
- **Multi-language**: Support for Swahili and other local languages
- **Campus Integration**: Direct integration with university systems

## 📱 Platform Support

- **Web Browsers**: Chrome, Firefox, Safari, Edge
- **Mobile**: Progressive Web App (PWA) support
- **Operating Systems**: iOS, Android, Windows, macOS, Linux

## 📞 Support

For technical support or questions about Campus Mojo:
- **Email**: support@campusmojo.com
- **GitHub Issues**: Use this repository's issue tracker
- **Documentation**: Comprehensive guides available in `/docs`

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built with ❤️ for East African university students
- Special thanks to the Replit platform for deployment infrastructure
- IntaSend for seamless MPesa payment integration
- Open source community for the amazing tools and libraries

---

**Campus Mojo - Empowering university students to thrive academically, financially, and personally** 🎓✨