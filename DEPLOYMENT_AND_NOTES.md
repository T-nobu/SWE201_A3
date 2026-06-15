# Additional Notes & Deployment

## 🔧 Important Package Information

### Installing Additional Dependencies

The project uses several key packages that must be installed correctly. Here's how to handle them:

#### React Navigation
```bash
npm install @react-navigation/native @react-navigation/bottom-tabs @react-navigation/stack
```

These are already in package.json and installed with `npm install`.

#### Date Time Picker
For the date picker functionality, you need:

```bash
expo install @react-native-community/datetimepicker
```

If you encounter issues with DateTimePicker:
1. Make sure it's installed
2. For Expo projects, use the expo version
3. The picker works on both iOS and Android

#### AsyncStorage
```bash
expo install @react-native-async-storage/async-storage
```

This is required for persisting user data.

#### Firebase
Firebase SDK is already specified in package.json:
```bash
npm install firebase
```

It will be installed with `npm install`.

---

## 📝 Code Style Guidelines

### Naming Conventions

#### Components
- **PascalCase** with descriptive names
- Example: `TaskCard`, `LoadingIndicator`, `ErrorMessage`

#### Hooks
- **camelCase** starting with `use`
- Example: `useAuth()`, `useForm()`, `useTaskFetch()`

#### Constants
- **UPPER_SNAKE_CASE**
- Example: `TASK_STATUS`, `COLORS`, `VALIDATION_RULES`

#### Functions/Methods
- **camelCase**
- Example: `handleSubmit()`, `fetchTasks()`, `validateEmail()`

#### Files
- **PascalCase** for components: `TaskCard.js`
- **camelCase** for utilities/hooks: `taskService.js`, `useAuth.js`

### Formatting

All files use consistent formatting:
- **Indentation**: 2 spaces
- **Line length**: < 100 characters (soft limit)
- **Semicolons**: Required
- **Quotes**: Single quotes for strings (React Native convention)

### Comments

Use meaningful comments for complex logic:

```javascript
// Good: Explains why, not what
// Retry failed requests up to 2 times to handle transient network issues
const handleRefresh = async (retries = 2) => { ... }

// Avoid: Obvious comments
// Set loading to false
setLoading(false);
```

---

## 🚀 Deployment Options

### Option 1: Expo Go (Development)
Best for: Testing, development, quick testing on physical devices

```bash
npm start
```

Limitations: Requires Expo Go app on device, slower performance

### Option 2: Expo Build (For App Stores)
Best for: Release builds, publishing to Play Store/App Store

```bash
# First, log in to Expo
expo login

# Build for Android
eas build --platform android

# Build for iOS (requires Apple Developer account)
eas build --platform ios
```

### Option 3: Ejected App (Advanced)
Best for: Custom native modules, complete control

```bash
expo prebuild
# Then use native build tools (Android Studio, Xcode)
```

**Warning**: Not recommended unless you have specific needs.

---

## 🔒 Security Best Practices

### 1. Environment Variables
✅ **DO**: Store secrets in `.env` files
```
EXPO_PUBLIC_FIREBASE_API_KEY=abc123
```

❌ **DON'T**: Commit `.env` files to git
- Add `.env` to `.gitignore`
- Only commit `.env.example`

### 2. Firebase Security Rules
✅ **DO**: Use strict security rules
```javascript
// Only allow users to access their own data
allow read, write: if request.auth.uid == resource.data.userId;
```

❌ **DON'T**: Use public read/write rules in production

### 3. API Keys
✅ **DO**: Use Firebase Client SDK (already configured)
✅ **DO**: Rely on Firestore security rules
✅ **DO**: Use Firebase Authentication

❌ **DON'T**: Create custom backend tokens
❌ **DON'T**: Expose sensitive credentials in code

### 4. Data Validation
✅ **DO**: Validate input on client and server
✅ **DO**: Check user authentication before operations

❌ **DON'T**: Trust client-side validation alone
❌ **DON'T**: Skip Firestore rule checks

---

## 📊 Database Queries

### Firestore Query Examples

**Fetch user's tasks:**
```javascript
const q = query(
  collection(db, 'tasks'),
  where('userId', '==', userId),
  orderBy('createdAt', 'desc')
);
const snapshot = await getDocs(q);
```

