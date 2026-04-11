"use client";

import React from "react";
import {
  Card as MuiCard,
  CardHeader as MuiCardHeader,
  CardContent,
  CardActions,
  Chip as MuiChip,
  Box,
  Typography,
} from "@mui/material";
import type { CardProps as MuiCardProps, ChipProps as MuiChipProps } from "@mui/material";

export interface MaterialCardProps extends MuiCardProps {
  children: React.ReactNode;
  elevation?: 0 | 1 | 2 | 3 | 4 | 5;
}

export function MaterialCard({
  children,
  elevation = 1,
  ...props
}: MaterialCardProps) {
  return (
    <MuiCard elevation={elevation} {...props}>
      {children}
    </MuiCard>
  );
}

export interface MaterialCardWithHeaderProps {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
  cardProps?: MuiCardProps;
}

export function MaterialCardWithHeader({
  title,
  subtitle,
  action,
  children,
  cardProps,
}: MaterialCardWithHeaderProps) {
  return (
    <MuiCard {...cardProps}>
      <MuiCardHeader
        title={title}
        subheader={subtitle}
        action={action}
      />
      <CardContent>{children}</CardContent>
    </MuiCard>
  );
}

export interface MaterialStatCardProps {
  label: React.ReactNode;
  value: React.ReactNode;
  change?: React.ReactNode;
  icon?: React.ReactNode;
  cardProps?: MuiCardProps;
}

export function MaterialStatCard({
  label,
  value,
  change,
  icon,
  cardProps,
}: MaterialStatCardProps) {
  return (
    <MuiCard {...cardProps}>
      <CardContent>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <Box>
            <Typography color="textSecondary" gutterBottom>
              {label}
            </Typography>
            <Typography variant="h5">{value}</Typography>
            {change && (
              <Typography variant="body2" color="textSecondary">
                {change}
              </Typography>
            )}
          </Box>
          {icon && <Box sx={{ color: "primary.main", fontSize: 32 }}>{icon}</Box>}
        </Box>
      </CardContent>
    </MuiCard>
  );
}

export interface MaterialImageCardProps {
  image: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  children?: React.ReactNode;
  cardProps?: MuiCardProps;
}

export function MaterialImageCard({
  image,
  title,
  subtitle,
  children,
  cardProps,
}: MaterialImageCardProps) {
  return (
    <MuiCard {...cardProps}>
      <Box
        sx={{
          width: "100%",
          paddingTop: "56.25%",
          position: "relative",
          backgroundImage: `url(${image})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />
      <CardContent>
        <Typography variant="h6">{title}</Typography>
        {subtitle && (
          <Typography variant="body2" color="textSecondary">
            {subtitle}
          </Typography>
        )}
        {children}
      </CardContent>
    </MuiCard>
  );
}

export interface MaterialActionCardProps {
  title: React.ReactNode;
  children: React.ReactNode;
  actions?: Array<{ label: React.ReactNode; onClick: () => void }>;
  cardProps?: MuiCardProps;
}

export function MaterialActionCard({
  title,
  children,
  actions,
  cardProps,
}: MaterialActionCardProps) {
  return (
    <MuiCard {...cardProps}>
      <MuiCardHeader title={title} />
      <CardContent>{children}</CardContent>
      {actions && actions.length > 0 && (
        <CardActions>
          {actions.map((action, index) => (
            <button key={index} onClick={action.onClick}>
              {action.label}
            </button>
          ))}
        </CardActions>
      )}
    </MuiCard>
  );
}

export interface MaterialChipProps extends Omit<MuiChipProps, "icon"> {
  label: React.ReactNode;
  color?: "default" | "primary" | "secondary" | "error" | "warning" | "info" | "success";
}

export function MaterialChip({
  label,
  color = "default",
  ...props
}: MaterialChipProps) {
  return <MuiChip label={label} color={color as any} {...props} />;
}

export interface MaterialBadgeProps {
  content: string | number;
  children: React.ReactNode;
  color?: "primary" | "secondary" | "error" | "warning" | "info" | "success";
  variant?: "standard" | "dot";
  max?: number;
}

export function MaterialBadge({
  content,
  children,
  color = "primary",
  variant = "standard",
  max = 99,
}: MaterialBadgeProps) {
  const colorMap: Record<string, string> = {
    primary: "var(--md-primary)",
    secondary: "var(--md-secondary)",
    error: "var(--md-error)",
    warning: "var(--md-warning)",
    info: "var(--md-info)",
    success: "var(--md-success)",
  };

  return (
    <Box sx={{ position: "relative", display: "inline-block" }}>
      {children}
      <Box
        sx={{
          position: "absolute",
          top: -8,
          right: -8,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minWidth: variant === "dot" ? 12 : 20,
          height: variant === "dot" ? 12 : 20,
          borderRadius: variant === "dot" ? "50%" : "10px",
          backgroundColor: colorMap[color],
          color: "white",
          fontSize: "0.75rem",
          fontWeight: 500,
          padding: variant === "dot" ? 0 : "0 4px",
        }}
      >
        {variant !== "dot" && (
          typeof content === "number" && content > max ? `${max}+` : content
        )}
      </Box>
    </Box>
  );
}
