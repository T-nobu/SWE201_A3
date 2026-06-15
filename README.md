# Task Manager - CRUD App with React Native & Firebase

## 📱 App Overview

**Task Manager** is a comprehensive single-domain CRUD application built with React Native (Expo) that enables users to efficiently manage their tasks and organize them by categories. The app features a modern, intuitive interface with full authentication, real-time synchronization, and offline persistence.

### Key Features
- ✅ **Complete CRUD Operations**: Create, read, update, and delete tasks seamlessly
- 🔐 **User Authentication**: Secure sign-up and sign-in with Firebase Authentication
- 📋 **Task Management**: Create tasks with title, description, priority, due date, and category
- 🏷️ **Category System**: Organize tasks with custom categories and colors
- 🔄 **Status Tracking**: Track task progress with To Do, In Progress, and Done statuses
- 💾 **Data Persistence**: AsyncStorage for offline access and token persistence
- 📱 **Responsive Design**: Clean, user-friendly UI that works seamlessly across devices
- ⚡ **Real-time Updates**: Instant reflection of changes across all screens
- 🔍 **Search & Filter**: Find tasks quickly with search and status filtering

---

## 🎯 Domain & Entities

### Primary Entity: Task
**Fields:**
- `id` (string): Unique identifier
- `title` (string): Task title (required, 3-100 characters)
- `description` (string): Detailed task description (optional, max 500 characters)
- `status` (enum): 'todo' | 'in-progress' | 'done' (default: 'todo')
- `categoryId` (string): Reference to a Category (optional)
- `priority` (enum): 'low' | 'medium' | 'high' (default: 'medium')
- `dueDate` (date): Task deadline (optional)
- `userId` (string): Task owner (foreign key)
- `createdAt` (timestamp): Creation timestamp
- `updatedAt` (timestamp): Last update timestamp

### Secondary Entity: Category
**Fields:**
- `id` (string): Unique identifier
- `name` (string): Category name (required, max 50 characters)
- `color` (string): Hex color code for UI display
- `userId` (string): Category owner (foreign key)
- `createdAt` (timestamp): Creation timestamp
- `updatedAt` (timestamp): Last update timestamp

---

## 🛠️ State Management

### Approach: Context API + useReducer
We use **Context API with useReducer** for global state management because:
- ✅ Built into React - no additional dependencies
- ✅ Excellent for medium-complexity apps
- ✅ Clean separation of concerns with reducers
- ✅ Easy debugging with Redux DevTools (if needed)

### State Structure
```javascript
{
  // Authentication
  user: { uid, email },
  isLoading: boolean,
  
  // Data
  tasks: [],
  categories: [],
  
  // UI State
  selectedFilter: 'all' | 'todo' | 'in-progress' | 'done',
  selectedTaskId: null,
  selectedCategory: null,
  
  // Async Operations
  isLoadingTasks: boolean,
  isLoadingCategories: boolean,
  
  // Messages
  error: null | string,
  successMessage: null | string
}
```

### Custom Hooks
- **`useAuth()`**: Handle authentication (sign up, sign in, logout)
- **`useTaskFetch()`**: Fetch and manage task list with auto-retry
- **`useCategoryFetch()`**: Fetch and manage categories
- **`useForm()`**: Reusable form state management with validation

### State Persistence
- **AsyncStorage** stores:
  - User authentication token
  - Last selected filters
  - User preferences
- **Firebase Firestore** stores:
  - All tasks and categories (server-side persistence)
  - User profile data

---

## 🔧 Backend & API

### Technology: Firebase (Backend-as-a-Service)

**Why Firebase?**
- ✅ Real-time database (Firestore)
- ✅ Built-in authentication
- ✅ Automatic scaling
- ✅ Free tier suitable for development/testing
- ✅ Easy integration with React Native

### API Endpoints

