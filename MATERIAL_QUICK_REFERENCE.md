# Material Design Components - Quick Reference

## Installation & Setup

All Material Design components are already installed. Just import and use:

```typescript
import {
  MaterialButton,
  MaterialCard,
  MaterialPageHeader,
  // ... other components
} from "@/components/material";
```

## Common Components

### Buttons

```typescript
// Basic button
<MaterialButton onClick={() => {}}>Click Me</MaterialButton>

// Outlined button
<MaterialButton variant="outlined">Cancel</MaterialButton>

// Different colors
<MaterialButton color="error">Delete</MaterialButton>
<MaterialButton color="success">Save</MaterialButton>

// Icon button
<MaterialIconButton>
  <DeleteIcon />
</MaterialIconButton>

// FAB (Floating Action Button)
<MaterialFab>
  <AddIcon />
</MaterialFab>
```

### Cards

```typescript
// Basic card
<MaterialCard>
  <CardContent>Card Content</CardContent>
</MaterialCard>

// Card with header
<MaterialCardWithHeader 
  title="Title"
  subtitle="Subtitle"
>
  Card content here
</MaterialCardWithHeader>

// Stat card
<MaterialStatCard
  label="Total Revenue"
  value="$12,345"
  change="+5% from last month"
  icon={<MoneyIcon />}
/>

// Image card
<MaterialImageCard
  image="/image.jpg"
  title="Card Title"
  subtitle="Card subtitle"
/>
```

### Page Layout

```typescript
// Page header
<MaterialPageHeader
  title="Page Title"
  subtitle="Page description"
  action={<MaterialButton>Action</MaterialButton>}
/>

// Page container
<MaterialPageContainer maxWidth="lg">
  {children}
</MaterialPageContainer>

// Page section
<MaterialPageSection title="Section Title">
  {content}
</MaterialPageSection>

// Stats grid
<MaterialStatsGrid
  stats={[
    { label: "Total", value: "100", icon: <TotalIcon /> },
    { label: "Pending", value: "25", icon: <PendingIcon /> },
  ]}
  columns={4}
/>
```

### Dialogs & Modals

```typescript
// Simple dialog
<MaterialDialog
  open={open}
  title="Dialog Title"
  onClose={handleClose}
>
  Dialog content
</MaterialDialog>

// Confirm dialog
<MaterialConfirmDialog
  open={open}
  title="Confirm Action"
  message="Are you sure?"
  onConfirm={handleConfirm}
  onCancel={handleCancel}
/>

// Snackbar notification
<MaterialSnackbar
  open={open}
  message="Success!"
  severity="success"
  onClose={handleClose}
/>
```

### Other Components

```typescript
// Chip
<MaterialChip label="Tag" color="primary" />

// Badge
<MaterialBadge content={5} color="error">
  <BellIcon />
</MaterialBadge>

// Button group
<MaterialButtonGroup>
  <MaterialButton>Option 1</MaterialButton>
  <MaterialButton>Option 2</MaterialButton>
  <MaterialButton>Option 3</MaterialButton>
</MaterialButtonGroup>
```

## Theme

The Material Design 3 theme is automatically applied via `MaterialThemeProvider` in your app layout.

### Accessing Theme in Components

```typescript
import { useTheme } from "@mui/material";

export function MyComponent() {
  const theme = useTheme();
  
  return (
    <Box sx={{ color: theme.palette.primary.main }}>
      Themed content
    </Box>
  );
}
```

### Color Palette

Available colors: `primary`, `secondary`, `error`, `warning`, `info`, `success`

```typescript
<Box sx={{ 
  backgroundColor: "primary.main",
  color: "primary.contrastText",
  padding: theme.spacing(2),
}}>
  Themed box
</Box>
```

## Spacing System

Material uses 8px base spacing unit:

```typescript
// Common spacing values:
spacing(1) = 8px
spacing(2) = 16px
spacing(3) = 24px
spacing(4) = 32px

// Usage:
<Box sx={{ p: 2, m: 1, gap: 2 }}>
  {children}
</Box>
```

## Responsive Design

```typescript
<Box sx={{
  display: { xs: "block", md: "flex" },     // Block on mobile, flex on desktop
  p: { xs: 1, md: 2 },                      // Less padding on mobile
  gap: { xs: 1, md: 2 },
}}>
  {children}
</Box>

// Grid responsive
<Grid container spacing={2}>
  <Grid item xs={12} sm={6} md={4}> {/* 100% on mobile, 50% on tablet, 33% on desktop */}
    {content}
  </Grid>
</Grid>
```

## Type Definitions

All components have full TypeScript support:

```typescript
import type { MaterialButtonProps, MaterialCardProps } from "@/components/material";

interface MyComponentProps extends MaterialButtonProps {
  custom?: string;
}
```

## Common Patterns

### Form Page

```typescript
export default function FormPage() {
  const [loading, setLoading] = useState(false);

  return (
    <MaterialPageContainer>
      <MaterialPageHeader title="Create Item" />
      <MaterialCard>
        <CardContent>
          {/* Form fields */}
        </CardContent>
        <CardActions>
          <MaterialButton variant="outlined">Cancel</MaterialButton>
          <MaterialButton 
            loading={loading}
            onClick={handleSubmit}
          >
            Save
          </MaterialButton>
        </CardActions>
      </MaterialCard>
    </MaterialPageContainer>
  );
}
```

### List Page

```typescript
export default function ListPage() {
  const [items, setItems] = useState([]);

  return (
    <MaterialPageContainer>
      <MaterialPageHeader
        title="Items"
        action={<MaterialButton>+ New</MaterialButton>}
      />
      <MaterialStatsGrid stats={[
        { label: "Total", value: items.length },
      ]} />
      <MaterialCard>
        {items.map(item => (
          <ListItem key={item.id}>{item.name}</ListItem>
        ))}
      </MaterialCard>
    </MaterialPageContainer>
  );
}
```

### Dashboard Page

```typescript
export default function Dashboard() {
  return (
    <MaterialPageContainer>
      <MaterialPageHeader title="Dashboard" />
      <MaterialStatsGrid 
        stats={dashboardStats} 
        columns={4}
      />
      <Grid container spacing={2} sx={{ mt: 2 }}>
        <Grid item xs={12} md={6}>
          <MaterialCard>Charts</MaterialCard>
        </Grid>
        <Grid item xs={12} md={6}>
          <MaterialCard>More Charts</MaterialCard>
        </Grid>
      </Grid>
    </MaterialPageContainer>
  );
}
```

## Documentation Links

- [Material Design 3 Spec](https://m3.material.io/)
- [Material UI Docs](https://mui.com/)
- [Theming Guide](https://mui.com/material-ui/customization/theming/)

## Support

For issues or questions:
1. Check existing component code
2. Review Material UI documentation
3. Test with `npm run dev`
4. Run type checking with `npm run typecheck`
