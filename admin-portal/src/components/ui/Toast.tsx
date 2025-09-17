import React from 'react';
import { notification } from 'antd';
import {
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  InfoCircleOutlined,
  CloseCircleOutlined,
  WarningOutlined
} from '@ant-design/icons';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

interface ToastProps {
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
  placement?: 'top' | 'topLeft' | 'topRight' | 'bottom' | 'bottomLeft' | 'bottomRight';
}

const icons = {
  success: <CheckCircleOutlined style={{ color: 'var(--color-success)' }} />,
  error: <CloseCircleOutlined style={{ color: 'var(--color-error)' }} />,
  info: <InfoCircleOutlined style={{ color: 'var(--color-primary)' }} />,
  warning: <WarningOutlined style={{ color: 'var(--color-warning)' }} />,
};

const colors = {
  success: {
    background: 'var(--color-success-50)',
    border: 'var(--color-success-100)',
  },
  error: {
    background: 'var(--color-error-50)',
    border: 'var(--color-error-100)',
  },
  info: {
    background: 'var(--color-primary-50)',
    border: 'var(--color-primary-100)',
  },
  warning: {
    background: 'var(--color-warning-50)',
    border: 'var(--color-warning-100)',
  },
};

// Configure global notification settings
notification.config({
  duration: 4.5,
  maxCount: 3,
  rtl: false,
  top: 24,
});

export const showToast = ({
  type,
  title,
  message,
  duration = 4.5,
  placement = 'topRight'
}: ToastProps) => {
  notification[type]({
    message: title,
    description: message,
    icon: icons[type],
    duration,
    placement,
    style: {
      borderRadius: 'var(--border-radius-lg)',
      border: `1px solid ${colors[type].border}`,
      backgroundColor: colors[type].background,
      boxShadow: 'var(--shadow-lg)',
      padding: 'var(--spacing-4)',
    },
    className: 'custom-toast animate-slide-up',
  });
};

// Convenience methods
export const Toast = {
  success: (title: string, message?: string, duration?: number) =>
    showToast({ type: 'success', title, message, duration }),
  
  error: (title: string, message?: string, duration?: number) =>
    showToast({ type: 'error', title, message, duration }),
  
  info: (title: string, message?: string, duration?: number) =>
    showToast({ type: 'info', title, message, duration }),
  
  warning: (title: string, message?: string, duration?: number) =>
    showToast({ type: 'warning', title, message, duration }),
  
  loading: (title: string, message?: string) => {
    const key = `loading-${Date.now()}`;
    notification.info({
      key,
      message: title,
      description: message,
      icon: (
        <div 
          className="spinner" 
          style={{
            width: '16px',
            height: '16px',
            border: '2px solid var(--color-gray-300)',
            borderTop: '2px solid var(--color-primary)',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
          }}
        />
      ),
      duration: 0, // Don't auto-close loading toasts
      style: {
        borderRadius: 'var(--border-radius-lg)',
        border: '1px solid var(--color-primary-100)',
        backgroundColor: 'var(--color-primary-50)',
        boxShadow: 'var(--shadow-lg)',
        padding: 'var(--spacing-4)',
      },
    });
    return key;
  },
  
  update: (key: string, type: ToastType, title: string, message?: string) => {
    notification.destroy(key);
    showToast({ type, title, message });
  },
  
  destroy: (key?: string) => {
    if (key) {
      notification.destroy(key);
    } else {
      notification.destroy();
    }
  },
  
  // Promise-based toast for async operations
  promise: (promise: Promise<any>, options: {
    loading: string;
    success: string | ((data: any) => string);
    error: string | ((error: any) => string);
  }): Promise<any> => {
    const loadingKey = Toast.loading(options.loading);
    
    return promise.then(
      (result) => {
        notification.destroy(loadingKey);
        
        const successMessage = typeof options.success === 'function' 
          ? options.success(result) 
          : options.success;
        
        Toast.success(successMessage);
        return result;
      },
      (error) => {
        notification.destroy(loadingKey);
        
        const errorMessage = typeof options.error === 'function'
          ? options.error(error)
          : options.error;
        
        Toast.error(errorMessage);
        throw error;
      }
    );
  }
};

export { Toast };
export default Toast;
