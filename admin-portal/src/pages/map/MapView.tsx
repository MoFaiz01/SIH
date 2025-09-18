import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import {
  Card,
  Typography,
  Select,
  Space,
  Tag,
  Button,
  Drawer,
  Descriptions,
  Image,
} from "antd";
import {
  EnvironmentOutlined,
  EyeOutlined,
  EditOutlined,
} from "@ant-design/icons";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { reportsService } from "../../services/api";
import { Report } from "../../types/api";

const { Title, Text } = Typography;
const { Option } = Select;

// Fix for default markers in react-leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require("leaflet/dist/images/marker-icon-2x.png"),
  iconUrl: require("leaflet/dist/images/marker-icon.png"),
  shadowUrl: require("leaflet/dist/images/marker-shadow.png"),
});

// Custom marker icons for different report statuses
const createCustomIcon = (status: string) => {
  let color = "#1890ff"; // default blue

  switch (status.toLowerCase()) {
    case "submitted":
      color = "#faad14"; // yellow
      break;
    case "acknowledged":
      color = "#722ed1"; // purple
      break;
    case "in_progress":
      color = "#13c2c2"; // cyan
      break;
    case "resolved":
      color = "#52c41a"; // green
      break;
    case "rejected":
      color = "#f5222d"; // red
      break;
  }

  return L.divIcon({
    html: `
      <div style="
        background-color: ${color};
        width: 20px;
        height: 20px;
        border-radius: 50%;
        border: 2px solid white;
        box-shadow: 0 2px 4px rgba(0,0,0,0.3);
      "></div>
    `,
    className: "custom-marker",
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });
};

