# AGENTS.md — DayTrace Development Handbook

> **Purpose:** Central development instruction manual for all AI coding agents working on DayTrace.
>
> **Project:** DayTrace — Personal Daily Journal & Diary  
> **Platforms:** Android and iOS  
> **Framework:** React Native + Expo  
> **Language:** TypeScript  
> **Backend:** None  
> **Authentication:** None (local-only application)  
> **Database:** Expo SQLite  
> **File Storage:** Local device storage  
> **Architecture:** Local-first, offline-only architecture

---

# 1. Project Overview

## 1.1 About DayTrace

DayTrace is a personal daily journaling and diary application designed to help users document their experiences, thoughts, memories and important moments.

The application should feel:

- Peaceful and comfortable.
- Minimalist and premium.
- Personal rather than corporate.
- Modern without unnecessary complexity.
- Effortless to navigate and use.
- Reliable without requiring an internet connection.

The central experience is writing and revisiting personal memories.

DayTrace must not resemble a complicated productivity dashboard or task-management application.

## 1.2 Core Product Principles

All implementation decisions should follow these principles:

1. Writing experience comes first.
2. User data must never be casually lost.
3. All core functionality must work offline.
4. User privacy is a major architectural priority.
5. Data must remain stored locally on the device.
6. Visual consistency must be maintained.
7. Features should remain simple and intuitive.
8. Performance should be prioritised on ordinary mobile devices.
9. Data persistence must be reliable.
10. Architecture should support future expansion without unnecessary complexity.

---

# 2. Technology Stack

Use the following technologies unless an existing project constraint requires an explicitly documented alternative.

| Category | Technology |
|---|---|
| Framework | React Native |
| Development platform | Expo |
| Language | TypeScript |
| Navigation | Expo Router |
| Local database | Expo SQLite |
| Local file storage | Expo FileSystem |
| Device connectivity | Expo-compatible NetInfo integration (only if required) |
| Image selection | Expo Image Picker |
| Image rendering | Expo Image |
| Typography | Poppins |
| Icons | Lucide React Native |

## 2.1 Backend Architecture

DayTrace does not use a backend.

Do not introduce:

- Supabase.
- Firebase.
- Firestore.
- Firebase Authentication.
- Supabase Authentication.
- Cloud databases.
- Cloud storage services.
- Remote synchronisation services.
- External APIs for ordinary application functionality.

All core application functionality must operate locally.

Do not introduce backend dependencies without explicit developer approval.

## 2.2 Local Database Responsibilities

Expo SQLite is responsible for:

- Persisting journal entries.
- Storing attachment metadata.
- Supporting offline search.
- Tracking entry modification timestamps.
- Maintaining locally available date indexes for Home and Journal summaries.
- Managing database migrations.
- Supporting data export and backup operations.

SQLite is the application's single source of truth.

All journal operations must work without internet connectivity.

## 2.3 Local File Storage Responsibilities

Expo FileSystem is responsible for:

- Storing photographs selected by users.
- Maintaining permanent local image copies.
- Organising attachment directories.
- Managing exported journal backups.
- Removing unused attachment files.
- Ensuring photographs remain available after application restarts.

Do not rely on temporary image-picker URIs remaining available indefinitely.

Copy selected photographs into the application's permanent document directory.

---

# 3. Existing Workspace and Project Architecture

AI coding agents must adapt to the existing project workspace.

**Do not assume a predefined folder structure or create an entirely new architecture without first inspecting the repository.**

## 3.1 Before Making Changes

Before implementing anything:

1. Inspect the current workspace and repository structure.
2. Identify the existing application entry points.
3. Inspect `package.json` and installed dependencies.
4. Identify the current navigation implementation.
5. Inspect existing screens, components, hooks and services.
6. Inspect existing database integrations.
7. Identify existing configuration files.
8. Read relevant documentation and project instructions.
9. Understand the conventions already established in the project.

## 3.2 Architecture Adaptation

- Follow the existing project architecture wherever practical.
- Reuse existing folders, components and services.
- Maintain established naming conventions.
- Extend existing implementations instead of unnecessarily replacing them.
- Keep new functionality consistent with the current codebase.
- Avoid creating duplicate services or components.
- Avoid unnecessary folder restructuring.
- Do not introduce architectural abstractions without a clear reason.

If the existing architecture needs improvement, make focused changes and explain why they are necessary.

## 3.3 New Files and Folders

When new functionality requires additional files:

