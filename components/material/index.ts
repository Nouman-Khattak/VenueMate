// Material Design Components - Main Export File

// Theme
export { MaterialThemeProvider } from "@/lib/material-design/theme-provider";

// Buttons
export {
  MaterialButton,
  MaterialIconButton,
  MaterialFab,
  MaterialButtonGroup,
  type MaterialButtonProps,
  type MaterialIconButtonProps,
  type MaterialFabProps,
  type ButtonVariant,
  type ButtonColor,
  type ButtonSize,
} from "./material-button";

// Cards
export {
  MaterialCard,
  MaterialCardWithHeader,
  MaterialStatCard,
  MaterialImageCard,
  MaterialActionCard,
  MaterialChip,
  MaterialBadge,
  type MaterialCardProps,
  type MaterialCardWithHeaderProps,
  type MaterialStatCardProps,
  type MaterialImageCardProps,
  type MaterialActionCardProps,
  type MaterialChipProps,
  type MaterialBadgeProps,
} from "./material-card";

// Page Layout Components
export {
  MaterialPageHeader,
  MaterialPageContainer,
  MaterialPageSection,
  MaterialStatsGrid,
  type MaterialPageHeaderProps,
  type MaterialPageContainerProps,
  type MaterialPageSectionProps,
  type MaterialStatsGridProps,
} from "./material-page";

// Dialogs & Snackbars
export {
  MaterialDialog,
  MaterialConfirmDialog,
  MaterialSnackbar,
  SnackbarProvider,
  SnackbarContainer,
  useSnackbar,
  type MaterialDialogProps,
  type MaterialConfirmDialogProps,
  type MaterialSnackbarProps,
  type SnackbarMessage,
} from "./material-dialog";
