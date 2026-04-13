"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";
import {
  Dialog as MuiDialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar as MuiSnackbar,
  Alert,
  Box,
} from "@mui/material";
import { MaterialButton } from "./material-button";

export interface MaterialDialogProps {
  open: boolean;
  title: React.ReactNode;
  children: React.ReactNode;
  onClose: () => void;
  actions?: React.ReactNode;
}

export function MaterialDialog({
  open,
  title,
  children,
  onClose,
  actions,
}: MaterialDialogProps) {
  return (
    <MuiDialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>{children}</DialogContent>
      {actions && <DialogActions>{actions}</DialogActions>}
    </MuiDialog>
  );
}

export interface MaterialConfirmDialogProps {
  open: boolean;
  title: React.ReactNode;
  message: React.ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: React.ReactNode;
  cancelText?: React.ReactNode;
  loading?: boolean;
}

export function MaterialConfirmDialog({
  open,
  title,
  message,
  onConfirm,
  onCancel,
  confirmText = "Confirm",
  cancelText = "Cancel",
  loading = false,
}: MaterialConfirmDialogProps) {
  return (
    <MuiDialog open={open} onClose={onCancel} maxWidth="sm" fullWidth>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>{message}</DialogContent>
      <DialogActions>
        <MaterialButton variant="outlined" onClick={onCancel} disabled={loading}>
          {cancelText}
        </MaterialButton>
        <MaterialButton
          variant="contained"
          onClick={onConfirm}
          disabled={loading}
          loading={loading}
        >
          {confirmText}
        </MaterialButton>
      </DialogActions>
    </MuiDialog>
  );
}

export type SnackbarMessage = {
  id: string;
  message: ReactNode;
  severity?: "success" | "error" | "warning" | "info";
  duration?: number;
};

interface SnackbarContextType {
  messages: SnackbarMessage[];
  addMessage: (message: Omit<SnackbarMessage, "id">) => string;
  removeMessage: (id: string) => void;
}

const SnackbarContext = createContext<SnackbarContextType | undefined>(undefined);

export function SnackbarContainer() {
  const context = useContext(SnackbarContext);
  if (!context) return null;

  return (
    <>
      {context.messages.map((message) => (
        <MuiSnackbar
          key={message.id}
          open={true}
          autoHideDuration={message.duration || 6000}
          onClose={() => context.removeMessage(message.id)}
          anchorOrigin={{ vertical: "top", horizontal: "right" }}
        >
          <Alert severity={message.severity || "info"} onClose={() => context.removeMessage(message.id)}>
            {message.message}
          </Alert>
        </MuiSnackbar>
      ))}
    </>
  );
}

export function useSnackbar() {
  const context = useContext(SnackbarContext);
  if (!context) {
    throw new Error("useSnackbar must be used within SnackbarProvider");
  }
  return context;
}

interface SnackbarProviderProps {
  children: ReactNode;
}

export function SnackbarProvider({ children }: SnackbarProviderProps) {
  const [messages, setMessages] = useState<SnackbarMessage[]>([]);

  const addMessage = (message: Omit<SnackbarMessage, "id">) => {
    const id = Math.random().toString(36).substr(2, 9);
    setMessages((prev) => [...prev, { ...message, id }]);
    return id;
  };

  const removeMessage = (id: string) => {
    setMessages((prev) => prev.filter((msg) => msg.id !== id));
  };

  return (
    <SnackbarContext.Provider value={{ messages, addMessage, removeMessage }}>
      <SnackbarContainer />
      {children}
    </SnackbarContext.Provider>
  );
}

export interface MaterialSnackbarProps {
  open: boolean;
  message: React.ReactNode;
  severity?: "success" | "error" | "warning" | "info";
  onClose: () => void;
  autoHideDuration?: number;
}

export function MaterialSnackbar({
  open,
  message,
  severity = "info",
  onClose,
  autoHideDuration = 6000,
}: MaterialSnackbarProps) {
  return (
    <MuiSnackbar
      open={open}
      autoHideDuration={autoHideDuration}
      onClose={onClose}
      anchorOrigin={{ vertical: "top", horizontal: "right" }}
    >
      <Alert severity={severity} onClose={onClose}>
        {message}
      </Alert>
    </MuiSnackbar>
  );
}