- Place them in the most appropriate existing directories.
- Follow the project's established organisation.
- Use descriptive filenames.
- Keep responsibilities clearly separated.
- Avoid creating unnecessary folders.
- Ensure imports and dependencies remain consistent.

## 3.4 Existing Project Preservation

Never assume the workspace is an empty project.

Do not:

- Replace the existing application structure.
- Delete existing files without justification.
- Recreate existing functionality.
- Overwrite existing configuration unnecessarily.
- Change the framework or technology stack without explicit approval.

**Important:** The existing workspace is the foundation of DayTrace. Adapt to it rather than forcing it to adapt to an arbitrary structure.

---

# 4. Design System

Visual consistency is extremely important.

DayTrace should have a warm, cozy, premium aesthetic inspired by modern Apple interfaces.

## 4.1 Colour Palette

Use the following initial design tokens.

| Token | HEX | Purpose |
|---|---|---|
| Primary | `#C96F43` | Main burnt-orange accent |
| Primary Dark | `#A95431` | Pressed states and emphasis |
| Primary Light | `#F0C5AA` | Soft accent backgrounds |
| Background | `#FAF6F0` | Main warm cream background |
| Surface | `#FFFDF9` | Main component surfaces |
| Surface Secondary | `#F3ECE3` | Secondary backgrounds |
| Text Primary | `#332A25` | Main text |
| Text Secondary | `#88796F` | Supporting text |
| Text Muted | `#AA9C91` | Metadata and placeholders |
| Border | `#E9DED2` | Subtle separators |
| Success | `#64866A` | Successful operations |
| Error | `#C75B52` | Errors and destructive states |

These values are the initial design-system defaults. Maintain them centrally rather than repeating HEX values throughout components.

## 4.2 Typography

Primary font: **Poppins**

Use a clear hierarchy.

| Style | Suggested size | Weight |
|---|---:|---|
| Display title | 32–36px | Bold |
| Screen heading | 25–28px | SemiBold |
| Section heading | 19–22px | SemiBold |
| Card title | 16–18px | Medium |
| Body | 15–16px | Regular |
| Secondary | 13–14px | Regular |
| Caption | 11–12px | Medium |

Load font files through Expo's font-loading system.

Use appropriate font weights rather than simulating bold text unnecessarily.

Journal content must remain comfortable to read for extended periods.

## 4.3 Spacing

Use a consistent spacing scale.

```ts
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 40,
};
```

## 4.4 Border Radius

```ts
export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 26,
  pill: 999,
};
```

## 4.5 Glassmorphism

Use subtle translucent surfaces.

Appropriate applications include:

- Floating navigation elements.
- Modal backgrounds.
- Floating action controls.
- Selected interface elements.
- Subtle overlays.

Guidelines:

- Maintain sufficient text contrast.
- Avoid transparency on important reading surfaces.
- Do not place glass effects on every component.
- Avoid excessive blur.
- Keep surfaces visually lightweight.

Use native-compatible blur libraries only when genuinely necessary.

## 4.6 UI Principles

Always prioritise:

1. Minimalism.
2. Generous whitespace.
3. Rounded surfaces.
4. Subtle shadows.
5. Consistent spacing.
6. Clear visual hierarchy.
7. Restrained animations.
8. Native-feeling interactions.
9. Readability.
10. Accessibility.

Avoid:

- Excessive gradients.
- Bright saturated colours.
- Too many cards.
- Unnecessary borders.
- Excessive glass effects.
- Cluttered dashboards.
- Inconsistent typography.
- Random component styling.

## 4.7 Future Dark Theme

Prepare the theme architecture for dark mode.

Do not prioritise implementing dark mode during the initial development phases.

Components must reference semantic design tokens rather than hardcoded colours.

---

# 5. Navigation

Use bottom tab navigation.

The primary navigation should contain:

1. Home.
2. Journal.
3. Search.
4. Settings.

Home is the initial tab, so opening the application lands on the daily overview. Use Expo Router with a consistent tab layout.

The journal editor should be accessible without unnecessarily complicating the tab navigation.

Navigation requirements:

- Consistent across Android and iOS.
- Appropriate safe-area handling.
- Clear active tab indicators.
- Smooth transitions.
- Native-feeling interactions.
- No unnecessary navigation layers.

There is no cloud authentication or authenticated navigation.

Users should be able to open the application and immediately access their locally stored journal.

Do not introduce login or registration screens unless explicitly requested.

---

# 6. Daily Journal Feature

This is the most important feature in DayTrace.

## 6.1 Required Functionality