**Authentication Endpoints** (via Firebase Auth)
| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/auth/sign-up` | Create new user account |
| POST | `/auth/sign-in` | Sign in existing user |
| POST | `/auth/sign-out` | Sign out current user |
| POST | `/auth/reset-password` | Reset user password |

**Task Endpoints** (via Firestore)
| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/tasks` | Fetch all tasks for user |
| GET | `/tasks/{taskId}` | Fetch single task details |
| POST | `/tasks` | Create new task |
| PUT | `/tasks/{taskId}` | Update existing task |
| DELETE | `/tasks/{taskId}` | Delete task |

**Category Endpoints** (via Firestore)
| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/categories` | Fetch all categories for user |
| POST | `/categories` | Create new category |
| PUT | `/categories/{categoryId}` | Update category |
| DELETE | `/categories/{categoryId}` | Delete category |

### Request/Response Format

**Create Task Request:**
```json
{
  "title": "Complete project report",
  "description": "Finish the Q4 project report",
  "status": "in-progress",
  "categoryId": "cat-001",
  "priority": "high",
  "dueDate": "2024-12-31",
  "userId": "user-001"
}
```

**Create Task Response:**
```json
{
  "id": "task-001",
  "title": "Complete project report",
  "description": "Finish the Q4 project report",
  "status": "in-progress",
  "categoryId": "cat-001",
  "priority": "high",
  "dueDate": "2024-12-31",
  "userId": "user-001",
  "createdAt": "2024-12-01T10:00:00Z",
  "updatedAt": "2024-12-01T10:00:00Z"
}
```

### Error Handling
- **Network Errors**: User-friendly message with retry button
- **Validation Errors**: Field-level error messages in forms
- **Authentication Errors**: Specific messages (invalid email, wrong password, etc.)
- **Server Errors**: Generic message with retry option
- **Auto-retry**: Automatic retry for failed task fetches (up to 2 attempts)

---

## 📦 Project Structure

```
├── App.js                          # Main app entry point
├── src/
│   ├── api/
│   │   ├── firebaseConfig.js      # Firebase initialization
│   │   ├── authService.js          # Auth operations
│   │   └── taskService.js          # Task/Category CRUD operations
│   │
│   ├── screens/
│   │   ├── LoginScreen.js          # User sign-in
│   │   ├── SignUpScreen.js         # User registration
│   │   ├── TaskListScreen.js       # Main task list with search/filter
│   │   ├── TaskFormScreen.js       # Create/Edit task form
│   │   ├── TaskDetailScreen.js     # Single task view
│   │   ├── CategoryScreen.js       # Manage categories
│   │   └── ProfileScreen.js        # User profile/settings
│   │
│   ├── components/
│   │   ├── LoadingIndicator.js     # Loading spinner
│   │   ├── ErrorMessage.js         # Error display
│   │   ├── SuccessMessage.js       # Success feedback
│   │   ├── EmptyState.js           # Empty list state
│   │   └── TaskCard.js             # Task list item
│   │
│   ├── hooks/
│   │   ├── useAuth.js              # Auth state & methods
│   │   ├── useForm.js              # Form state management
│   │   └── useTaskFetch.js         # Task data fetching
│   │
│   ├── store/
│   │   └── taskContext.js          # Global state (Context + Reducer)
│   │
│   └── utils/
│       ├── constants.js            # App-wide constants
│       └── validation.js           # Input validation helpers
│
├── .env.example                    # Environment variables template
├── .gitignore                      # Git ignore file
├── package.json                    # Dependencies
├── app.json                        # Expo configuration
├── babel.config.js                 # Babel configuration
└── README.md                       # This file
```

---

## 🚀 Setup Instructions

### Prerequisites
- **Node.js** v16 or higher
- **npm** or **yarn** package manager
- **Expo CLI**: `npm install -g expo-cli`
- **Firebase Account**: Create at [firebase.google.com](https://firebase.google.com)

### Step 1: Install Dependencies

```bash
# Navigate to project directory
cd d:\SWE201_A3

