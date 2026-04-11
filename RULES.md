# Frontend Development Rules - CredWise

## 🚨 CRITICAL RULES - NEVER BREAK THESE

### 1. Authentication System Rules

#### AuthContext (`src/contexts/AuthContext.jsx`)

- **NEVER** change the context structure without updating all consumers
- **ALWAYS** maintain these exact properties:
  ```javascript
  {
    user: null | { id, email, full_name, is_active, is_verified, is_admin },
    token: null | string,
    refreshToken: null | string,
    isLoading: boolean,
    login: function,
    logout: function,
    signup: function,
    refreshAuth: function
  }
  ```
- **NEVER** remove `isLoading` state - components depend on it
- **ALWAYS** handle token refresh automatically
- **NEVER** expose sensitive data in user object

#### Protected Routes (`src/components/auth/ProtectedRoute.jsx`)

- **NEVER** bypass authentication checks
- **ALWAYS** redirect to `/auth` for unauthenticated users
- **NEVER** render protected content during loading state
- **ALWAYS** check `user` and `token` existence

### 2. State Management Rules

#### Zustand Store (`src/store/useStore.js`)

- **NEVER** mutate state directly - always use set()
- **ALWAYS** maintain these core state properties:
  ```javascript
  {
    userProfile: null | ProfileObject,
    creditScore: null | number,
    loading: boolean,
    error: null | string
  }
  ```
- **NEVER** remove `reset` function - components depend on it
- **ALWAYS** clear state on user logout
- **NEVER** store sensitive data in global state

### 3. API Integration Rules

#### API Client (`src/lib/api.js`)

- **NEVER** change `apiEndpoints` object structure
- **ALWAYS** maintain these exact endpoint names:
  ```javascript
  {
    // Auth endpoints
    (login,
      signup,
      refreshToken,
      getCurrentUser,
      // Profile endpoints
      createProfile,
      getAllProfiles,
      updateProfile,
      // Credit endpoints
      getCreditScore,
      setCreditScore,
      // AI endpoints
      aiPersonalizedRecommendations,
      aiCreditAnalysis);
  }
  ```
- **NEVER** remove error handling from API calls
- **ALWAYS** include Authorization header for protected endpoints
- **NEVER** expose API keys in frontend code

#### Environment Variables (`.env`)

- **NEVER** commit real API keys to version control
- **ALWAYS** use `VITE_` prefix for frontend env vars
- **NEVER** change `VITE_API_URL` structure without updating all API calls
- **ALWAYS** provide fallback values for missing env vars

### 4. Component Architecture Rules

#### Page Components (`src/pages/`)

- **NEVER** put business logic in page components
- **ALWAYS** use custom hooks for data fetching
- **NEVER** directly manipulate DOM in React components
- **ALWAYS** handle loading and error states

#### UI Components (`src/components/ui/`)

- **NEVER** modify shadcn/ui component APIs without checking all usages
- **ALWAYS** maintain prop interfaces:

  ```javascript
  // Button component
  { variant, size, className, children, ...props }

  // Card components
  { className, children, ...props }

  // Input component
  { type, placeholder, value, onChange, className, ...props }
  ```

- **NEVER** remove `className` prop from any UI component
- **ALWAYS** forward refs for form components

#### Form Components

- **NEVER** remove validation from forms
- **ALWAYS** use `react-hook-form` for form management
- **NEVER** submit forms without proper error handling
- **ALWAYS** show loading states during submission

### 5. Routing Rules

#### App Router (`src/App.jsx`)

- **NEVER** change route paths without updating all Link components
- **ALWAYS** maintain these exact routes:
  ```javascript
  / (landing page)
  /auth (authentication)
  /dashboard (main dashboard)
  /profile-setup (onboarding)
  /emi-calculator
  /eligibility-checker
  /what-if-simulator
  /credit-tracker
  /loan-comparison
  /admin (admin panel)
  ```
- **NEVER** remove ProtectedRoute wrapper from authenticated pages
- **ALWAYS** include Navbar and Footer for protected routes

#### Navigation (`src/components/Navbar.jsx`)

- **NEVER** change navigation structure without updating mobile menu
- **ALWAYS** show user info when authenticated
- **NEVER** show admin links to non-admin users
- **ALWAYS** handle logout properly

### 6. Styling Rules

#### Tailwind CSS (`src/index.css`)

- **NEVER** remove custom CSS variables
- **ALWAYS** maintain these design tokens:
  ```css
  --background, --foreground, --primary, --secondary, --muted, --accent
  ```
- **NEVER** use inline styles instead of Tailwind classes
- **ALWAYS** use consistent spacing scale (4, 6, 8, 12, 16, 24, 32)

#### Component Styling

- **NEVER** use `!important` in CSS
- **ALWAYS** use `cn()` utility for conditional classes
- **NEVER** hardcode colors - use CSS variables
- **ALWAYS** maintain responsive design patterns

### 7. Data Flow Rules

#### Props Drilling

- **NEVER** pass more than 3 levels of props
- **ALWAYS** use context for deeply nested data
- **NEVER** mutate props in child components
- **ALWAYS** validate prop types in development

#### Event Handling

- **NEVER** use inline arrow functions in render
- **ALWAYS** use useCallback for event handlers
- **NEVER** forget to prevent default on form submissions
- **ALWAYS** handle async operations properly

### 8. Performance Rules

#### Re-rendering

- **NEVER** create objects/arrays in render without useMemo
- **ALWAYS** use React.memo for expensive components
- **NEVER** use index as key in dynamic lists
- **ALWAYS** debounce search inputs

#### Bundle Size

- **NEVER** import entire libraries when tree-shaking is possible
- **ALWAYS** use dynamic imports for large components
- **NEVER** include unused dependencies
- **ALWAYS** optimize images and assets