Users must be able to:

- Create journal entries.
- Edit existing entries.
- Delete entries.
- Enter a title.
- Write longer journal content.
- Associate entries with dates.
- Browse previous entries.
- Open entries from specific dates.
- Attach photographs.
- Preserve supported formatting.
- Save changes locally.
- Access entries without internet connectivity.

## 6.2 Writing Experience

The editor should be distraction-free.

Prioritise:

- Comfortable text input.
- Generous writing space.
- Keyboard-aware layout.
- Clear title and body hierarchy.
- Minimal editor controls.
- Automatic local saving.
- Visible save feedback.

Do not interrupt users with unnecessary dialogs while writing.

## 6.3 Saving Behaviour

Implement reliable local saving.

Recommended behaviour:

1. User creates or edits content.
2. Changes are persisted to SQLite.
3. UI reflects the saved local state.
4. Save status updates appropriately.
5. Changes remain available after application restarts.

Use debouncing for frequent text changes where appropriate.

Do not rely exclusively on component unmounting or navigation events to save journal content.

Use SQLite transactions when multiple related records need to be updated together.

## 6.4 Deletion

Require confirmation before destructive deletion.

Deletion should:

1. Confirm the user's intention.
2. Remove the entry from the active journal.
3. Delete or mark associated attachment metadata appropriately.
4. Clean up associated local photographs when safe.
5. Ensure no orphaned files remain.

Do not delete an image that is still referenced by another record.

---

# 7. Home

Home is the default tab and gives a calm overview of today without duplicating the Journal screen.

Required functionality:

- Show today's date and a time-of-day greeting (morning, afternoon or evening).
- Show one bundled quote with its attribution.
- Show today's journal prompt with a direct way to start writing.
- Show a compact week view with an indicator for each day that has an entry.
- Show the current writing streak.
- Offer a link back to the most recent entry, preferring a memory from the same day a year earlier when one exists.

## 7.1 Quotes

Quotes are bundled with the application and work entirely offline.

- Do not fetch quotes from a network or remote API.
- Choose a quote only when the app opens or returns to the foreground after a meaningful absence, not on tab switches, rotation, theme changes or re-renders.
- Rotate through the bundled list in a shuffled order so every quote appears before any repeats.
- Never show the same quote twice in a row.
- Persist the rotation position locally so a restart continues where it left off.
- Keep quote text concise and attributions accurate. Do not invent an author.
- Fade the text in briefly when the quote changes, and change it instantly when reduced motion is enabled.

## 7.2 Data

Home data must be obtained from SQLite.

Do not introduce remote queries or network dependencies.

Reuse the existing journal and prompt services rather than duplicating date or streak logic.

Use consistent date handling and account for local timezone boundaries.

Keep the summary cheap to compute: load it when the tab regains focus, avoid loading every attachment, and let the screen scroll with enough bottom padding for the floating tab bar.

## 7.3 Accessibility

- Expose the quote as a single element labelled with its text and author.
- Hide purely decorative artwork from screen readers.
- Label every interactive target and keep touch targets at least 44px.
- Describe week indicators in words, not colour alone.
- Maintain readable contrast and tolerate large font settings.

---

# 8. Photo Attachments

Users must be able to attach photographs to journal entries.

## 8.1 Functionality

Support:

- Selecting images from the gallery.
- Previewing selected photographs.
- Attaching images to entries.
- Removing attachments.
- Displaying attached photographs.
- Retaining local photographs after application restarts.
- Managing local image files.
- Preventing broken image references.

## 8.2 Storage Architecture

Store photographs in the application's permanent document directory using Expo FileSystem.

Recommended directory structure:

```text
documentDirectory/
  journal-photos/
    {entry_id}/
      {attachment_id}.jpg
```

Use stable attachment IDs.

Store the relative file path or durable URI in SQLite.

Do not depend on temporary image-picker URIs.

Do not use public or private cloud buckets because DayTrace does not use cloud storage.

## 8.3 Local Photo Handling

When an image is selected:

1. Request the required gallery permissions.
2. Copy the selected image into the application's document directory.
3. Create attachment metadata in SQLite.
4. Associate the attachment with its journal entry.
5. Display the local image.
6. Preserve the file reference across application restarts.

When removing an image:

1. Remove or update its database metadata.
2. Verify that the file is no longer referenced.
3. Delete the local file when safe.

Use appropriate error handling to prevent broken attachments.

## 8.4 Image Quality

Avoid unnecessary compression.

