import React, { createContext, useContext, useState } from 'react';
import { SOSAlert, SafeZonePoint, PeerNode } from '../types';

export type ModalType =
  | 'SOS_CONFIRM'
  | 'SOS_RECEIVED'
  | 'SOS_DETAILS'
  | 'DEVICE_CONNECTED'
  | 'DEVICE_DISCONNECTED'
  | 'QR_PAIRING'
  | 'MESSAGE_DELIVERED'
  | 'MESSAGE_RELAYED'
  | 'LOCATION_PERMISSION'
  | 'AI_ASSISTANT'
  | 'SAFE_ZONE_DETAILS'
  | 'DANGER_ZONE_DETAILS'
  | 'SAFETY_STATUS_UPDATE'
  | 'EMERGENCY_REPORT_SUBMIT'
  | 'REPORT_VERIFICATION'
  | 'OFFLINE_MAP_DOWNLOAD'
  | 'NETWORK_DISCONNECTED'
  | 'NETWORK_RECONNECTED'
  | 'PRIVACY_CONFIRMATION'
  | 'LOGOUT_CONFIRM';

export interface ToastMessage {
  id: string;
  title: string;
  description: string;
  type: 'SAFE' | 'DANGER' | 'WARNING' | 'NETWORK' | 'INFO';
  duration?: number;
}

interface ModalContextType {
  activeModal: ModalType | null;
  modalData: any;
  toasts: ToastMessage[];
  openModal: (type: ModalType, data?: any) => void;
  closeModal: () => void;
  showToast: (toast: Omit<ToastMessage, 'id'>) => void;
  removeToast: (id: string) => void;
}

const ModalContext = createContext<ModalContextType | undefined>(undefined);

export const ModalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeModal, setActiveModal] = useState<ModalType | null>(null);
  const [modalData, setModalData] = useState<any>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const openModal = (type: ModalType, data: any = null) => {
    setActiveModal(type);
    setModalData(data);
  };

  const closeModal = () => {
    setActiveModal(null);
    setModalData(null);
  };

  const showToast = (toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const newToast: ToastMessage = { ...toast, id };
    setToasts((prev) => [newToast, ...prev.slice(0, 4)]);

    const duration = toast.duration || 4500;
    setTimeout(() => {
      removeToast(id);
    }, duration);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ModalContext.Provider
      value={{
        activeModal,
        modalData,
        toasts,
        openModal,
        closeModal,
        showToast,
        removeToast
      }}
    >
      {children}
    </ModalContext.Provider>
  );
};

export const useModal = () => {
  const context = useContext(ModalContext);
  if (!context) throw new Error('useModal must be used within a ModalProvider');
  return context;
};
