import type { ModalContextValue } from './MasterModal/MasterModal.types';
import type { ToastContextValue } from './MasterToast/MasterToast.types';

/**
 * Guardrail: extend this context carefully.
 * Keep only stable function references here; do not place mutable state values in this context,
 * otherwise any state mutation will fan out unnecessary app-wide re-renders.
 */
export interface UIOperationsContextValue {
    setModalAttributes: ModalContextValue['setModalAttributes'];
    setToastAttributes: ToastContextValue['setToastAttributes'];
}
