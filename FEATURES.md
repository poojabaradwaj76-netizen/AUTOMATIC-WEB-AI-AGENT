# AI Job Application Agent - Features Documentation

## Overview
This dashboard includes comprehensive JavaScript functionality for form validation, data persistence, API integration, automation simulation, theme management, and activity logging with export capabilities.

---

## 1. Form Validation

### Location: `lib/validation.ts`

**Features:**
- Email validation with regex pattern matching
- URL validation using native URL API
- Real-time field validation with error messages
- Custom validation errors for each field

**Validation Rules:**
- Full Name: Minimum 2 characters, cannot be empty
- Email: Must be valid email format
- Task Description: Minimum 3 characters, cannot be empty
- Website URL: Optional, but must be valid format if provided

**Implementation in Components:**
```typescript
// Example from application-form.tsx
const validationErrors = validateFormData(formData)
setErrors(validationErrors)
```

**Error Display:**
- Real-time validation on blur events
- Field-level error messages in red
- Submit button disabled when errors exist

---

## 2. Local Storage Persistence

### Location: `hooks/use-local-storage.ts`

**Features:**
- Automatic data persistence to browser localStorage
- Survives page refreshes and browser restarts
- Type-safe with TypeScript generics
- Loading state management for hydration

**What Gets Persisted:**
- Activity logs: `automation-logs`
- Results metrics: `automation-results`

**Usage Example:**
```typescript
const [logs, setLogs, logsLoaded] = useLocalStorage('automation-logs', [])

// Data automatically syncs to localStorage on update
setLogs(newLogs)

// Check if data is loaded before rendering
useEffect(() => {
  if (logsLoaded) {
    // Safe to use logs
  }
}, [logsLoaded])
```

**Key Features:**
- Prevents hydration mismatch errors
- Handles non-browser environments gracefully
- JSON serialization/deserialization built-in

---

## 3. Dark/Light Mode Toggle

### Location: `hooks/use-theme.ts` and `components/theme-toggle.tsx`

**Features:**
- Persistent theme preference stored in localStorage
- Respects system dark mode preference
- Smooth transitions between themes
- Real-time DOM updates

**Theme Storage:**
- Saved in localStorage as `theme: 'dark' | 'light'`
- Falls back to system preference if no saved preference

**Implementation:**
```typescript
const { theme, setTheme, toggleTheme, isLoaded } = useTheme()

// Manual theme change
setTheme('light')

// Toggle between themes
toggleTheme()

// Check if theme is loaded
if (isLoaded) {
  // Safe to render theme-dependent content
}
```

**UI Component:**
- Toggle button in top-right header
- Visual indicator with moon/sun emoji
- Smooth animation on toggle

---

## 4. API Integration

### Endpoints: `app/api/submit-task/route.ts` and `app/api/simulate-automation/route.ts`

#### Submit Task Endpoint
**POST** `/api/submit-task`

**Request Body:**
```json
{
  "fullName": "string",
  "email": "string",
  "jobRole": "string",
  "website": "string (optional)"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Task submitted successfully",
  "taskId": "task_1234567890",
  "data": {
    "fullName": "string",
    "email": "string",
    "jobRole": "string",
    "website": "string"
  }
}
```

**Validation:**
- Server-side email and URL validation
- Required field checks
- Returns 400 for invalid data, 500 for server errors

#### Simulate Automation Endpoint
**POST** `/api/simulate-automation`

**Request Body:**
```json
{
  "taskId": "string"
}
```

**Response:**
```json
{
  "success": true,
  "taskId": "string",
  "steps": [
    {
      "step": "string",
      "status": "string",
      "message": "string",
      "type": "info|success|error|warning"
    }
  ],
  "totalSteps": 8,
  "estimatedDuration": 9000
}
```

---

## 5. Web Automation Simulation

### Location: `app/page.tsx` - handleSubmit function