# Install dependencies
npm install
# or
yarn install
```

### Step 2: Configure Firebase

1. **Create Firebase Project**:
   - Go to [Firebase Console](https://console.firebase.google.com)
   - Click "Create Project"
   - Enable Firestore Database and Authentication

2. **Get Firebase Credentials**:
   - Go to Project Settings
   - Copy your API key, Auth Domain, Project ID, etc.

3. **Set Environment Variables**:
   - Copy `.env.example` to `.env` (or `.env.local`)
   - Fill in your Firebase credentials:
   ```env
   EXPO_PUBLIC_FIREBASE_API_KEY=your_api_key
   EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
   EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id
   ```

4. **Setup Firestore Rules** (in Firebase Console):
   ```javascript
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /tasks/{taskId} {
         allow read, write: if request.auth.uid == resource.data.userId;
       }
       match /categories/{categoryId} {
         allow read, write: if request.auth.uid == resource.data.userId;
       }
     }
   }
   ```

### Step 3: Run the Application

**Development Mode** (Using Expo Go):
```bash
npm start
# or
expo start
```

Then scan the QR code with Expo Go app on your phone, or:
- Press `a` for Android emulator
- Press `i` for iOS simulator

**Build for Android** (APK):
```bash
expo build:android
```

**Build for iOS** (IPA):
```bash
expo build:ios
```

### Step 4: Test the App

1. **Sign Up**: Create a new account
2. **Create Task**: Add a task with title, description, category, and due date
3. **View Tasks**: See all tasks in the list view with search and filter
4. **Update Task**: Edit task details or change status
5. **Delete Task**: Remove a task with confirmation
6. **Manage Categories**: Create and organize task categories

---

## 📸 Screenshots

### Authentication Screens
- **Login Screen**: Email/password input with sign-up link
- **Sign Up Screen**: Registration form with password confirmation

### Main Screens
- **Task List Screen**: Shows all tasks with search, filter by status, and quick actions
- **Task Detail Screen**: Full task information with edit and status change options
- **Task Form Screen**: Create/edit form with validation and date picker
- **Category Screen**: Manage categories with color selection
- **Profile Screen**: User profile, stats, and logout

---

## 🎨 UI/UX Features

### Loading States
- ✅ Full-screen spinner during data fetching
- ✅ Inline spinners during form submission
- ✅ Pull-to-refresh on task list

### Error Handling
- ✅ Clear error messages for validation failures
- ✅ Network error detection with retry button
- ✅ Server error handling with user-friendly messages
- ✅ Automatic retry for failed requests

### Success Feedback
- ✅ Toast notifications for successful operations
- ✅ Animated success messages that auto-dismiss
- ✅ Confirmation dialogs for destructive actions

### User Experience
- ✅ Empty state messages with action buttons
- ✅ Search functionality across task titles and descriptions
- ✅ Filter by task status (All, To Do, In Progress, Done)
- ✅ Color-coded categories and statuses
- ✅ Clear navigation between screens
- ✅ Responsive design for different screen sizes

---

## 🔐 Security & Best Practices

### Authentication
- ✅ Firebase Authentication for secure user management
- ✅ Password minimum length validation (6 characters)
- ✅ Email format validation
- ✅ Secure token storage in AsyncStorage

### Data Security
- ✅ Firestore security rules restrict data access to task owner
- ✅ User IDs tied to all tasks and categories
- ✅ No sensitive data hardcoded in app
- ✅ Environment variables for API keys

### Code Quality
- ✅ Modular component structure
- ✅ Reusable custom hooks
- ✅ Centralized API calls
- ✅ Consistent naming conventions
- ✅ Error handling throughout
- ✅ Input validation on all forms

---

## ✨ Advanced Features (Optional)

### Implemented
- ✅ Automatic retry for failed requests (up to 2 attempts)
- ✅ Search across task titles and descriptions
- ✅ Multiple filter options (by status, category)
- ✅ Priority levels (Low, Medium, High)
- ✅ Task status workflow (To Do → In Progress → Done)
- ✅ Custom hook for form management
- ✅ AsyncStorage integration for persistence

### Potential Future Enhancements
- 🔄 WebSocket for real-time updates across devices
- 📊 Task statistics and progress charts
- 📱 Push notifications for due tasks
- 🏆 Task completion achievements
- 📧 Email reminders
- 🔗 Task dependencies/subtasks
- 🌙 Dark mode support
- 🌍 Multi-language support

---

## 🐛 Known Limitations & Notes

1. **Date Picker**: Uses native date picker (different UI on Android/iOS)
2. **Offline Mode**: App requires internet for initial task fetch (cached after first load)
3. **Image Support**: Tasks don't support image attachments (can be added in future)
4. **Notification**: Push notifications not implemented (requires additional setup)
5. **Cloud Sync**: Real-time sync requires Firestore listener (background sync not implemented)
6. **Search**: Client-side search only (more efficient for small datasets)

---

## 📝 API Integration Details

### Authentication Flow
```
1. User enters email/password
2. Firebase Auth validates credentials
3. On success:
   - Firebase returns user ID
   - App stores user data in AsyncStorage
   - Global state updated
   - User navigated to app