**Fetch tasks by status:**
```javascript
const q = query(
  collection(db, 'tasks'),
  where('userId', '==', userId),
  where('status', '==', 'todo')
);
```

**Pagination:**
```javascript
const q = query(
  collection(db, 'tasks'),
  where('userId', '==', userId),
  orderBy('createdAt', 'desc'),
  limit(20),
  startAfter(lastVisible)
);
```

---

## 🐛 Debugging Tips

### Enable Console Logging
```javascript
// In taskService.js
console.log('Fetching tasks for user:', userId);
console.error('Error fetching tasks:', error);
```

### Use React DevTools
```bash
# Install Chrome extension
# Open Chrome DevTools → Components tab
```

### Firebase Console
1. Go to https://console.firebase.google.com
2. Check Firestore Database → Data
3. View actual stored data
4. Check Authentication → Users

### Expo DevTools
Press `d` in terminal running Expo to open menu:
- View logs
- Reload app
- Toggle fast refresh

### Network Debugging
```javascript
// Add in taskService.js
const startTime = Date.now();
try {
  const result = await getDocs(q);
  console.log(`Query took ${Date.now() - startTime}ms`);
} catch (error) {
  console.error('Network error:', error);
}
```

---

## 📱 Testing Across Devices

### Android Emulator
- More common, easier to set up
- Slower performance
- Requires Android Studio

### iOS Simulator (Mac only)
- Better performance
- Requires Xcode
- More accurate for final testing

### Physical Device (Recommended)
- Real-world performance
- Actual user experience
- Connect via Expo Go app

### Web Preview
```bash
npm start
# Press 'w' for web preview
```

Useful for:
- Quick testing
- Debugging
- Chrome DevTools access

---

## 🎨 Customization

### Change App Colors
Edit `src/utils/constants.js`:
```javascript
export const COLORS = {
  primary: '#007AFF',      // Change primary color
  success: '#34C759',      // Change success color
  danger: '#FF3B30',       // Change error color
  // ... more colors
};
```

### Change App Name
1. `app.json`: `"name": "Task Manager"`
2. `app.json`: `"slug": "task-manager-swe201"`
3. `package.json`: `"name": "swe201-task-manager"`

### Add App Icon
1. Create 512x512 PNG image
2. Place in `assets/icon.png`
3. Update `app.json`: `"icon": "./assets/icon.png"`

### Add Splash Screen
1. Create splash image 1080x2340 PNG
2. Place in `assets/splash.png`
3. Already configured in `app.json`

---

## 📈 Performance Optimization

### Already Implemented
- ✅ FlatList with keyExtractor for efficient rendering
- ✅ useCallback to prevent unnecessary re-renders
- ✅ Lazy loading via React Navigation
- ✅ AsyncStorage for caching

### Further Optimization
- Add pagination for large task lists
- Implement image optimization if adding media
- Use React.memo for expensive components
- Consider virtual scrolling for 1000+ items

---

## 🔄 Version Control

### Git Workflow

```bash
# Initial commit
git init
git add .
git commit -m "Initial commit: Task Manager CRUD app"

# Feature branch
git checkout -b feature/dark-mode
# ... make changes ...
git commit -m "Add dark mode support"
git push origin feature/dark-mode

# Merge to main
git checkout main
git merge feature/dark-mode
git push origin main
```

### Commit Messages
- ✅ Good: `Add task filtering by status`
- ✅ Good: `Fix Firebase auth error handling`
- ✅ Good: `Refactor task service to use Firestore`
- ❌ Bad: `Fix stuff`
- ❌ Bad: `WIP`
- ❌ Bad: `Update`

### .gitignore
Already configured to exclude:
- node_modules
- .env files
- Build artifacts
- IDE files
- OS files

---

## 📚 Documentation

### Code Documentation

#### JSDoc Comments for Complex Functions
```javascript
/**
 * Fetch tasks for a specific user
 * @param {string} userId - The user's unique ID
 * @param {Object} options - Query options
 * @param {string} options.status - Filter by status
 * @param {number} options.limit - Max results to return
 * @returns {Promise<Array>} Array of task objects
 * @throws {Error} If user not authenticated
 */
export const fetchTasks = async (userId, options = {}) => {
  // implementation
};
```