const MapView: React.FC = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [filteredReports, setFilteredReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [drawerVisible, setDrawerVisible] = useState(false);

  // Default center (you can change this to your city's coordinates)
  const defaultCenter: [number, number] = [28.6139, 77.209]; // New Delhi, India
  const defaultZoom = 10;

  useEffect(() => {
    fetchReports();
  }, []);

  useEffect(() => {
    filterReports();
  }, [reports, statusFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchReports = async () => {
    try {
      setLoading(true);
      // Fetch more reports to show on map
      const response = await reportsService.getReports({
        per_page: 100, // Get more reports for map view
      });

      // Filter reports that have location data
      const reportsWithLocation = response.items.filter(
        (report) => report.latitude && report.longitude,
      );

      setReports(reportsWithLocation);
    } catch (error) {
      console.error("Failed to fetch reports:", error);
    } finally {
      setLoading(false);
    }
  };

  const filterReports = () => {
    if (statusFilter === "all") {
      setFilteredReports(reports);
    } else {
      setFilteredReports(
        reports.filter((report) => report.status === statusFilter),
      );
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "submitted":
        return "warning";
      case "acknowledged":
        return "processing";
      case "in_progress":
        return "cyan";
      case "resolved":
        return "success";
      case "rejected":
        return "error";
      default:
        return "default";
    }
  };

  const handleMarkerClick = (report: Report) => {
    setSelectedReport(report);
    setDrawerVisible(true);
  };

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      {/* Header */}
      <Card style={{ marginBottom: 16 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "16px",
          }}
        >
          <div>
            <Title level={3} style={{ margin: 0 }}>
              <EnvironmentOutlined
                style={{ marginRight: 8, color: "#1890ff" }}
              />
              Reports Map View
            </Title>
            <Text type="secondary">
              {filteredReports.length} reports shown on map
            </Text>
          </div>

          <Space>
            <Select
              value={statusFilter}
              onChange={setStatusFilter}
              style={{ minWidth: 120 }}
              placeholder="Filter by status"
            >
              <Option value="all">All Reports</Option>
              <Option value="submitted">Submitted</Option>
              <Option value="acknowledged">Acknowledged</Option>
              <Option value="in_progress">In Progress</Option>
              <Option value="resolved">Resolved</Option>
              <Option value="rejected">Rejected</Option>
            </Select>

            <Button onClick={fetchReports} loading={loading}>
              Refresh
            </Button>
          </Space>
        </div>
      </Card>

      {/* Legend */}
      <Card style={{ marginBottom: 16 }}>
        <Space wrap>
          <Text strong>Legend:</Text>
          <Tag color="warning">● Submitted</Tag>
          <Tag color="processing">● Acknowledged</Tag>
          <Tag color="cyan">● In Progress</Tag>
          <Tag color="success">● Resolved</Tag>
          <Tag color="error">● Rejected</Tag>
        </Space>
      </Card>

      {/* Map */}
      <Card
        style={{
          flex: 1,
          minHeight: "500px",
          height: "calc(100vh - 280px)",
        }}
        bodyStyle={{ padding: 0, height: "100%" }}
      >
        <MapContainer
          center={defaultCenter}
          zoom={defaultZoom}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {filteredReports.map((report) => (
            <Marker
              key={report.id}
              position={[report.latitude, report.longitude]}
              icon={createCustomIcon(report.status)}
              eventHandlers={{
                click: () => handleMarkerClick(report),
              }}
            >
              <Popup>
                <div style={{ minWidth: 200 }}>
                  <Title level={5} style={{ margin: "0 0 8px 0" }}>
                    {report.title}
                  </Title>
                  <Tag color={getStatusColor(report.status)}>
                    {report.status.replace("_", " ").toUpperCase()}
                  </Tag>
                  <p style={{ margin: "8px 0", fontSize: "12px" }}>
                    {report.description.substring(0, 100)}...
                  </p>
                  <Button
                    type="link"
                    size="small"
                    onClick={() => handleMarkerClick(report)}
                  >
                    View Details
                  </Button>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </Card>

      {/* Report Details Drawer */}
      <Drawer
        title="Report Details"
        placement="right"
        width={400}
        open={drawerVisible}
        onClose={() => setDrawerVisible(false)}
      >
        {selectedReport && (
          <div>
            <Title level={4}>{selectedReport.title}</Title>

            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="Status">
                <Tag color={getStatusColor(selectedReport.status)}>
                  {selectedReport.status.replace("_", " ").toUpperCase()}
                </Tag>
              </Descriptions.Item>

              <Descriptions.Item label="Category">
                {selectedReport.category}
              </Descriptions.Item>

              <Descriptions.Item label="Reporter">
                {selectedReport.user?.full_name}
              </Descriptions.Item>

              <Descriptions.Item label="Created">
                {new Date(selectedReport.created_at).toLocaleDateString()}
              </Descriptions.Item>

              {selectedReport.address && (
                <Descriptions.Item label="Address">
                  {selectedReport.address}
                </Descriptions.Item>
              )}

              {selectedReport.department && (
                <Descriptions.Item label="Department">
                  {selectedReport.department.name}
                </Descriptions.Item>
              )}
            </Descriptions>

            <div style={{ marginTop: 16 }}>
              <Text strong>Description:</Text>
              <p
                style={{
                  marginTop: 8,
                  padding: "8px 12px",
                  background: "#f5f5f5",
                  borderRadius: 4,
                }}
              >
                {selectedReport.description}
              </p>
            </div>

            {selectedReport.images && selectedReport.images.length > 0 && (
              <div style={{ marginTop: 16 }}>
                <Text strong>Images:</Text>
                <div style={{ marginTop: 8 }}>
                  {selectedReport.images.map((image: string, index: number) => (
                    <Image
                      key={index}
                      width={100}
                      height={100}
                      src={image}
                      style={{
                        marginRight: 8,
                        marginBottom: 8,
                        objectFit: "cover",
                      }}
                      fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMIAAADDCAYAAADQvc6UAAABRWlDQ1BJQ0MgUHJvZmlsZQAAKJFjYGASSSwoyGFhYGDIzSspCnJ3UoiIjFJgf8LAwSDCIMogwMCcmFxc4BgQ4ANUwgCjUcG3awyMIPqyLsis7PPOq3QdDFcvjV3jOD1boQVTPQrgSkktTgbSf4A4LbmgqISBgTEFyFYuLykAsTuAbJEioKOA7DkgdjqEvQHEToKwj4DVhAQ5A9k3gGyB5IxEoBmML4BsnSQk8XQkNtReEOBxcfXxUQg1Mjc0dyHgXNJBSWpFCYh2zi+oLMpMzyhRcASGUqqCZ16yno6CkYGRAQMDKMwhqj/fAIcloxgHQqxAjIHBEugw5sUIsSQpBobtQPdLciLEVJYzMPBHMDBsayhILEqEO4DxG0txmrERhM29nYGBddr//5/DGRjYNRkY/l7////39v///y4Dmn+LgeHANwDrkl1AuO+pmgAAADhlWElmTU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAAqACAAQAAAABAAAAwqADAAQAAAABAAAAwwAAAAD9b/HnAAAHlklEQVR4Ae3dP3Ik1RnH8W+PgYzI4M9/FMGCYwUbGFhgUzIgPIGCYBwgM4wEMQ4QIDAWmBAIFHYBMCgSgwkEiyDZNgQcCGjJpgk4AsgNRGVjPkb1m5mX1U/Pb+u/97dvve2PxBLb60nPj7/e73uP1Q7ZiECJJgAAAJCSURBVHhe7Z01cDXZUgCPhNsObDDgYtgFDwwmDwJM8XMZM8EgwgBSgVMhk3ZEaJEkJeaW3Jy5L7lfXMHHuHd6hJ+mzN8SLVSGiE1gw3MbQnJBOjWC6xfqRMRLm5sfAAAuv2M1MORgUMBwQxZxUBDr77YsACTkqE0VCAAiVV1vwQhLLo3MKYZhCDuRSrx5JZFKpKqKzuWkIibN4FGXxn41KYFAAYBA6TENh6OdvUCBgqDAJVu2bENGxsaM7HcZHq/1vJ4dBV2xHKK3lW4d5vvU8gYCAAYRPBHZNVB0SCEFBH7FUITZKjp7G2u9m4cBKZA5VE99z4Bs/jINGiGAAIAgJoW4V1DQSR3hgF8ygQJZvD6x2bNjFkDh2Rc3xGhyGLMFiA4N7m4e7cjGgAC9GgEhGrKLkjqEVPvXx2vMK5LhZOjvRMeJCjqgAY5HLkWLOJqj2aFgNxUV95u9qy5bDAJW9mMoqrqeGh4yGRgQCyBJTtSUAjBmCRWQKGxvKBNdG0VGiYE8A0ZBLmAMgfRgDVxPDu7a+nKqyWTkFHQkfBgbHSsYCAS7U6PSQKK/kcR0S9CAkXJ+1vJGBgK7w5zJ6Sj7qv8ygIGBYMIl7KzKbE5HaGhNDoF2HqG6GEyiZmFBJAA7BSLrqCk9YQ4P1xoKBFNXPNVaBJVBkrZKJ4lnRpFGhMhEHrjLB1Qj06CNTBNJjjv+LCgqGR8FEaOYoY+QnOLl6KPy5GFSQgQCKYKhqGy9j3W+Xf9Xrx4VAY+Jvz5XLdpHUW0CfBJHLZZAo+BPQyDCJ1AJxhAomJjbdyA0y7YlRoFgwAh2VR1/KkXw8CbmKx4HAY3FPGwAiLdJyCYACgSCmDMBfGPIpTDLwHLiG6DhkLSfgqDhxJBUhFHQ0xAQoBNSIEJmROSfmEMHdQcCC0UOKiSZoMEQoY7rnWMESQwNFACgoEfAcNjIGA4DIoEcRgOAoaSLj8qGMhzOHzgCAAu8ND6yGLQNQr7KdCWFXCh9lNIOqgIGEwGw+FTGYlGQYCBgGBCtUoRGBgCDESoTsQQCqVShNJgQIR4BHqGCgEHoB0o4HYzBxCYIQ3QiEEKIKmCiOFg5qFjCCSIyHGYJOCFgOBXGJnKEPT5jQKGgNrMjsGRF7a8VYEiJTqUfzQwgDY+BTBg3AYCYIQbG4vgMQAr9GjOHEAqz0Y8IqCgJI5KGdkSjJGCEMJ4egjqKtAQNEDkDdCVHQoBqAl3LfvYhL0Y5IgAxGDuAQ6OhNAMhRN1hJGFYfJ7D4oL2K3BjQ6FIeQbpJSEX8rYNu23TdXU8nKhJCXVgKBAz+5CQBq5VpgYhegDTQMGERPrBdgKSRNsUgBSDmZgr8Vhgt/hfhHYYdOgYGQxEVaBQgQCqVNhEIIEJkQTYGGHq2qASKe1ZBGYiIgWIKBgYCgYHdg4GAQM7M4B/jF4/Ig4xGgIiBTKHJagHAhF8jZ5FsLJSO6Vvg7AY/TqwD7UmjAgPqSEVFjGj4AogYCFJAlWUOWJ01jIFl5ABhODDAYjH6N9kFcBCu0VjvgugIK5qVAg6O7o9ugKAcJj0uGQxboBgiHGAjAcNgOFXZGhKDHGFkqfFVnKnDAZDjTqVLlRiHJHxEFQCEBECJNAQDNOjNYKJZrYGAgAg9j4IjIoOlFYEcMtxOm4sHQM6gHjhI2Agi9IkSCoA4E1Q9RFTQ8AJjGEa9mCFagAd8xdNgIGRQgEGIQEWXkJlgBAgYCI2LhFUE8EyDAoUBMRhUFN8vY7BUhFAQggzGR5Ej4QbsKkdvONw9QhSdY+ADRwOdTgzQkECtH8hGQMXogCo9ggRWQC9GiGJogEIlFHQqogBEhKAQIcMjjYJ1JLHIY5TJ/GhD/jlr8PtK8+nEJHjghTNvaNGFHgPDNpAq5VZHfAqGEbcJGh4RAQE6AkCLVJogYLh5CAUK4nCAFsGEHV7KhBJo+a8AQ+K4o3kTCACAgQDzI8dITGNnHSXJEUEqAR6HhEBxBSLGIHGBBjZ5OdgCEJHKGACRmFNTbKRQCJDV8+sA9PJBGgBjAiRLFHGgVBbzDqTJgKJqNWMkAIEMEQ6mOYE2C"
                    />
                  ))}
                </div>
              </div>
            )}

            {selectedReport.admin_notes && (
              <div style={{ marginTop: 16 }}>
                <Text strong>Admin Notes:</Text>
                <p
                  style={{
                    marginTop: 8,
                    padding: "8px 12px",
                    background: "#fff2e8",
                    borderRadius: 4,
                  }}
                >
                  {selectedReport.admin_notes}
                </p>
              </div>
            )}

            <div style={{ marginTop: 24, display: "flex", gap: 8 }}>
              <Button type="primary" icon={<EyeOutlined />} size="small">
                View Full Report
              </Button>
              <Button icon={<EditOutlined />} size="small">
                Edit Status
              </Button>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default MapView;
