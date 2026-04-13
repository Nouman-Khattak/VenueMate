"use client";

import React from "react";
import { Box, Container, Typography, Grid, Divider } from "@mui/material";

export interface MaterialPageHeaderProps {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  action?: React.ReactNode;
}

export function MaterialPageHeader({
  title,
  subtitle,
  action,
}: MaterialPageHeaderProps) {
  return (
    <Box sx={{ mb: 4 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 600 }}>
            {title}
          </Typography>
          {subtitle && (
            <Typography variant="body1" sx={{ color: "text.secondary", mt: 1 }}>
              {subtitle}
            </Typography>
          )}
        </Box>
        {action && <Box>{action}</Box>}
      </Box>
      <Divider sx={{ mt: 2 }} />
    </Box>
  );
}

export interface MaterialPageContainerProps {
  children: React.ReactNode;
  maxWidth?: "xs" | "sm" | "md" | "lg" | "xl";
}

export function MaterialPageContainer({
  children,
  maxWidth = "lg",
}: MaterialPageContainerProps) {
  return (
    <Container maxWidth={maxWidth} sx={{ py: 3 }}>
      {children}
    </Container>
  );
}

export interface MaterialPageSectionProps {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  children: React.ReactNode;
}

export function MaterialPageSection({
  title,
  subtitle,
  children,
}: MaterialPageSectionProps) {
  return (
    <Box sx={{ mb: 4 }}>
      {title && (
        <Box sx={{ mb: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            {title}
          </Typography>
          {subtitle && (
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {subtitle}
            </Typography>
          )}
        </Box>
      )}
      {children}
    </Box>
  );
}

export interface MaterialStatsGridProps {
  stats: Array<{
    label: React.ReactNode;
    value: React.ReactNode;
    icon?: React.ReactNode;
    change?: React.ReactNode;
  }>;
  columns?: 1 | 2 | 3 | 4;
}

export function MaterialStatsGrid({
  stats,
  columns = 4,
}: MaterialStatsGridProps) {
  return (
    <Grid container spacing={2}>
      {stats.map((stat, index) => (
        <Grid item xs={12} sm={6} md={12 / columns} key={index}>
          <Box
            sx={{
              p: 2,
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 1,
              backgroundColor: "background.paper",
            }}
          >
            <Box sx={{ display: "flex", justifyContent: "space-between" }}>
              <Box>
                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                  {stat.label}
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: 600, mt: 1 }}>
                  {stat.value}
                </Typography>
                {stat.change && (
                  <Typography variant="caption" sx={{ color: "text.secondary" }}>
                    {stat.change}
                  </Typography>
                )}
              </Box>
              {stat.icon && (
                <Box sx={{ fontSize: 32, color: "primary.main" }}>
                  {stat.icon}
                </Box>
              )}
            </Box>
          </Box>
        </Grid>
      ))}
    </Grid>
  );
}
