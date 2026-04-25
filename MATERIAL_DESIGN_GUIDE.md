# Material Design 3 Refactoring Guide - Plan Karo Admin Panel

## Overview

This guide provides instructions for migrating the Plan Karo Admin Panel UI from the existing glass-morphism design to **Google's Material Design 3** standards while preserving all existing functionality, APIs, and business logic.

### What Has Been Completed

✅ **Material Design System Foundation**
- Color tokens for light and dark themes (Primary, Secondary, Tertiary, Error)
- Complete typography scale (Display, Headline, Title, Body, Label)
- Spacing system (8px base unit)
- Shape/border radius tokens
- Elevation/shadow system
- Motion/animation standards
- CSS variables for easy theming

✅ **Material UI Dependencies**
- `@mui/material` - Material Design React components
- `@mui/icons-material` - Material Design icons
- `@mui/x-data-grid` - Advanced data table component
- `@mui/x-date-pickers` - Date/time picker components
- `@emotion/react` & `@emotion/styled` - CSS-in-JS styling

✅ **Reusable Material Components**
- `MaterialForm` - Form wrapper with consistent spacing
- `MaterialFormField` - Text input with react-hook-form integration
- `MaterialFormSelect` - Select dropdown with react-hook-form
- `MaterialFormCheckbox` - Checkbox with react-hook-form
- `MaterialFormSwitch` - Toggle switch with react-hook-form
- `MaterialFormSubmit` - Submit button with loading state
- `MaterialButton` - Versatile button with variants
- `MaterialIconButton` - Icon button with tooltip
- `MaterialFab` - Floating Action Button
- `MaterialTable` - Data table with search, sort, paginate
- `MaterialSimpleTable` - Simple table without advanced features
- `MaterialCard` - Basic card component
- `MaterialCardWithHeader` - Card with header section
- `MaterialStatCard` - Statistics card with icon and trend
- `MaterialImageCard` - Card with image and content
- `MaterialActionCard` - Card with action menu
- `MaterialChip` - Chip/tag component
- `MaterialBadge` - Badge for notifications/counts
- `MaterialDialog` - Dialog/modal component
- `MaterialConfirmDialog` - Confirmation dialog
- `MaterialSnackbar` - Toast notification
- `useSnackbar()` - Hook for managing snackbars

✅ **Material App Shell Layout**
- Material AppBar with top navigation
- Persistent drawer for desktop, dismissible for mobile
- Proper Material spacing and elevation
- Responsive design for all screen sizes
- Navigation item highlighting and animations

✅ **Theme System**
- Material theme provider with context
- Light/Dark mode toggle support
- LocalStorage persistence
- Complete Material Design 3 color palette

---

## How to Use Material Components

### 1. **Using MaterialForm Components**

#### Before (Old Approach):
```tsx
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

export function VenueForm() {
  const form = useForm({
    resolver: zodResolver(schema),
  });

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <input {...form.register("name")} />
      <input {...form.register("location")} />
      <button type="submit">Submit</button>
    </form>
  );
}
```

#### After (Material Design):
```tsx
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  MaterialForm,
  MaterialFormField,
  MaterialFormSelect,
  MaterialFormSubmit,
  MaterialFormGroup,
} from "@/components/material";
import { Box, CircularProgress } from "@mui/material";

export function VenueForm() {
  const form = useForm({
    resolver: zodResolver(schema),
  });

  return (
    <MaterialForm onSubmit={form.handleSubmit(onSubmit)}>
      <MaterialFormGroup title="Venue Details" description="Enter basic venue information">
        <MaterialFormField
          name="name"
          label="Venue Name"
          placeholder="Enter venue name"
          required
        />
        <MaterialFormField
          name="location"
          label="Location"
          placeholder="Enter location"
          required
        />
        <MaterialFormSelect
          name="city"
          label="City"
          options={[
            { label: "Karachi", value: "karachi" },
            { label: "Lahore", value: "lahore" },
          ]}
        />
      </MaterialFormGroup>
      
      <MaterialFormSubmit loading={form.formState.isSubmitting}>
        Create Venue
      </MaterialFormSubmit>
    </MaterialForm>
  );
}
```

### 2. **Using MaterialTable Component**

#### Before (Old Approach):
```tsx
<table className="w-full">
  <thead>
    <tr>
      <th>Name</th>
      <th>City</th>
      <th>Actions</th>
    </tr>
  </thead>
  <tbody>
    {venues.map(venue => (
      <tr key={venue.id}>
        <td>{venue.name}</td>
        <td>{venue.city}</td>
        <td><button>Edit</button></td>
      </tr>
    ))}
  </tbody>
</table>
```