Preserve reasonable image quality while managing storage and application performance.

Use appropriate caching and lazy image loading.

Do not load every attachment into memory simultaneously.

---

# 9. Search and Filtering

Search must work entirely offline.

## 9.1 Search Functionality

Users should be able to search:

- Journal titles.
- Journal content.
- Previously created entries.

Support:

- Chronological browsing.
- Date filtering.
- Local search.
- Empty search states.
- Clear search controls.

## 9.2 Local Search

Use SQLite for local search.

Start with indexed title and content queries using SQLite's `LIKE` functionality.

If performance requires it, introduce SQLite FTS5 for full-text search.

Do not introduce a complex search engine unnecessarily.

All journal entries stored in the local database should be searchable.

No remote search functionality is required.

---

# 10. Local Database Architecture

Expo SQLite is the only database used by DayTrace.

## 10.1 Database Responsibilities

The database must handle:

- Journal entry persistence.
- Attachment metadata.
- Date-based queries.
- Search queries.
- Database migrations.
- Data consistency.
- Local data export and import.

Create one central database initialisation mechanism.

Do not initialise multiple independent database connections unnecessarily.

## 10.2 Database Initialisation

Requirements:

- Initialise SQLite when the application starts.
- Ensure migrations execute before database-dependent screens are used.
- Handle database initialisation errors.
- Avoid repeated initialisation.
- Use transactions where appropriate.
- Preserve existing user data during schema upgrades.

Use version-controlled local database migrations.

Do not destroy or recreate the database during normal application startup.

## 10.3 Data Persistence

All important user-generated data must be stored persistently.

Do not use React component state, AsyncStorage or temporary variables as the primary storage location for journal entries.

Use SQLite for structured data.

Use Expo FileSystem for photographs and exported files.

AsyncStorage may be used for small non-critical application preferences when appropriate.

---

# 11. Local Data Models

Maintain shared TypeScript interfaces.

Example:

## 11.1 JournalEntry

```ts
export interface JournalEntry {
  id: string;

  title: string;
  content: string;

  entryDate: string;

  createdAt: string;
  updatedAt: string;
}
```

## 11.2 PhotoAttachment

```ts
export interface PhotoAttachment {
  id: string;
  entryId: string;

  localUri: string;

  createdAt: string;
}
```

## 11.3 Application Settings

```ts
export interface AppSettings {
  theme: 'light' | 'dark' | 'system';

  notificationsEnabled: boolean;
}
```

Only implement settings that are actually required by the application.

Avoid introducing unnecessary fields or models.

Use explicit mapping between:

- SQLite database records.
- TypeScript application models.
- UI components.

Do not expose raw database structures throughout the UI.

Use consistent naming conventions.

Use ISO 8601 timestamps for timestamp values.

Store entry dates separately from timestamps.

Treat journal dates as calendar dates, not arbitrary UTC timestamps.

Be careful with timezone conversions to prevent entries appearing on the wrong day.

---

# 12. Recommended Local Database Schema

The following schema is a recommended starting point. Adapt it to the existing project and database conventions.

## 12.1 journal_entries

| Column | Type |
|---|---|
| id | TEXT PRIMARY KEY |
| title | TEXT |
| content | TEXT |
| entry_date | TEXT |
| created_at | TEXT |
| updated_at | TEXT |

Generate stable UUIDs on the device.

## 12.2 photo_attachments

| Column | Type |
|---|---|
| id | TEXT PRIMARY KEY |
| entry_id | TEXT |
| local_uri | TEXT |
| created_at | TEXT |

Use a foreign key referencing `journal_entries(id)`.

Enable SQLite foreign key enforcement.

## 12.3 app_settings

| Column | Type |
|---|---|
| key | TEXT PRIMARY KEY |
| value | TEXT |

Use this table for persistent application preferences when SQLite is appropriate.

## 12.4 Database Indexes

Add appropriate indexes for:

- Entry date.
- Entry creation timestamp.
- Entry modification timestamp.
- Attachment entry ID.
- Frequently searched fields where appropriate.

Use SQLite transactions for operations that modify multiple related records.

## 12.5 Database Migrations

Maintain a versioned migration system.

Requirements:

- Track the current database version.
- Apply migrations in the correct order.
- Never rerun completed migrations unnecessarily.
- Preserve existing entries during upgrades.
- Handle migration failures safely.
- Test migrations against existing database data.

Never drop the existing journal database simply to simplify a schema update.

---

# 13. Local File Management

Photo attachments and exported backups must be managed carefully.