**Workflow:**
1. Form data submitted to `/api/submit-task`
2. Receives taskId from API response
3. Initiates automation with `/api/simulate-automation`
4. Executes steps sequentially with 1.2-second intervals
5. Updates UI state and logs for each step

**Steps Executed:**
- Initializing agent
- Opening website
- Analyzing form
- Filling form
- Validating entries
- Submitting form
- Completion

**Error Handling:**
- Try-catch wrapper around entire workflow
- API error logging with detailed messages
- Graceful fallback with error logs

---

## 6. Activity Log Management

### Location: `components/activity-log.tsx`

**Features:**
- Real-time log updates during automation
- Color-coded message types (info, success, error, warning)
- Icon indicators for each log entry
- Timestamp tracking for all events

**Log Entry Structure:**
```typescript
interface LogEntry {
  id: string              // Unique identifier
  timestamp: string       // Time when log was created
  message: string         // Log message
  type: 'info' | 'success' | 'error' | 'warning'
}
```

**Export Functionality:**
- Download as JSON: Full structured data export
- Download as CSV: Spreadsheet-compatible format
- Dropdown menu for export options
- Only visible when logs exist

**Export Implementation:**
```typescript
// JSON export
exportLogsAsJSON(logs, 'activity-logs.json')

// CSV export
exportLogsAsCSV(logs, 'activity-logs.csv')
```

---

## 7. Results Tracking

### Component: `components/results-card.tsx`

**Metrics Tracked:**
- **Tasks Completed**: Total number of tasks executed
- **Success**: Successfully completed tasks
- **Failed**: Failed task attempts

**Data Persistence:**
- Results stored in localStorage as `automation-results`
- Survives page refreshes
- Updated in real-time during automation

**State Management:**
```typescript
setResults((prev) => ({
  ...prev,
  applicationsSent: prev.applicationsSent + 1,
  success: prev.success + 1
}))
```

---

## 8. Status Section with Progress Tracking

### Component: `components/status-section.tsx`

**Visual Progress:**
- Step-by-step progress indicator
- Color-coded status (pending, active, completed)
- Animated pulse on active step
- Current status display

**Steps Displayed:**
1. Initializing - Blue/pending
2. Opening website - Blue/pending
3. Filling form - Blue/pending
4. Submitting - Blue/pending

---

## JavaScript Development Practices

### Error Handling
```typescript
try {
  const response = await fetch('/api/endpoint')
  if (!response.ok) throw new Error('API Error')
  const data = await response.json()
} catch (error) {
  console.error('[v0] Error:', error)
  addLog(`Error: ${error.message}`, 'error')
}
```

### Debug Logging
```typescript
// Standard debug format for tracing execution
console.log('[v0] Action performed:', details)
console.error('[v0] Error occurred:', error)
```

### TypeScript Types
All functions are fully typed with TypeScript interfaces for:
- Props validation
- State management
- API responses
- Form data

---

## Browser Compatibility

- **localStorage**: Supported in all modern browsers
- **Fetch API**: Used for API calls
- **CSS Classes**: Dynamically applied for theme switching
- **URL API**: Native validation support

## Performance Considerations

- localStorage is queried once on component mount
- API calls are minimal and efficient
- Logs are kept in memory (max-height scrollable)
- Export operations are handled client-side for privacy

---

## Usage Examples

### Starting a Task
```typescript
// User fills form and clicks "Start Agent"
handleSubmit(formData)
// → Validates data
// → Calls /api/submit-task
// → Calls /api/simulate-automation
// → Executes steps sequentially
// → Updates logs and results
// → Persists data to localStorage
```

### Exporting Logs
```typescript
// User clicks "Export" button
// Select "Download as JSON" or "Download as CSV"
// File automatically downloads to device
// Data format: structured or spreadsheet-compatible
```

### Changing Theme
```typescript
// User clicks theme toggle
// Calls toggleTheme()
// Updates HTML class
// Saves preference to localStorage
// Page re-renders with new colors
```
