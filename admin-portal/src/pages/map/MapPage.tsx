import React, { useState, useEffect, useRef } from "react";
import {
  Card,
  Button,
  Input,
  Select,
  Space,
  Tag,
  Avatar,
  Badge,
  Row,
  Col,
  Typography,
  Drawer,
  Switch,
  Statistic,
  Radio,
  Checkbox,
} from "antd";
import {
  SearchOutlined,
  FilterOutlined,
  AppstoreOutlined,
  FullscreenOutlined,
  ZoomInOutlined,
  ZoomOutOutlined,
  ReloadOutlined,
  EnvironmentOutlined,
  EyeOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  SyncOutlined,
  FileTextOutlined,
} from "@ant-design/icons";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const { Title, Text } = Typography;
const { Option } = Select;

// Fix for default markers in react-leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

interface Report {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: "low" | "medium" | "high" | "critical";
  status: "pending" | "in_progress" | "resolved" | "rejected";
  location: string;
  coordinates: [number, number];
  images: string[];
  submittedBy: {
    name: string;
    email: string;
  };
  createdAt: string;
  updatedAt: string;
}

interface MapControlsProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetView: () => void;
  onToggleFullscreen: () => void;
}

// Custom map controls component
const MapControls: React.FC<MapControlsProps> = ({
  onZoomIn,
  onZoomOut,
  onResetView,
  onToggleFullscreen,
}) => (
  <div
    style={{
      position: "absolute",
      top: "16px",
      right: "16px",
      zIndex: 1000,
      display: "flex",
      flexDirection: "column",
      gap: "8px",
    }}
  >
    <Button
      icon={<ZoomInOutlined />}
      size="large"
      onClick={onZoomIn}
      style={{
        background: "#fff",
        boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
        border: "none",
      }}
    />
    <Button
      icon={<ZoomOutOutlined />}
      size="large"
      onClick={onZoomOut}
      style={{
        background: "#fff",
        boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
        border: "none",
      }}
    />
    <Button
      icon={<ReloadOutlined />}
      size="large"
      onClick={onResetView}
      style={{
        background: "#fff",
        boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
        border: "none",
      }}
    />
    <Button
      icon={<FullscreenOutlined />}
      size="large"
      onClick={onToggleFullscreen}
      style={{
        background: "#fff",
        boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
        border: "none",
      }}
    />
  </div>
);

// Map event handler component
const MapEventHandler: React.FC<{ onMapReady: (map: L.Map) => void }> = ({
  onMapReady,
}) => {
  const map = useMap();

  useEffect(() => {
    onMapReady(map);
  }, [map, onMapReady]);

  useMapEvents({
    click: (e) => {
      console.log("Map clicked at:", e.latlng);
    },
  });

  return null;
};