## 13.1 File Storage

Use Expo FileSystem.

Keep application-owned files inside the application's document directory.

Use predictable file organisation.

Do not save permanent user data exclusively in temporary cache directories.

## 13.2 File Management Requirements

- Use stable filenames.
- Avoid duplicate image copies.
- Check whether a file exists before attempting to display it.
- Handle missing files gracefully.
- Clean up unused attachment files.
- Avoid deleting files still referenced by database records.
- Handle insufficient storage errors.
- Keep database and file operations consistent.

## 13.3 Data Integrity

The database and filesystem are separate storage systems.

Therefore, operations involving both must handle partial failures.

For example:

If an image copy succeeds but its SQLite insert fails, clean up the unused file.

If a database deletion succeeds but file deletion fails, record or report the cleanup failure and retry safely.

Never silently leave broken attachment references.

---

# 14. Local Data Backup and Export

Data preservation is an important requirement for a journaling application.

Users should eventually be able to export their journal data.

## 14.1 Backup Considerations

Prepare the architecture for:

- Exporting journal entries.
- Exporting attachment metadata.
- Including photographs in backups.
- Importing previously exported journal data.
- Restoring journal entries.
- Preventing duplicate entries during import.

A backup should preserve:

- Entry IDs.
- Titles.
- Content.
- Entry dates.
- Creation timestamps.
- Modification timestamps.
- Photograph attachments.

## 14.2 Export Format

Prefer a structured format such as JSON for journal metadata.

Photographs should be included as actual image files rather than temporary references.

A possible export structure:

```text
DayTrace-Backup/
  manifest.json
  journal_entries.json
  attachments/
    image-1.jpg
    image-2.jpg
```

Use a ZIP archive if a single-file export is implemented.

## 14.3 Import Requirements

When importing a backup:

- Validate the backup structure.
- Validate entry data.
- Validate attachment files.
- Prevent accidental duplicate entries.
- Preserve stable IDs where appropriate.
- Use transactions for database inserts.
- Handle invalid files safely.
- Never overwrite existing journal entries silently.

## 14.4 Important Restrictions

Do not implement automatic cloud backup.

Do not upload journal data to external services.

Any future external backup integration requires explicit developer approval.

---

# 15. Services and Business Logic

Keep business logic separate from components.

Recommended service responsibilities:

### JournalService

- Creating entries.
- Editing entries.
- Deleting entries.
- Reading entries.
- Retrieving entries by date.
- Coordinating local persistence.

### AttachmentService

- Selecting images.
- Maintaining permanent local image copies.
- Creating attachment metadata.
- Removing attachments.
- Handling file errors.
- Cleaning up unused files.

### SearchService

- Searching titles.
- Searching content.
- Filtering by date.
- Retrieving chronological results.

### DatabaseService

- SQLite initialisation.
- Database migrations.
- Transactions.
- Repository operations.
- Database error handling.

### BackupService

- Exporting journal data.
- Importing journal data.
- Managing backup files.
- Validating imported data.
- Preventing duplicate records.

Services should have clear responsibilities.

Avoid placing all business logic in one large service.

Adapt these responsibilities to the existing workspace instead of creating unnecessary service layers.

---

# 16. User Experience Requirements

DayTrace must feel calm and responsive.

Prioritise:

- Fast startup.
- Smooth navigation.
- Comfortable writing.
- Keyboard-aware layouts.
- Appropriate safe-area handling.
- Clear loading indicators.
- Helpful empty states.
- Friendly error messages.
- Confirmation for destructive actions.
- Accessibility.
- Consistent behaviour across screen sizes.

## 16.1 Empty States

Examples:

- No journal entries yet.
- No entries for this date.
- No search results.
- No photographs attached.

Use friendly, concise language.

Avoid unnecessary illustrations or complicated empty-state layouts.

## 16.2 Save Feedback

Give subtle feedback when an entry is saved locally.

The application should clearly indicate when local saving has completed.

There is no cloud synchronisation status.

Do not introduce cloud-sync indicators such as:

- Uploading.
- Synchronising.
- Synced.
- Cloud backup complete.

## 16.3 Animations

Use restrained animations.

Avoid unnecessary motion.

Respect reduced-motion accessibility preferences where practical.

---

# 17. Performance

Optimise for ordinary Android and iOS devices.

Pay attention to:

- Large journal lists.
- Home summary rendering (quote, week dots, memories).
- SQLite query performance.
- Image loading.
- Filesystem operations.
- Memory usage.
- Application startup.
- Database migrations.