#### After (Material Design):
```tsx
import { MaterialTable } from "@/components/material";
import { MaterialIconButton } from "@/components/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

export function VenueList() {
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(false);

  const columns = [
    { id: "name", label: "Venue Name", sortable: true },
    { id: "city", label: "City", sortable: true },
    {
      id: "capacity",
      label: "Capacity",
      align: "right",
      render: (value) => `${value} guests`,
    },
  ];

  return (
    <MaterialTable
      columns={columns}
      data={venues}
      searchable
      paginated
      pageSize={10}
      searchFields={["name", "city"]}
      loading={loading}
      rowActions={(row) => (
        <>
          <MaterialIconButton
            icon={<EditIcon />}
            onClick={() => handleEdit(row)}
            tooltip="Edit"
          />
          <MaterialIconButton
            icon={<DeleteIcon />}
            onClick={() => handleDelete(row.id)}
            tooltip="Delete"
            color="error"
          />
        </>
      )}
    />
  );
}
```

### 3. **Using MaterialCard Components**

#### Stat Card:
```tsx
import { MaterialStatCard } from "@/components/material";
import VerifiedIcon from "@mui/icons-material/Verified";

<MaterialStatCard
  title="Total Venues"
  value={42}
  icon={<VerifiedIcon />}
  trend="+12%"
  trendUp={true}
  color="primary"
/>
```

#### Image Card:
```tsx
import { MaterialImageCard } from "@/components/material";

<MaterialImageCard
  image="/venue-image.jpg"
  title="Grand Ballroom"
  subtitle="Downtown Location"
  hoverable
>
  <Typography>Capacity: 500 guests</Typography>
</MaterialImageCard>
```

### 4. **Using MaterialDialog Component**

#### Before (Old Approach):
```tsx
{isOpen && (
  <div className="modal-overlay" onClick={() => setIsOpen(false)}>
    <div className="modal">
      <h2>Confirm Delete</h2>
      <p>Are you sure?</p>
      <button onClick={handleConfirm}>Confirm</button>
      <button onClick={() => setIsOpen(false)}>Cancel</button>
    </div>
  </div>
)}
```

#### After (Material Design):
```tsx
import { MaterialConfirmDialog } from "@/components/material";

<MaterialConfirmDialog
  open={isOpen}
  onClose={() => setIsOpen(false)}
  onConfirm={handleDelete}
  title="Delete Venue"
  message="Are you sure you want to delete this venue? This action cannot be undone."
  confirmText="Delete"
  cancelText="Cancel"
  variant="error"
  loading={isDeleting}
/>
```

### 5. **Using Material Buttons**

```tsx
import {
  MaterialButton,
  MaterialIconButton,
  MaterialFab,
  MaterialButtonGroup,
} from "@/components/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";

// Standard Button
<MaterialButton
  variant="contained"
  color="primary"
  onClick={handleCreate}
  size="large"
>
  Create Venue
</MaterialButton>

// Icon Button
<MaterialIconButton
  icon={<EditIcon />}
  tooltip="Edit"
  onClick={handleEdit}
/>

// Floating Action Button
<MaterialFab
  icon={<AddIcon />}
  onClick={handleCreate}
  color="primary"
  position={{ bottom: 32, right: 32 }}
  label="Add"
/>

// Button Group
<MaterialButtonGroup>
  <MaterialButton variant="outlined">Cancel</MaterialButton>
  <MaterialButton variant="contained" color="primary">
    Submit
  </MaterialButton>
</MaterialButtonGroup>
```

### 6. **Using Snackbar/Toast Notifications**

```tsx
import { useSnackbar, SnackbarContainer } from "@/components/material";

export function MyComponent() {
  const { snackbars, addSnackbar, removeSnackbar } = useSnackbar();

  const handleAction = async () => {
    try {
      await api.call();
      addSnackbar("Action completed successfully!", "success", "Success", 6000);
    } catch (error) {
      addSnackbar("An error occurred", "error", "Error", 6000);
    }
  };

  return (
    <>
      <button onClick={handleAction}>Do Something</button>
      <SnackbarContainer snackbars={snackbars} onClose={removeSnackbar} />
    </>
  );
}
```

---

## Migration Checklist

### Phase 1: Layouts ✅
- [x] Create Material App Shell with AppBar and Drawer
- [x] Add theme provider with dark mode support
- [x] Update root layout to include Material theme

### Phase 2: Components ✅
- [x] Create form components
- [x] Create table components
- [x] Create card components
- [x] Create button components
- [x] Create dialog components
- [x] Create snackbar components

### Phase 3: Page Migrations (TODO)
- [ ] Dashboard page → Material Cards + Charts
- [ ] Venues page → Material Table + Material Form
- [ ] Halls page → Material Table + Material Form
- [ ] Bookings page → Material Table + Material Dialog
- [ ] Calendar page → Material Calendar integration
- [ ] Invoices page → Material Table + Material Dialog
- [ ] Menu page → Material Form with tabs
- [ ] Reports page → Material Charts
- [ ] Settings page → Material Form
- [ ] Admin/Users page → Material Table

### Phase 4: Testing & Polish
- [ ] Test all functionality on desktop
- [ ] Test responsive behavior on tablet
- [ ] Test responsive behavior on mobile
- [ ] Test dark mode switching
- [ ] Test form validations
- [ ] Test table search and pagination
- [ ] Performance testing and optimization
- [ ] Accessibility testing (ARIA labels, keyboard nav)
- [ ] Browser compatibility testing