#### Component Props Documentation
```javascript
/**
 * TaskCard - Displays a single task in the list
 * @component
 * @param {Object} props
 * @param {Object} props.task - Task data object
 * @param {string} props.task.id - Task unique ID
 * @param {string} props.task.title - Task title
 * @param {Function} props.onPress - Callback when card pressed
 * @param {Function} props.onDelete - Callback when delete clicked
 * @example
 * <TaskCard task={taskData} onPress={handlePress} onDelete={handleDelete} />
 */
export default function TaskCard({ task, onPress, onDelete }) {
  // implementation
}
```

---

## 🚨 Common Errors & Solutions

| Error | Cause | Solution |
|-------|-------|----------|
| `Cannot read property 'uid' of null` | User not authenticated | Check auth initialization in Context |
| `Firestore.collection is not a function` | Firebase not initialized | Verify firebaseConfig.js has proper setup |
| `AsyncStorage is not set up` | Package not installed | Run `expo install @react-native-async-storage/async-storage` |
| `date picker module not found` | DateTimePicker not installed | Run `expo install @react-native-community/datetimepicker` |
| `Cannot use import outside module` | Babel/ES6 issue | Check babel.config.js is in root directory |
| `White screen of death` | Unhandled error | Check Expo logs: press `l` for logs |

---

## 📞 Support Resources

### Official Documentation
- [React Native Docs](https://reactnative.dev)
- [Expo Docs](https://docs.expo.dev)
- [Firebase Docs](https://firebase.google.com/docs)
- [React Navigation](https://reactnavigation.org)

### Community Help
- Stack Overflow: Tag with `react-native`, `firebase`, `expo`
- GitHub Discussions: Check repository issues
- Expo Discord: Community support
- React Native Community: Slack channel

### Debugging Tools
- Chrome DevTools: `npm start` → Press `d`
- React DevTools: Browser extension
- Firebase Console: Monitor real-time database
- Expo CLI: Built-in development tools

---

## 📋 Checklist Before Submission

- [ ] All features implemented and tested
- [ ] Firebase configured with credentials
- [ ] .env.example includes all required variables
- [ ] README.md is complete and accurate
- [ ] SETUP_GUIDE.md has working instructions
- [ ] TESTING_GUIDE.md covers all features
- [ ] Code is well-commented
- [ ] No console errors or warnings
- [ ] No hardcoded secrets or API keys
- [ ] .gitignore properly configured
- [ ] Git repository has meaningful commits
- [ ] App runs on both Android and iOS (or as specified)
- [ ] Offline functionality works (cached data)
- [ ] Error messages are user-friendly
- [ ] Loading states show during async operations
- [ ] Navigation works smoothly
- [ ] Form validation is thorough
- [ ] Data persistence works correctly
- [ ] User authentication is secure
- [ ] UI is clean and usable

---

## 🎓 Assignment Checklist

**Functional Requirements:**
- [ ] Authentication (Sign up/Sign in)
- [ ] Create tasks with client-side validation
- [ ] Read/List tasks with search and filtering
- [ ] Update task details
- [ ] Delete tasks with confirmation
- [ ] Loading indicators for network ops
- [ ] Error messages for failures
- [ ] Empty states when no data

**State Management:**
- [ ] Context API + useReducer used
- [ ] Custom hooks implemented (useAuth, useForm, useFetch)
- [ ] AsyncStorage for persistence
- [ ] Global state for tasks and user

**Backend:**
- [ ] Firebase/Firestore configured
- [ ] CRUD endpoints working
- [ ] Request/response handling
- [ ] Error handling with retries
- [ ] Token injection (auth)

**Code Quality:**
- [ ] Clear folder structure
- [ ] Modular components
- [ ] Meaningful naming
- [ ] Inline comments
- [ ] No dead code
- [ ] Responsive UI
- [ ] Clear navigation

**Deliverables:**
- [ ] Source code in Git repo
- [ ] README.md with all required info
- [ ] Setup instructions that work
- [ ] Screenshots (3+ different views)
- [ ] Backend access info/deployed link

---

**Last Updated**: December 2024  
**Task Manager v1.0.0**