Requirements:

1. Use efficient list rendering.
2. Paginate large journal collections.
3. Avoid loading every photograph simultaneously.
4. Index frequently queried SQLite columns.
5. Avoid unnecessary network requests.
6. Debounce search where appropriate.
7. Keep image dimensions and caching under control.
8. Avoid repeated database initialisation.
9. Keep database queries efficient.
10. Avoid unnecessary dependencies.

Never sacrifice data reliability for small performance improvements.

---

# 18. Security and Privacy

Journal content is personal information.

Treat it accordingly.

Requirements:

- Keep journal data inside the application's local storage.
- Do not send journal content to external services.
- Do not introduce unnecessary analytics.
- Avoid logging complete journal contents.
- Handle errors without exposing sensitive information.
- Keep dependencies maintained.
- Avoid unnecessary collection of personal information.
- Do not expose local journal files through unintended public access.

## 18.1 Local Data Isolation

DayTrace does not currently have user accounts.

All journal data belongs to the local application installation.

Do not introduce multi-user authentication or account switching without explicit approval.

## 18.2 Device Security

Use platform-provided application storage.

Where appropriate, consider secure storage for sensitive application preferences.

Do not implement custom encryption without a clear security design.

If application-level encryption is introduced in the future, it must be designed carefully to avoid permanent data loss through lost encryption keys.

## 18.3 Data Deletion

Provide predictable deletion behaviour.

When a user deletes an entry:

- Remove its database record.
- Remove associated attachment metadata.
- Clean up associated local photographs safely.

If account deletion is not applicable, do not introduce account-related functionality.

Clearly distinguish deleting an individual entry from deleting all application data.

---

# 19. Code Quality Standards

All agents must follow these standards.

## TypeScript

- Prefer strict TypeScript.
- Define explicit interfaces.
- Avoid `any`.
- Use proper return types for important functions.
- Validate external data.
- Avoid unsafe type assertions.
- Keep database models and application models distinct.

## Components

- Keep components focused.
- Reuse appropriate UI elements.
- Avoid excessively large files.
- Separate presentation from business logic.
- Avoid unnecessary prop complexity.

## Naming

Use:

- PascalCase for React components and types.
- camelCase for variables and functions.
- UPPER_SNAKE_CASE for constants where appropriate.
- Descriptive filenames.

## Error Handling

- Handle expected failures explicitly.
- Provide useful error messages.
- Do not silently swallow errors.
- Preserve locally saved data after application failures.
- Log technical diagnostics without private journal contents.

## Dependencies

Do not introduce a package without a clear reason.

Prefer Expo-compatible libraries.

Use `npx expo install` when installing Expo-managed native dependencies.

Do not install multiple libraries that solve the same problem unnecessarily.

Do not install backend or cloud-service packages.

## Formatting

Use consistent ESLint and Prettier configuration where appropriate.

Keep imports organised.

Remove unused imports and dead code.

---

# 20. Testing Requirements

A feature is not complete merely because its interface renders.

Test actual behaviour.

## 20.1 Journal

Test:

- Creating entries.
- Editing entries.
- Deleting entries.
- Saving long content.
- Saving during navigation.
- Restarting the application.
- Correct date association.
- Persistence after application restarts.

## 20.2 Home

Test:

- Today's date and greeting.
- Quote selection on app open and on a foreground return after a meaningful absence.
- The quote stays put across tab switches, rotation and theme changes.
- A full quote cycle shows every quote once with no immediate repeat.
- The rotation position survives an application restart.
- Today's prompt opens the editor with the prompt attached.
- Week indicators match entries stored in SQLite.
- The streak label matches the Journal streak pill.
- The memory card prefers an entry from one year ago and otherwise shows the most recent entry, hiding only when the journal is empty.
- The memory card label matches the entry's date.
- Empty and error states, and the inline retry.
- Reduced motion and large font settings.

## 20.3 Attachments

Test:

- Image selection.
- Image previews.
- Copying images to permanent storage.
- Image persistence after restarting.
- Removing attachments.
- Missing image files.
- Failed file operations.
- Insufficient device storage.

## 20.4 Search

Test:

- Title search.
- Content search.
- Date filtering.
- Empty results.
- Offline search.
- Large local datasets.

## 20.5 Database

Test:

- Database initialisation.
- Database migrations.
- SQLite transactions.
- Database persistence.
- Application restarts.
- Invalid data handling.
- Foreign key constraints.
- Data integrity.

