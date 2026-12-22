'use client';
import { createContext } from 'react';
export const PendingNavigation = createContext<(navigate: () => void) => void>((navigate) => navigate());
