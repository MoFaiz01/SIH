import React from "react";
import { notification } from "antd";
import {
  CheckCircleOutlined,
  InfoCircleOutlined,
  CloseCircleOutlined,
  WarningOutlined,
} from "@ant-design/icons";

export type ToastType = "success" | "error" | "info" | "warning";

interface ToastProps {
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
  placement?:
    | "top"
    | "topLeft"
    | "topRight"
    | "bottom"
    | "bottomLeft"
    | "bottomRight";
}

const icons = {
  success: <CheckCircleOutlined style={{ color: "#16a34a" }} />,
  error: <CloseCircleOutlined style={{ color: "#dc2626" }} />,
  info: <InfoCircleOutlined style={{ color: "#2563eb" }} />,
  warning: <WarningOutlined style={{ color: "#f59e0b" }} />,
};

const colors = {
  success: {
    background: "#f0fdf4",
    border: "#dcfce7",
  },
  error: {
    background: "#fef2f2",
    border: "#fee2e2",
  },
  info: {
    background: "#eff6ff",
    border: "#dbeafe",
  },
  warning: {
    background: "#fffbeb",
    border: "#fef3c7",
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
  placement = "topRight",
}: ToastProps) => {
  notification[type]({
    message: title,
    description: message,
    icon: icons[type],
    duration,
    placement,
    style: {
      borderRadius: "12px",
      border: `1px solid ${colors[type].border}`,
      backgroundColor: colors[type].background,
      boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
      padding: "16px",
    },
    className: "custom-toast animate-slide-up",
  });
};

// Convenience methods
const Toast = {
  success: (title: string, message?: string, duration?: number) =>
    showToast({ type: "success", title, message, duration }),

  error: (title: string, message?: string, duration?: number) =>
    showToast({ type: "error", title, message, duration }),

  info: (title: string, message?: string, duration?: number) =>
    showToast({ type: "info", title, message, duration }),

  warning: (title: string, message?: string, duration?: number) =>
    showToast({ type: "warning", title, message, duration }),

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
            width: "16px",
            height: "16px",
            border: "2px solid #cbd5e1",
            borderTop: "2px solid #2563eb",
            borderRadius: "50%",
            animation: "spin 1s linear infinite",
          }}
        />
      ),
      duration: 0, // Don't auto-close loading toasts
      style: {
        borderRadius: "12px",
        border: "1px solid #dbeafe",
        backgroundColor: "#eff6ff",
        boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
        padding: "16px",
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
  promise: (
    promise: Promise<any>,
    options: {
      loading: string;
      success: string | ((data: any) => string);
      error: string | ((error: any) => string);
    },
  ): Promise<any> => {
    const loadingKey = Toast.loading(options.loading);

    return promise.then(
      (result) => {
        notification.destroy(loadingKey);

        const successMessage =
          typeof options.success === "function"
            ? options.success(result)
            : options.success;

        Toast.success(successMessage);
        return result;
      },
      (error) => {
        notification.destroy(loadingKey);

        const errorMessage =
          typeof options.error === "function"
            ? options.error(error)
            : options.error;

        Toast.error(errorMessage);
        throw error;
      },
    );
  },
};

export { Toast };
export default Toast;