## 20.6 Backup and Restore

Test:

- Exporting journal entries.
- Exporting photographs.
- Importing valid backups.
- Importing invalid backups.
- Duplicate prevention.
- Restoring large backups.
- Preserving existing data during import.

## 20.7 Privacy

Test:

- Journal content is not transmitted to external services.
- Local photographs remain inside application-managed storage.
- Application data is not accidentally exposed.
- No credentials or unnecessary personal information are stored.

---

# 21. AI Coding Agent Behaviour

This section is mandatory for every AI coding agent.

## 21.1 Before Implementation

1. Read AGENTS.md completely.
2. Inspect the existing project structure.
3. Inspect package.json.
4. Understand existing dependencies.
5. Inspect relevant components and services.
6. Identify affected files.
7. Understand existing architecture.
8. Check whether the requested functionality already exists.
9. Plan the smallest reasonable implementation.

Never rewrite working code unnecessarily.

## 21.2 During Implementation

1. Work feature by feature.
2. Keep changes focused.
3. Follow the established architecture.
4. Reuse existing components.
5. Maintain design consistency.
6. Avoid unnecessary dependencies.
7. Explain important architectural decisions.
8. Handle loading, empty and error states.
9. Preserve existing functionality.
10. Test affected functionality.
11. Ensure data is persisted locally.
12. Maintain privacy and data integrity requirements.

## 21.3 After Implementation

1. Check TypeScript errors.
2. Run relevant linting checks.
3. Run available tests.
4. Check broken imports.
5. Check unused dependencies.
6. Review affected screens.
7. Verify data persistence.
8. Verify functionality after application restarts.
9. Report what was implemented.
10. Report incomplete functionality.
11. Explain configuration required from the developer.

Never claim a feature works without verifying it.

Never replace real functionality with fake data simply to make a screen look complete.

## 21.4 Important Restrictions

- Do not implement multiple unrelated features in one enormous change.
- Do not modify project configuration without understanding the consequences.
- Do not delete files without a valid reason.
- Do not change the technology stack silently.
- Do not invent APIs.
- Do not hardcode sensitive information.
- Do not leave critical functionality as TODO comments.
- Do not sacrifice maintainability for speed.
- Do not introduce cloud services.
- Do not introduce authentication without explicit approval.
- Do not introduce unnecessary network dependencies.
- Do not silently discard journal content.
- Do not rely on temporary storage for permanent user data.

## 21.5 Missing Configuration

DayTrace does not require backend credentials or cloud configuration.

If a requested feature appears to require an external service:

- Explain why the service might be necessary.
- Investigate whether a local alternative exists.
- Prefer a local implementation.
- Ask for explicit approval before introducing external services.

---

# 22. Development Workflow

Build DayTrace incrementally.

Do not attempt to implement the entire application simultaneously.

## Phase 1 — Project Foundation

Tasks:

- Inspect and understand the existing workspace.
- Configure or verify Expo.
- Configure TypeScript.
- Verify existing dependencies.
- Configure linting and formatting.
- Establish required project conventions.

Completion criteria:

- Application starts successfully.
- TypeScript configuration works.
- Existing workspace is understood.
- Project conventions are documented.

## Phase 2 — Design System

Tasks:

- Configure Poppins.
- Implement colour tokens.
- Implement typography tokens.
- Implement spacing and radius tokens.
- Create reusable buttons.
- Create reusable inputs.
- Create reusable surfaces.
- Establish consistent component styling.

Completion criteria:

- Design tokens are centralised.
- Reusable components work.
- Visual styling is consistent.

## Phase 3 — Navigation

Tasks:

- Configure or extend Expo Router.
- Implement bottom tabs.
- Create the home screen and its navigation.
- Create the main journal screen.
- Create search navigation.
- Create settings navigation.

Completion criteria:

- All primary screens are accessible.
- Navigation works on Android and iOS.
- No unnecessary authentication flow exists.

## Phase 4 — Local Database Foundation

Tasks:

- Initialise SQLite.
- Create local migrations.
- Define local data models.
- Implement repositories.
- Implement database transactions.
- Establish database error handling.

Completion criteria:

- Data persists across application restarts.
- Local transactions work.
- Database operations are testable independently.

## Phase 5 — Journal Functionality

Tasks:

- Create journal editor.
- Implement local entry creation.
- Implement editing.
- Implement deletion.
- Implement chronological browsing.
- Implement save feedback.

Completion criteria:

- Journal functionality works without internet.
- Entries survive application restarts.
- Local changes are reliably persisted.