const MapPage: React.FC = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [layersVisible, setLayersVisible] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [mapInstance, setMapInstance] = useState<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);

  const [filters, setFilters] = useState({
    search: "",
    status: [] as string[],
    category: [] as string[],
    priority: [] as string[],
    showResolved: true,
    showPending: true,
    showInProgress: true,
    showRejected: false,
  });

  const [mapSettings, setMapSettings] = useState({
    clusterMarkers: true,
    showHeatmap: false,
    mapStyle: "streets",
    opacity: 0.8,
  });

  // Indian cities civic reports data
  const mockReports: Report[] = [
    {
      id: "1",
      title: "Monsoon waterlogging at Silk Board Junction",
      description:
        "Heavy waterlogging during monsoon making roads impassable in Bangalore.",
      category: "Monsoon Drainage",
      priority: "critical",
      status: "in_progress",
      location: "Silk Board Junction, Bangalore",
      coordinates: [12.9172, 77.6226],
      images: [
        "https://via.placeholder.com/400x300?text=Bangalore+Waterlogging",
      ],
      submittedBy: { name: "Priya Sharma", email: "priya.sharma@gmail.com" },
      createdAt: "2024-01-15T10:30:00Z",
      updatedAt: "2024-01-16T14:20:00Z",
    },
    {
      id: "2",
      title: "Street light broken at Connaught Place",
      description:
        "Street light near Gate 2 has been broken for 3 days causing safety issues.",
      category: "Street Lighting",
      priority: "high",
      status: "pending",
      location: "Connaught Place, Gate 2, Delhi",
      coordinates: [28.6315, 77.2167],
      images: ["https://via.placeholder.com/400x300?text=Delhi+Street+Light"],
      submittedBy: { name: "Amit Singh", email: "amit.singh@yahoo.com" },
      createdAt: "2024-01-14T08:15:00Z",
      updatedAt: "2024-01-14T08:15:00Z",
    },
    {
      id: "3",
      title: "Railway platform overcrowding at Dadar",
      description:
        "Severe overcrowding during peak hours causing safety concerns.",
      category: "Metro/Railway Issues",
      priority: "critical",
      status: "in_progress",
      location: "Dadar Railway Station, Mumbai",
      coordinates: [19.0186, 72.8428],
      images: ["https://via.placeholder.com/400x300?text=Mumbai+Railway"],
      submittedBy: {
        name: "Rajesh Patel",
        email: "rajesh.patel@rediffmail.com",
      },
      createdAt: "2024-01-10T12:45:00Z",
      updatedAt: "2024-01-12T16:30:00Z",
    },
    {
      id: "4",
      title: "Power outage in T. Nagar",
      description:
        "Frequent power cuts affecting businesses in commercial area.",
      category: "Power Supply",
      priority: "high",
      status: "resolved",
      location: "T. Nagar, Chennai",
      coordinates: [13.0418, 80.2341],
      images: ["https://via.placeholder.com/400x300?text=Chennai+Power"],
      submittedBy: {
        name: "Divya Krishnan",
        email: "divya.krishnan@gmail.com",
      },
      createdAt: "2024-01-13T16:20:00Z",
      updatedAt: "2024-01-14T14:30:00Z",
    },
    {
      id: "5",
      title: "Auto rickshaw overcharging at Station",
      description: "Auto drivers demanding fare above meter rates.",
      category: "Auto Rickshaw Issues",
      priority: "medium",
      status: "pending",
      location: "Pune Railway Station, Pune",
      coordinates: [18.5292, 73.8744],
      images: [],
      submittedBy: { name: "Vikram Joshi", email: "vikram.joshi@gmail.com" },
      createdAt: "2024-01-11T16:20:00Z",
      updatedAt: "2024-01-11T16:20:00Z",
    },
  ];

  useEffect(() => {
    setReports(mockReports);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "#faad14";
      case "in_progress":
        return "#722ed1";
      case "resolved":
        return "#52c41a";
      case "rejected":
        return "#f5222d";
      default:
        return "#d9d9d9";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "low":
        return "#52c41a";
      case "medium":
        return "#faad14";
      case "high":
        return "#fa8c16";
      case "critical":
        return "#f5222d";
      default:
        return "#d9d9d9";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <ClockCircleOutlined />;
      case "in_progress":
        return <SyncOutlined spin />;
      case "resolved":
        return <CheckCircleOutlined />;
      case "rejected":
        return <ExclamationCircleOutlined />;
      default:
        return <FileTextOutlined />;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case "road maintenance":
        return "🛣️";
      case "monsoon drainage":
        return "🌧️";
      case "power supply":
        return "⚡";
      case "street lighting":
        return "💡";
      case "waste management":
        return "🗁️";
      case "metro/railway issues":
        return "🚆";
      case "auto rickshaw issues":
        return "🚠";
      case "public transport":
        return "🚌";
      case "slum development":
        return "🏠";
      case "water supply":
        return "💧";
      default:
        return "📍";
    }
  };

  const createCustomMarker = (report: Report) => {
    const iconSize =
      report.priority === "critical"
        ? 35
        : report.priority === "high"
          ? 30
          : 25;

    const iconHtml = `
      <div style="
        width: ${iconSize}px;
        height: ${iconSize}px;
        background: ${getStatusColor(report.status)};
        border: 3px solid white;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: ${iconSize > 30 ? "14px" : "12px"};
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        cursor: pointer;
      ">
        ${getCategoryIcon(report.category)}
      </div>
    `;

    return L.divIcon({
      html: iconHtml,
      className: "custom-marker",
      iconSize: [iconSize, iconSize],
      iconAnchor: [iconSize / 2, iconSize / 2],
    });
  };

  const filteredReports = reports.filter((report) => {
    const matchesSearch =
      report.title.toLowerCase().includes(filters.search.toLowerCase()) ||
      report.description.toLowerCase().includes(filters.search.toLowerCase());

    const matchesStatus =
      filters.status.length === 0 || filters.status.includes(report.status);
    const matchesCategory =
      filters.category.length === 0 ||
      filters.category.includes(report.category);
    const matchesPriority =
      filters.priority.length === 0 ||
      filters.priority.includes(report.priority);

    const statusFilter =
      (filters.showPending && report.status === "pending") ||
      (filters.showInProgress && report.status === "in_progress") ||
      (filters.showResolved && report.status === "resolved") ||
      (filters.showRejected && report.status === "rejected");

    return (
      matchesSearch &&
      matchesStatus &&
      matchesCategory &&
      matchesPriority &&
      statusFilter
    );
  });

  const handleMapReady = (map: L.Map) => {
    setMapInstance(map);
  };

  const handleZoomIn = () => {
    if (mapInstance) {
      mapInstance.zoomIn();
    }
  };

  const handleZoomOut = () => {
    if (mapInstance) {
      mapInstance.zoomOut();
    }
  };

  const handleResetView = () => {
    if (mapInstance && reports.length > 0) {
      const bounds = L.latLngBounds(reports.map((r) => r.coordinates));
      mapInstance.fitBounds(bounds, { padding: [20, 20] });
    }
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
    if (mapContainerRef.current) {
      if (!isFullscreen) {
        mapContainerRef.current.style.position = "fixed";
        mapContainerRef.current.style.top = "0";
        mapContainerRef.current.style.left = "0";
        mapContainerRef.current.style.width = "100vw";
        mapContainerRef.current.style.height = "100vh";
        mapContainerRef.current.style.zIndex = "9999";
      } else {
        mapContainerRef.current.style.position = "relative";
        mapContainerRef.current.style.top = "auto";
        mapContainerRef.current.style.left = "auto";
        mapContainerRef.current.style.width = "100%";
        mapContainerRef.current.style.height = "600px";
        mapContainerRef.current.style.zIndex = "auto";
      }
    }

    // Invalidate map size after transition
    setTimeout(() => {
      if (mapInstance) {
        mapInstance.invalidateSize();
      }
    }, 300);
  };

  const statsData = {
    total: filteredReports.length,
    pending: filteredReports.filter((r) => r.status === "pending").length,
    inProgress: filteredReports.filter((r) => r.status === "in_progress")
      .length,
    resolved: filteredReports.filter((r) => r.status === "resolved").length,
    critical: filteredReports.filter((r) => r.priority === "critical").length,
  };

  return (
    <div className="animate-fade-in">
      <Space direction="vertical" size={24} style={{ width: "100%" }}>
        {/* Header */}
        <div
          className="animate-slide-up"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            flexWrap: "wrap",
            gap: "16px",
          }}
        >
          <div>
            <Title level={2} style={{ margin: 0, color: "#333" }}>
              🇮🇳 भारत Interactive Map View
            </Title>
            <Text type="secondary">
              Visualize civic issues across Indian cities - Delhi, Mumbai,
              Bangalore, Chennai & more
            </Text>
          </div>
          <Space>
            <Button
              icon={<AppstoreOutlined />}
              onClick={() => setLayersVisible(true)}
            >
              Layers
            </Button>
            <Button
              icon={<FilterOutlined />}
              onClick={() => setDrawerVisible(true)}
            >
              Filters
            </Button>
          </Space>
        </div>

        {/* Quick Stats */}
        <Row gutter={[16, 16]}>
          <Col xs={12} sm={6}>
            <Card
              className="hover-lift animate-scale-in"
              style={{ textAlign: "center", borderRadius: "12px" }}
            >
              <Statistic
                title="Visible Reports"
                value={statsData.total}
                prefix={<EnvironmentOutlined style={{ color: "#667eea" }} />}
                valueStyle={{
                  color: "#667eea",
                  fontSize: "18px",
                  fontWeight: "bold",
                }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={6}>
            <Card
              className="hover-lift animate-scale-in"
              style={{ textAlign: "center", borderRadius: "12px", animationDelay: "0.1s" }}
            >
              <Statistic
                title="Pending"
                value={statsData.pending}
                prefix={<ClockCircleOutlined style={{ color: "#faad14" }} />}
                valueStyle={{
                  color: "#faad14",
                  fontSize: "18px",
                  fontWeight: "bold",
                }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={6}>
            <Card
              className="hover-lift animate-scale-in"
              style={{ textAlign: "center", borderRadius: "12px", animationDelay: "0.2s" }}
            >
              <Statistic
                title="In Progress"
                value={statsData.inProgress}
                prefix={<SyncOutlined style={{ color: "#722ed1" }} />}
                valueStyle={{
                  color: "#722ed1",
                  fontSize: "18px",
                  fontWeight: "bold",
                }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={6}>
            <Card
              className="hover-lift animate-scale-in"
              style={{ textAlign: "center", borderRadius: "12px", animationDelay: "0.3s" }}
            >
              <Statistic
                title="Critical"
                value={statsData.critical}
                prefix={
                  <ExclamationCircleOutlined style={{ color: "#f5222d" }} />
                }
                valueStyle={{
                  color: "#f5222d",
                  fontSize: "18px",
                  fontWeight: "bold",
                }}
              />
            </Card>
          </Col>
        </Row>

        {/* Map */}
        <Card
          className="hover-lift animate-slide-up"
          style={{ borderRadius: "16px", overflow: "hidden", animationDelay: "0.1s" }}
          bodyStyle={{ padding: 0 }}
        >
          <div
            ref={mapContainerRef}
            style={{
              height: "600px",
              width: "100%",
              position: "relative",
              transition: "all 0.3s ease",
            }}
          >
            <MapContainer
              center={[20.5937, 78.9629]}
              zoom={5}
              style={{ height: "100%", width: "100%" }}
              zoomControl={false}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              />

              <MapEventHandler onMapReady={handleMapReady} />

              {filteredReports.map((report) => (
                <Marker
                  key={report.id}
                  position={report.coordinates}
                  icon={createCustomMarker(report)}
                  eventHandlers={{
                    click: () => {
                      setSelectedReport(report);
                    },
                  }}
                >
                  <Popup>
                    <div style={{ minWidth: "250px" }}>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                          marginBottom: "8px",
                        }}
                      >
                        <Avatar
                          size={32}
                          style={{
                            backgroundColor: getStatusColor(report.status),
                          }}
                          icon={getStatusIcon(report.status)}
                        />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 600 }}>{report.title}</div>
                          <div style={{ fontSize: "12px", color: "#666" }}>
                            {report.location}
                          </div>
                        </div>
                      </div>

                      <p style={{ margin: "8px 0", fontSize: "13px" }}>
                        {report.description}
                      </p>

                      <div
                        style={{
                          display: "flex",
                          gap: "4px",
                          marginBottom: "8px",
                        }}
                      >
                        <Tag color={getPriorityColor(report.priority)}>
                          {report.priority.toUpperCase()}
                        </Tag>
                        <Tag color="blue">{report.category}</Tag>
                      </div>

                      <div style={{ fontSize: "11px", color: "#999" }}>
                        Reported by {report.submittedBy.name}
                      </div>

                      <Button
                        type="primary"
                        size="small"
                        block
                        icon={<EyeOutlined />}
                        style={{ marginTop: "8px" }}
                        onClick={() => {
                          setSelectedReport(report);
                        }}
                      >
                        View Details
                      </Button>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>

            <MapControls
              onZoomIn={handleZoomIn}
              onZoomOut={handleZoomOut}
              onResetView={handleResetView}
              onToggleFullscreen={toggleFullscreen}
            />
          </div>
        </Card>

        {/* Filters Drawer */}
        <Drawer
          title={
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <FilterOutlined />
              Map Filters & Settings
            </div>
          }
          placement="right"
          width={400}
          open={drawerVisible}
          onClose={() => setDrawerVisible(false)}
        >
          <Space direction="vertical" size={24} style={{ width: "100%" }}>
            {/* Search */}
            <div>
              <Text strong>Search Reports</Text>
              <Input
                placeholder="Search by title or description..."
                prefix={<SearchOutlined />}
                value={filters.search}
                onChange={(e) =>
                  setFilters({ ...filters, search: e.target.value })
                }
                style={{ marginTop: "8px" }}
                allowClear
              />
            </div>

            {/* Status Filter */}
            <div>
              <Text strong>Status Filter</Text>
              <div style={{ marginTop: "8px" }}>
                <Checkbox
                  checked={filters.showPending}
                  onChange={(e) =>
                    setFilters({ ...filters, showPending: e.target.checked })
                  }
                  style={{ display: "block", marginBottom: "4px" }}
                >
                  <Badge color="#faad14" /> Pending
                </Checkbox>
                <Checkbox
                  checked={filters.showInProgress}
                  onChange={(e) =>
                    setFilters({ ...filters, showInProgress: e.target.checked })
                  }
                  style={{ display: "block", marginBottom: "4px" }}
                >
                  <Badge color="#722ed1" /> In Progress
                </Checkbox>
                <Checkbox
                  checked={filters.showResolved}
                  onChange={(e) =>
                    setFilters({ ...filters, showResolved: e.target.checked })
                  }
                  style={{ display: "block", marginBottom: "4px" }}
                >
                  <Badge color="#52c41a" /> Resolved
                </Checkbox>
                <Checkbox
                  checked={filters.showRejected}
                  onChange={(e) =>
                    setFilters({ ...filters, showRejected: e.target.checked })
                  }
                  style={{ display: "block", marginBottom: "4px" }}
                >
                  <Badge color="#f5222d" /> Rejected
                </Checkbox>
              </div>
            </div>

            {/* Category Filter */}
            <div>
              <Text strong>Categories</Text>
              <Select
                mode="multiple"
                placeholder="Select categories"
                style={{ width: "100%", marginTop: "8px" }}
                value={filters.category}
                onChange={(value) =>
                  setFilters({ ...filters, category: value })
                }
              >
                <Option value="Roads">🛣️ Roads</Option>
                <Option value="Water">💧 Water</Option>
                <Option value="Electricity">⚡ Electricity</Option>
                <Option value="Waste">🗑️ Waste</Option>
                <Option value="Others">📍 Others</Option>
              </Select>
            </div>

            {/* Priority Filter */}
            <div>
              <Text strong>Priority</Text>
              <Checkbox.Group
                options={[
                  { label: "Low", value: "low" },
                  { label: "Medium", value: "medium" },
                  { label: "High", value: "high" },
                  { label: "Critical", value: "critical" },
                ]}
                value={filters.priority}
                onChange={(value) =>
                  setFilters({ ...filters, priority: value })
                }
                style={{ marginTop: "8px" }}
              />
            </div>

            {/* Map Settings */}
            <div>
              <Text strong>Map Settings</Text>
              <div style={{ marginTop: "12px" }}>
                <div style={{ marginBottom: "12px" }}>
                  <Text>Cluster Markers</Text>
                  <Switch
                    checked={mapSettings.clusterMarkers}
                    onChange={(checked) =>
                      setMapSettings({
                        ...mapSettings,
                        clusterMarkers: checked,
                      })
                    }
                    style={{ float: "right" }}
                  />
                </div>

                <div style={{ marginBottom: "12px" }}>
                  <Text>Show Heatmap</Text>
                  <Switch
                    checked={mapSettings.showHeatmap}
                    onChange={(checked) =>
                      setMapSettings({ ...mapSettings, showHeatmap: checked })
                    }
                    style={{ float: "right" }}
                  />
                </div>

                <div style={{ marginBottom: "12px" }}>
                  <Text>Map Style</Text>
                  <Radio.Group
                    value={mapSettings.mapStyle}
                    onChange={(e) =>
                      setMapSettings({
                        ...mapSettings,
                        mapStyle: e.target.value,
                      })
                    }
                    style={{ marginTop: "8px" }}
                  >
                    <Radio.Button value="streets">Streets</Radio.Button>
                    <Radio.Button value="satellite">Satellite</Radio.Button>
                  </Radio.Group>
                </div>
              </div>
            </div>

            <Button
              block
              onClick={() => {
                setFilters({
                  search: "",
                  status: [],
                  category: [],
                  priority: [],
                  showResolved: true,
                  showPending: true,
                  showInProgress: true,
                  showRejected: false,
                });
              }}
            >
              Reset Filters
            </Button>
          </Space>
        </Drawer>

        {/* Layers Drawer */}
        <Drawer
          title={
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <AppstoreOutlined />
              Map Layers
            </div>
          }
          placement="right"
          width={300}
          open={layersVisible}
          onClose={() => setLayersVisible(false)}
        >
          <Space direction="vertical" size={16} style={{ width: "100%" }}>
            <Text>Layer management coming soon...</Text>
          </Space>
        </Drawer>

        {/* Legend */}
        <Card title="Map Legend" style={{ borderRadius: "16px" }}>
          <Row gutter={[16, 16]}>
            <Col span={12}>
              <Text strong>By Status:</Text>
              <div style={{ marginTop: "8px" }}>
                <div style={{ marginBottom: "4px" }}>
                  <Badge color="#faad14" /> Pending
                </div>
                <div style={{ marginBottom: "4px" }}>
                  <Badge color="#722ed1" /> In Progress
                </div>
                <div style={{ marginBottom: "4px" }}>
                  <Badge color="#52c41a" /> Resolved
                </div>
                <div style={{ marginBottom: "4px" }}>
                  <Badge color="#f5222d" /> Rejected
                </div>
              </div>
            </Col>
            <Col span={12}>
              <Text strong>By Category:</Text>
              <div style={{ marginTop: "8px" }}>
                <div style={{ marginBottom: "4px" }}>🛣️ Roads</div>
                <div style={{ marginBottom: "4px" }}>💧 Water</div>
                <div style={{ marginBottom: "4px" }}>⚡ Electricity</div>
                <div style={{ marginBottom: "4px" }}>🗑️ Waste</div>
                <div style={{ marginBottom: "4px" }}>📍 Others</div>
              </div>
            </Col>
          </Row>
          <div style={{ marginTop: "16px" }}>
            <Text type="secondary" style={{ fontSize: "12px" }}>
              • Marker size indicates priority level (larger = higher priority)
            </Text>
          </div>
        </Card>
      </Space>
    </div>
  );
};

export default MapPage;
