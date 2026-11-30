import { createContext } from 'react';

import type { ModalStateContextValue } from './MasterModal/MasterModal.types';
import type { ToastStateContextValue } from './MasterToast/MasterToast.types';

import type { UIOperationsContextValue } from './UIProvider.types';

export const UIOperationsContext = createContext<UIOperationsContextValue | null>(null);
export const ToastStateContext = createContext<ToastStateContextValue | null>(null);
export const ModalStateContext = createContext<ModalStateContextValue | null>(null);