---

## Material Design 3 Principles

### Color System
- **Primary (Blue)**: Main actions, headlines, important elements
- **Secondary (Teal)**: Secondary actions, supporting elements
- **Tertiary (Orange)**: Accent highlights, CTAs
- **Error (Red)**: Destructive actions, errors
- **Neutral**: Backgrounds, surfaces, text

### Typography
- **Display**: Large headlines (unused for admin)
- **Headline**: Page titles and major sections
- **Title**: Section headers and card titles
- **Body**: Regular content text
- **Label**: Button labels and form labels

### Spacing (8px base unit)
- 4px (1 unit)
- 8px (2 units) - Most common
- 12px (3 units)
- 16px (4 units) - Section spacing
- 24px (6 units) - Major spacing
- 32px (8 units) - Page margins

### Elevation (Shadows)
- **Level 0**: No shadow (flat)
- **Level 1**: Subtle (cards at rest)
- **Level 2**: Raised (hover states)
- **Level 3**: Dialog/Modal (floating elements)
- **Level 4**: Modal/FAB (highest priority)

### Animation
- **Standard Easing**: `cubic-bezier(0.4, 0, 0.2, 1)` - General purpose
- **Emphasized Easing**: `cubic-bezier(0.2, 0, 0, 1)` - Important transitions
- **Duration**: 200-300ms for micro-interactions, 300-500ms for major transitions

---

## File Structure

```
components/material/
├── index.ts                           # Main export file
├── theme-provider.tsx                 # Material theme configuration
├── material-form.tsx                  # Form components
├── material-button.tsx                # Button components
├── material-table.tsx                 # Table components
├── material-card.tsx                  # Card components
└── material-dialog.tsx                # Dialog & Snackbar components

lib/material-design/
├── tokens.ts                          # Design tokens
├── theme-provider.tsx                 # Theme creation
└── theme-context.tsx                  # Theme context provider

styles/
└── material-design-vars.css            # CSS variables

components/layout/
├── material-app-shell.tsx             # New Material AppShell
└── (existing layout files)
```

---

## Key Differences from Previous Design

| Aspect | Before | After |
|--------|--------|-------|
| **Layout** | Glass morphism sidebar | Material AppBar + Drawer |
| **Colors** | Stone + Gold custom | Material Design palette |
| **Typography** | Custom Jost font | Material scale (Jost body) |
| **Components** | HTML/Tailwind | Material UI React |
| **Spacing** | Varied | 8px system |
| **Shadows** | Glass effect | Material elevation levels |
| **Animations** | Framer Motion | Framer Motion + Material timing |
| **Responsiveness** | Manual breakpoints | Material breakpoints (xs, sm, md, lg, xl) |
| **Dark Mode** | Custom CSS vars | Material theme mode |

---

## Enabling Material App Shell

To use the new Material App Shell, update the dashboard layout:

```tsx
// app/(dashboard)/layout.tsx
import { MaterialAppShell } from "@/components/layout/material-app-shell";
import { requireAdminUser } from "@/lib/auth/session";

export default async function DashboardLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const user = await requireAdminUser();

  return <MaterialAppShell user={user}>{children}</MaterialAppShell>;
}
```

---

## Styling Utilities

Material Design utilities are available as Tailwind classes:

```tsx
// Typography
<h1 className="md-display-large">Title</h1>
<h2 className="md-headline-large">Heading</h2>
<p className="md-body-large">Body text</p>

// Colors
<div className="md-bg-surface md-text-on-surface">Content</div>
<div className="md-bg-primary md-text-on-primary">Primary</div>

// Elevation
<div className="md-elevation-2">Raised</div>

// Shape
<div className="md-rounded-md">Rounded</div>

// Motion
<div className="md-transition-standard">Animated</div>
```

---

## Next Steps

1. **Choose a page to migrate** (start with Dashboard or Venues)
2. **Update the page component** using Material components
3. **Test all functionality** including forms, tables, dialogs
4. **Test responsive design** on mobile/tablet
5. **Move to next page** and repeat

---

## Support & Reference

- **Material Design 3 Docs**: https://m3.material.io/
- **Material UI React Docs**: https://mui.com/
- **Material Icons**: https://fonts.google.com/icons
- **Color Palette**: Available in `lib/material-design/tokens.ts`

---

## Troubleshooting

### Components Not Rendering
- Ensure `MaterialThemeContextProvider` wraps your app
- Check imports are from `@/components/material`

### Styles Not Applied
- Material theme must be in provider
- Check CSS variables are loaded (`styles/material-design-vars.css`)

### Form Validation Not Working
- Ensure `FormProvider` wraps form components (from `react-hook-form`)
- Check `MaterialFormField` name matches form field name

### Responsive Issues
- Check `useMediaQuery` from MUI is used for responsive logic
- Material breakpoints: xs (0), sm (600), md (960), lg (1280), xl (1920)
