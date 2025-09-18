import React, { useState } from "react";
import { Form, Input, Button, Checkbox, Typography, Tooltip } from "antd";
import {
  UserOutlined,
  LockOutlined,
  EyeInvisibleOutlined,
  EyeTwoTone,
} from "@ant-design/icons";
import { useNavigate, useLocation } from "react-router-dom";
import authService from "../../services/auth";
import { LoginRequest } from "../../types/api";
import "./LoginPage.css";

const { Title, Text } = Typography;

const LoginPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rememberMe, setRememberMe] = useState(false);

  const [form] = Form.useForm();
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as any)?.from?.pathname || "/dashboard";

  const onFinish = async (values: LoginRequest) => {
    setLoading(true);
    setError(null);

    try {
      // Call login API. Token and user are stored internally by authService/tokenManager.
      await authService.login(values);

      navigate(from, { replace: true });
    } catch (err: any) {
      setError(err?.response?.data?.message || err.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    navigate("/forgot-password");
  };

  // Autofill demo credentials
  const fillDemoCredentials = () => {
    form.setFieldsValue({
      email: "admin@lokdrishti.com",
      password: "admin123",
    });
  };

  return (
    <div className="login-container">
      {/* Subtle background noise texture */}
      <div className="noise-overlay"></div>

      <div className="login-form reveal-on-scroll in-view animate-fade-in">
        {/* Header */}
        <div className="header animate-slide-up">
          <div className="logo">
            <div className="logo-icon animate-scale-in">🔐</div>
          </div>
          <Title level={1} className="title">
            Welcome Back
          </Title>
          <Text className="subtitle">Sign in to your account</Text>
        </div>

        {error && <div className="error-message animate-fade-in">{error}</div>}

        <Form
          form={form}
          name="login"
          onFinish={onFinish}
          autoComplete="off"
          layout="vertical"
          className="animate-slide-up"
        >
          {/* Email */}
          <Form.Item
            name="email"
            rules={[
              { required: true, message: "Email is required" },
              { type: "email", message: "Please enter a valid email" },
            ]}
          >
            <div className="input-group">
              <UserOutlined className="input-icon" />
              <Input
                aria-label="Email"
                placeholder="Enter your email"
                className="modern-input"
                size="large"
              />
              <div className="input-border"></div>
            </div>
          </Form.Item>

          {/* Password */}
          <Form.Item
            name="password"
            rules={[{ required: true, message: "Password is required" }]}
          >
            <div className="input-group">
              <LockOutlined className="input-icon" />
              <Tooltip title="Show / Hide password">
                <Input.Password
                  aria-label="Password"
                  placeholder="Enter your password"
                  className="modern-input"
                  size="large"
                  iconRender={(visible) =>
                    visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />
                  }
                />
              </Tooltip>
              <div className="input-border"></div>
            </div>
          </Form.Item>

          {/* Options */}
          <div className="form-options">
            <Checkbox
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="remember-checkbox"
            >
              Remember me
            </Checkbox>
            <button
              type="button"
              onClick={handleForgotPassword}
              className="forgot-link"
            >
              Forgot password?
            </button>
          </div>

          {/* Submit */}
          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              block
              className="login-button"
              size="large"
            >
              {loading ? (
                <div className="loading-content">
                  <div className="spinner animate-spin"></div>
                  <span>Signing in...</span>
                </div>
              ) : (
                "Sign In"
              )}
            </Button>
          </Form.Item>
        </Form>

        {/* Demo credentials */}
        <div
          className="demo-credentials reveal-on-scroll animate-fade-in"
          onClick={fillDemoCredentials}
          style={{ cursor: 'pointer' }}
        >
          <Text className="demo-title">Demo Credentials (click to autofill)</Text>
          <div className="credential-row">
            <span>Email:</span>
            <span>admin@lokdrishti.com</span>
          </div>
          <div className="credential-row">
            <span>Password:</span>
            <span>admin123</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
