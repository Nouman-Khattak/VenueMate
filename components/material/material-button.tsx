"use client";

import React from "react";
import {
  Button as MuiButton,
  IconButton as MuiIconButton,
  Fab as MuiFab,
  ButtonGroup as MuiButtonGroup,
  ButtonGroupProps as MuiButtonGroupProps,
} from "@mui/material";
import type { ButtonProps as MuiButtonProps } from "@mui/material";

export type ButtonVariant = "contained" | "outlined" | "text";
export type ButtonColor = "primary" | "secondary" | "error" | "warning" | "info" | "success";
export type ButtonSize = "small" | "medium" | "large";

export interface MaterialButtonProps extends Omit<MuiButtonProps, "variant" | "color" | "size"> {
  variant?: ButtonVariant;
  color?: ButtonColor;
  size?: ButtonSize;
  fullWidth?: boolean;
  loading?: boolean;
  children: React.ReactNode;
}

export function MaterialButton({
  variant = "contained",
  color = "primary",
  size = "medium",
  loading = false,
  disabled,
  children,
  ...props
}: MaterialButtonProps) {
  return (
    <MuiButton
      variant={variant as any}
      color={color as any}
      size={size}
      disabled={disabled || loading}
      {...props}
    >
      {children}
    </MuiButton>
  );
}

export interface MaterialIconButtonProps extends Omit<MuiButtonProps, "variant"> {
  color?: ButtonColor;
  size?: "small" | "medium" | "large";
  children: React.ReactNode;
}

export function MaterialIconButton({
  color = "primary",
  size = "medium",
  children,
  ...props
}: MaterialIconButtonProps) {
  return (
    <MuiIconButton color={color as any} size={size} {...props}>
      {children}
    </MuiIconButton>
  );
}

export interface MaterialFabProps extends Omit<MuiButtonProps, "variant"> {
  color?: ButtonColor;
  size?: "small" | "medium" | "large";
  children: React.ReactNode;
}

export function MaterialFab({
  color = "primary",
  size = "medium",
  children,
  ...props
}: MaterialFabProps) {
  return (
    <MuiFab color={color as any} size={size} {...props}>
      {children}
    </MuiFab>
  );
}

export interface MaterialButtonGroupProps extends Omit<MuiButtonGroupProps, "color"> {
  color?: ButtonColor;
  variant?: ButtonVariant;
  children: React.ReactNode;
}

export function MaterialButtonGroup({
  color = "primary",
  variant = "outlined",
  children,
  ...props
}: MaterialButtonGroupProps) {
  return (
    <MuiButtonGroup color={color as any} variant={variant as any} {...props}>
      {children}
    </MuiButtonGroup>
  );
}