## Phase 6 — Home

Tasks:

- Implement the date and greeting header.
- Add the rotating offline quote and persist its position.
- Show today's prompt and link it to the editor.
- Add the weekly write indicators and streak.
- Add the one-year-ago memory card.
- Add loading, empty and error states with an inline retry.

Completion criteria:

- Home reflects local journal data.
- Quotes rotate without repeats and work offline.
- Date handling is correct across timezone boundaries.
- The screen remains readable with large fonts and reduced motion.

## Phase 7 — Photo Attachments

Tasks:

- Implement gallery selection.
- Persist local image copies.
- Create attachment metadata.
- Implement previews.
- Implement attachment removal.
- Implement local file cleanup.

Completion criteria:

- Photographs remain accessible offline.
- Attachment metadata survives restarts.
- File references remain valid.

## Phase 8 — Search and Filtering

Tasks:

- Implement local title search.
- Implement local content search.
- Implement date filters.
- Implement chronological results.
- Optimise SQLite queries.

Completion criteria:

- Search works entirely offline.
- Results are accurate.
- Large datasets remain responsive.

## Phase 9 — Backup and Restore

Tasks:

- Implement journal export.
- Implement attachment export.
- Create a structured backup format.
- Implement backup validation.
- Implement journal import.
- Implement duplicate prevention.
- Verify restored photographs.

Completion criteria:

- Users can export their journal.
- Users can restore a valid backup.
- Existing data is not silently overwritten.
- Attachments remain accessible after restoration.

## Phase 10 — Testing and Performance

Tasks:

- Test SQLite persistence.
- Test database migrations.
- Test offline workflows.
- Test file management.
- Test backup and restore.
- Optimise database queries.
- Optimise image loading.
- Review application performance.

Completion criteria:

- Critical workflows have tests.
- Data integrity is verified.
- No known critical data-loss issues remain.

## Phase 11 — Final UI Polish and Release Preparation

Tasks:

- Refine animations.
- Review spacing and typography.
- Review empty states.
- Review error states.
- Test Android.
- Test iOS.
- Verify application configuration.
- Prepare release builds.

Completion criteria:

- Interface is visually consistent.
- Core workflows work on both platforms.
- No known critical release blockers remain.

---

# 23. Future Expansion

Keep the architecture sufficiently flexible for future features.

Potential additions:

- Dark mode.
- Mood tracking.
- Journal statistics.
- Additional journal customisation.
- Local application lock.
- Journal export improvements.
- Additional attachment types.
- Local reminders.
- Widgets.
- Journal themes.

These are not part of the initial implementation.

Do not implement future functionality without explicit instructions.

Do not create unnecessary infrastructure for hypothetical features.

Monetisation decisions will be made separately.

Any future cloud integration requires explicit developer approval.

---

# 24. Final Development Rules

Every AI coding agent must remember the following:

1. DayTrace is a journaling application, not a productivity dashboard.
2. Writing is the central experience.
3. SQLite is the single source of truth.
4. All core functionality must work offline.
5. User data must remain locally stored.
6. User data must never be silently discarded.
7. Photographs must be stored in permanent application storage.
8. Database and file operations must maintain data integrity.
9. Privacy is a major priority.
10. Design consistency matters.
11. Avoid unnecessary abstractions.
12. Avoid unnecessary dependencies.
13. Work incrementally.
14. Test actual functionality.
15. Never claim success without verification.
16. Adapt to the existing workspace instead of forcing a predefined structure.
17. Never introduce Supabase, Firebase or other cloud services without explicit approval.
18. Never introduce authentication without explicit approval.

**The ultimate goal is to build DayTrace into a beautiful, reliable, private and fully offline journaling application that users can trust with their personal memories.**

Build thoughtfully. Keep it simple. Protect the memories.

---

# 25. Official Technical References

Consult official documentation when implementing or updating integrations.

- Expo: https://docs.expo.dev/
- Expo SQLite: https://docs.expo.dev/versions/latest/sdk/sqlite/
- Expo Router: https://docs.expo.dev/router/introduction/
- Expo FileSystem: https://docs.expo.dev/versions/latest/sdk/filesystem/
- Expo Image Picker: https://docs.expo.dev/versions/latest/sdk/imagepicker/
- Expo Image: https://docs.expo.dev/versions/latest/sdk/image/
- React Native: https://reactnative.dev/docs/getting-started

Always verify current library APIs and Expo SDK compatibility before introducing dependencies or implementing integrations.