4. On failure:
   - Error message displayed
   - User can retry or go to sign-up
```

### Task CRUD Flow
```
Create:
  1. User fills form
  2. Client-side validation
  3. POST to Firestore with userId
  4. Firestore returns task ID
  5. Update global state
  6. Show success message

Read:
  1. On app start, fetch all tasks for user
  2. Display in list with categories
  3. On detail click, fetch full task data
  4. Show details screen

Update:
  1. User edits task
  2. Validation runs
  3. PUT to Firestore
  4. Update global state
  5. Reflect changes in UI

Delete:
  1. User confirms deletion
  2. DELETE request to Firestore
  3. Remove from global state
  4. Update UI
```

---

## 📞 Support & Troubleshooting

### Common Issues

**Issue: Firebase connection failed**
- ✅ Check internet connection
- ✅ Verify Firebase credentials in .env
- ✅ Ensure Firestore is enabled in Firebase Console
- ✅ Check Firestore security rules

**Issue: Tasks not saving**
- ✅ Verify user is authenticated
- ✅ Check Firebase Firestore quota
- ✅ Review security rules (userId must match)
- ✅ Check network connectivity

**Issue: Date picker not working**
- ✅ Install @react-native-community/datetimepicker
- ✅ Ensure it's linked properly with Expo

**Issue: App crashes on startup**
- ✅ Clear cache: `expo start -c`
- ✅ Reinstall packages: `rm -rf node_modules && npm install`
- ✅ Check for syntax errors in configuration files

---

## 📖 Code Examples

### Creating a Task
```javascript
import * as taskService from '../api/taskService';

const newTaskId = await taskService.createTask({
  title: 'Buy groceries',
  description: 'Milk, bread, eggs',
  status: 'todo',
  categoryId: 'cat-001',
  priority: 'medium',
  dueDate: new Date('2024-12-25'),
  userId: 'user-001'
});
```

### Filtering Tasks
```javascript
const filteredTasks = tasks.filter(task => 
  task.status === selectedStatus && 
  task.title.toLowerCase().includes(searchText.toLowerCase())
);
```

### Using Custom Form Hook
```javascript
const form = useForm(
  { title: '', description: '' },
  async (values) => {
    await createTask(values);
  },
  {
    title: validateTaskTitle,
    description: validateTaskDescription
  }
);
```

---

## 📄 License

This project is part of SWE201 coursework and is provided as-is for educational purposes.

---

## 👤 Author

**Student**: [Your Name]  
**Module**: SWE201 - BE Software Engineering  
**Date**: December 2024

---

## 📚 References

- [React Native Documentation](https://reactnative.dev)
- [Expo Documentation](https://docs.expo.dev)
- [Firebase Documentation](https://firebase.google.com/docs)
- [React Navigation](https://reactnavigation.org)
- [AsyncStorage API](https://react-native-async-storage.github.io/async-storage/)

---

**Last Updated**: December 2024  
**Version**: 1.0.0