### 9. Error Handling Rules

#### Error Boundaries

- **NEVER** let errors crash the entire app
- **ALWAYS** show user-friendly error messages
- **NEVER** expose technical error details to users
- **ALWAYS** log errors for debugging

#### API Errors

- **NEVER** ignore API error responses
- **ALWAYS** show appropriate error messages
- **NEVER** retry failed requests indefinitely
- **ALWAYS** handle network errors gracefully

### 10. Security Rules

#### Data Sanitization

- **NEVER** render user input without sanitization
- **ALWAYS** validate data on both client and server
- **NEVER** store sensitive data in localStorage
- **ALWAYS** use secure HTTP headers

#### Authentication

- **NEVER** store tokens in localStorage without encryption
- **ALWAYS** implement token refresh logic
- **NEVER** send credentials in URL parameters
- **ALWAYS** logout users on token expiration

### 11. API Configuration Rules

#### Environment Configuration (`.env`)

- **ALWAYS** use correct API URL for development environment:

  ```bash
  # Development API URL (local backend)
  VITE_API_URL=http://localhost:8000/api

  # Production API URL (deployed backend) - comment out for local dev
  # VITE_API_URL=https://your-production-api.com/api
  ```

- **NEVER** mix production and development API URLs
- **ALWAYS** restart development server after changing `.env` files
- **NEVER** commit production API URLs to development branches

#### API Response Handling

- **ALWAYS** expect consistent month format from backend ("Jan", "Feb", "Mar"):
  ```javascript
  // Credit score data structure
  {
    id: string,
    user_id: string,
    score: number,
    month: string,  // ALWAYS short format: "Jan", "Feb", etc.
    date: string,   // ISO format
    factors: object
  }
  ```
- **NEVER** assume month data will be in different formats
- **ALWAYS** handle missing month data gracefully
- **NEVER** display "undefined" in charts - provide fallbacks

#### Credit Score Chart Integration

- **ALWAYS** use `month` field as chart dataKey:
  ```javascript
  <XAxis dataKey="month" /> // NEVER change this
  ```
- **NEVER** modify chart data structure without backend coordination
- **ALWAYS** validate chart data before rendering
- **NEVER** render charts with incomplete data

#### API Error Recovery

- **ALWAYS** implement fallback to mock data when API fails:
  ```javascript
  try {
    const response = await apiEndpoints.getCreditScore(userId);
    return response.data;
  } catch (error) {
    console.warn("API unavailable, using mock data:", error.message);
    return MockApiService.getCreditScore(userId);
  }
  ```
- **NEVER** let API failures crash the application
- **ALWAYS** show appropriate error messages to users
- **NEVER** expose technical API errors to end users

## 📋 COMPONENT DEPENDENCIES

### Critical Component Relationships

```
App.jsx
├── AuthContext (wraps entire app)
├── Router (handles all routing)
├── Toaster (global notifications)
└── Routes
    ├── Public Routes (/, /auth)
    └── Protected Routes (dashboard, tools)
        ├── Navbar (navigation)
        ├── Main Content (page component)
        └── Footer

Dashboard Dependencies:
├── useAuth (user data)
├── useStore (profile data)
├── useOnboarding (onboarding state)
├── apiEndpoints (data fetching)
└── UI Components (cards, progress, etc.)
```

### State Dependencies

```
AuthContext
├── Login/Signup Forms
├── ProtectedRoute
├── Navbar
└── All Protected Pages

useStore
├── Dashboard
├── ProfileSetup
├── All Financial Tools
└── Credit Tracker

useOnboarding
├── Dashboard
├── ProfileSetup
└── OnboardingWizard
```

## 🔧 DEVELOPMENT WORKFLOW

### Before Making Changes

1. **ALWAYS** check component dependencies
2. **NEVER** modify shared components without testing all consumers
3. **ALWAYS** run `npm run build` before committing
4. **NEVER** commit broken builds

### Testing Requirements

1. **ALWAYS** test authentication flows
2. **NEVER** skip responsive design testing
3. **ALWAYS** test error scenarios
4. **NEVER** assume API responses are always successful

### Code Review Checklist

- [ ] No breaking changes to shared components
- [ ] All props interfaces maintained
- [ ] Error handling implemented
- [ ] Loading states handled
- [ ] Responsive design maintained
- [ ] Accessibility standards met
- [ ] Performance optimizations applied
- [ ] Security best practices followed

## 🚫 FORBIDDEN PRACTICES

1. **NEVER** use `any` type in TypeScript (if added later)
2. **NEVER** disable ESLint rules without justification
3. **NEVER** commit console.log statements to production
4. **NEVER** use deprecated React patterns (componentDidMount, etc.)
5. **NEVER** mutate state directly in React
6. **NEVER** use string refs
7. **NEVER** forget to cleanup useEffect subscriptions
8. **NEVER** use nested ternary operators for complex conditions
9. **NEVER** create components inside render functions
10. **NEVER** use array index as React key for dynamic lists

## 📚 REQUIRED READING

Before modifying any component, understand:

- React Hooks lifecycle
- Zustand state management patterns
- React Router v6 navigation
- Tailwind CSS utility classes
- Form validation with react-hook-form
- JWT authentication flow
- API error handling patterns

## 🆘 EMERGENCY PROCEDURES

If you break something:

1. **IMMEDIATELY** revert the breaking change
2. **CHECK** all component dependencies
3. **TEST** the entire authentication flow
4. **VERIFY** all pages load correctly
5. **CONFIRM** API integration still works
6. **VALIDATE** responsive design is intact

Remember: **It's better to ask questions than to break production!**
