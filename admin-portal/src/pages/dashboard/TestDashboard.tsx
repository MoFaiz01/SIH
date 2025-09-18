import React from "react";
import { Card, Typography, Button } from "antd";
import { LogoutOutlined } from "@ant-design/icons";
import authService, { tokenManager } from "../../services/auth";

const { Title, Text } = Typography;

const TestDashboard: React.FC = () => {
  const user = tokenManager.getUser();

  const handleLogout = () => {
    authService.logout();
  };

  return (
    <div style={{ padding: "24px", minHeight: "100vh" }}>
      <Card>
        <div style={{ textAlign: "center", marginBottom: "24px" }}>
          <Title level={1}>🎉 Login Successful!</Title>
          <Title level={3}>Welcome to समाधान Admin Portal</Title>
        </div>
        
        {user && (
          <div style={{ marginBottom: "24px" }}>
            <Text strong>User Details:</Text>
            <ul>
              <li>Email: {user.email}</li>
              <li>Name: {user.full_name}</li>
              <li>Admin: {user.is_admin ? 'Yes' : 'No'}</li>
              <li>Active: {user.is_active ? 'Yes' : 'No'}</li>
            </ul>
          </div>
        )}
        
        <div style={{ textAlign: "center" }}>
          <Button 
            type="primary" 
            icon={<LogoutOutlined />} 
            onClick={handleLogout}
            size="large"
          >
            Logout
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default TestDashboard;