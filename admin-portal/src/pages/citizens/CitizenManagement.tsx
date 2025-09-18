import React, { useState } from "react";
import {
  Card,
  Table,
  Button,
  Input,
  Space,
  Tag,
  Avatar,
  Dropdown,
  Modal,
  Form,
  Select,
  DatePicker,
  Row,
  Col,
  Typography,
  Descriptions,
  Badge,
  Alert,
  Divider,
  Drawer,
  Tabs,
  Statistic,
} from "antd";
import {
  UserOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  MoreOutlined,
  PhoneOutlined,
  MailOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
  EyeOutlined,
  DownloadOutlined,
  ManOutlined,
  WomanOutlined,
} from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import type { MenuProps } from "antd";
import { Citizen } from "../../types/civic";
import Toast from "../../components/ui/Toast";
import "./CitizenManagement.css";

const { Title, Text } = Typography;
const { Option } = Select;
const { TabPane } = Tabs;
const { TextArea } = Input;

// Mock data for citizens
const mockCitizens: Citizen[] = [
  {
    id: "1",
    aadharNumber: "1234-5678-9012",
    fullName: "राम प्रकाश शर्मा",
    email: "ram.sharma@email.com",
    phone: "+91 9876543210",
    alternatePhone: "+91 9876543211",
    dateOfBirth: "1985-06-15",
    gender: "male",
    address: {
      street: "MG Road, Sector 15",
      landmark: "Near City Mall",
      city: "Mumbai",
      state: "Maharashtra",
      pincode: "400001",
      district: "Mumbai",
      ward: "Ward 12",
    },
    occupation: "Software Engineer",
    education: "Graduate",
    verified: true,
    registrationDate: "2023-01-15T00:00:00Z",
    lastLogin: "2024-01-15T10:30:00Z",
    emergencyContact: {
      name: "सुनीता शर्मा",
      phone: "+91 9876543212",
      relationship: "Wife",
    },
  },
  {
    id: "2",
    aadharNumber: "2345-6789-0123",
    fullName: "सुनीता देवी",
    email: "sunita.devi@email.com",
    phone: "+91 9876543213",
    dateOfBirth: "1990-08-22",
    gender: "female",
    address: {
      street: "Connaught Place, Block A",
      landmark: "Near Metro Station",
      city: "New Delhi",
      state: "Delhi",
      pincode: "110001",
      district: "Central Delhi",
      ward: "Ward 8",
    },
    occupation: "Teacher",
    education: "Post Graduate",
    verified: false,
    registrationDate: "2023-03-20T00:00:00Z",
    lastLogin: "2024-01-14T15:20:00Z",
    emergencyContact: {
      name: "विकास कुमार",
      phone: "+91 9876543214",
      relationship: "Brother",
    },
  },
  {
    id: "3",
    aadharNumber: "3456-7890-1234",
    fullName: "अमित कुमार",
    email: "amit.kumar@email.com",
    phone: "+91 9876543215",
    dateOfBirth: "1988-11-03",
    gender: "male",
    address: {
      street: "FC Road, Shivaji Nagar",
      landmark: "Near Pune University",
      city: "Pune",
      state: "Maharashtra",
      pincode: "411005",
      district: "Pune",
      ward: "Ward 25",
    },
    occupation: "Business Owner",
    education: "Graduate",
    verified: true,
    registrationDate: "2022-11-10T00:00:00Z",
    lastLogin: "2024-01-13T09:45:00Z",
    emergencyContact: {
      name: "प्रिया कुमार",
      phone: "+91 9876543216",
      relationship: "Wife",
    },
  },
];

const CitizenManagement: React.FC = () => {
  const [citizens, setCitizens] = useState<Citizen[]>(mockCitizens);
  const [loading] = useState(false);
  const [selectedCitizen, setSelectedCitizen] = useState<Citizen | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isDetailDrawerVisible, setIsDetailDrawerVisible] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<
    "all" | "verified" | "unverified"
  >("all");
  const [form] = Form.useForm();

  const handleSearch = (value: string) => {
    setSearchTerm(value);
  };

  const handleAddCitizen = () => {
    setSelectedCitizen(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  const handleEditCitizen = (citizen: Citizen) => {
    setSelectedCitizen(citizen);
    form.setFieldsValue({
      ...citizen,
      dateOfBirth: citizen.dateOfBirth,
      "address.street": citizen.address.street,
      "address.landmark": citizen.address.landmark,
      "address.city": citizen.address.city,
      "address.state": citizen.address.state,
      "address.pincode": citizen.address.pincode,
      "address.district": citizen.address.district,
      "address.ward": citizen.address.ward,
      "emergencyContact.name": citizen.emergencyContact?.name,
      "emergencyContact.phone": citizen.emergencyContact?.phone,
      "emergencyContact.relationship": citizen.emergencyContact?.relationship,
    });
    setIsModalVisible(true);
  };

  const handleViewCitizen = (citizen: Citizen) => {
    setSelectedCitizen(citizen);
    setIsDetailDrawerVisible(true);
  };

  const handleDeleteCitizen = (citizenId: string) => {
    Modal.confirm({
      title: "Are you sure you want to delete this citizen?",
      content: "This action cannot be undone.",
      onOk() {
        setCitizens((prev) => prev.filter((c) => c.id !== citizenId));
        Toast.success("Success", "Citizen deleted successfully");
      },
    });
  };

  const handleVerifyCitizen = (citizenId: string) => {
    setCitizens((prev) =>
      prev.map((c) =>
        c.id === citizenId ? { ...c, verified: !c.verified } : c,
      ),
    );
    Toast.success("Success", "Citizen verification status updated");
  };

  const handleSubmit = (values: any) => {
    const citizenData: Partial<Citizen> = {
      ...values,
      address: {
        street: values["address.street"],
        landmark: values["address.landmark"],
        city: values["address.city"],
        state: values["address.state"],
        pincode: values["address.pincode"],
        district: values["address.district"],
        ward: values["address.ward"],
      },
      emergencyContact: {
        name: values["emergencyContact.name"],
        phone: values["emergencyContact.phone"],
        relationship: values["emergencyContact.relationship"],
      },
    };

    if (selectedCitizen) {
      // Edit existing citizen
      setCitizens((prev) =>
        prev.map((c) =>
          c.id === selectedCitizen.id ? { ...c, ...citizenData } : c,
        ),
      );
      Toast.success("Success", "Citizen updated successfully");
    } else {
      // Add new citizen
      const newCitizen: Citizen = {
        ...citizenData,
        id: Date.now().toString(),
        registrationDate: new Date().toISOString(),
        verified: false,
      } as Citizen;
      setCitizens((prev) => [newCitizen, ...prev]);
      Toast.success("Success", "Citizen added successfully");
    }

    setIsModalVisible(false);
    form.resetFields();
  };

  const filteredCitizens = citizens.filter((citizen) => {
    const matchesSearch =
      citizen.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      citizen.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      citizen.phone.includes(searchTerm) ||
      citizen.aadharNumber.includes(searchTerm);

    const matchesFilter =
      filterStatus === "all" ||
      (filterStatus === "verified" && citizen.verified) ||
      (filterStatus === "unverified" && !citizen.verified);

    return matchesSearch && matchesFilter;
  });

  const actionMenuItems = (citizen: Citizen): MenuProps["items"] => [
    {
      key: "view",
      icon: <EyeOutlined />,
      label: "View Details",
      onClick: () => handleViewCitizen(citizen),
    },
    {
      key: "edit",
      icon: <EditOutlined />,
      label: "Edit",
      onClick: () => handleEditCitizen(citizen),
    },
    {
      key: "verify",
      icon: citizen.verified ? (
        <CloseCircleOutlined />
      ) : (
        <CheckCircleOutlined />
      ),
      label: citizen.verified ? "Mark Unverified" : "Mark Verified",
      onClick: () => handleVerifyCitizen(citizen.id),
    },
    {
      key: "delete",
      icon: <DeleteOutlined />,
      label: "Delete",
      danger: true,
      onClick: () => handleDeleteCitizen(citizen.id),
    },
  ];

  const columns: ColumnsType<Citizen> = [
    {
      title: "Citizen",
      key: "citizen",
      render: (_, record) => (
        <Space>
          <Avatar
            size={40}
            icon={<UserOutlined />}
            style={{
              backgroundColor: record.verified ? "#52c41a" : "#faad14",
            }}
          />
          <div>
            <Text strong>{record.fullName}</Text>
            <br />
            <Text type="secondary" style={{ fontSize: "12px" }}>
              ID: {record.aadharNumber}
            </Text>
          </div>
        </Space>
      ),
    },
    {
      title: "Contact Information",
      key: "contact",
      render: (_, record) => (
        <div className="contact-info">
          <Text>
            <MailOutlined /> {record.email}
          </Text>
          <Text>
            <PhoneOutlined /> {record.phone}
          </Text>
        </div>
      ),
    },
    {
      title: "Location",
      key: "location",
      render: (_, record) => (
        <div className="location-info">
          <Text>
            {record.address.city}, {record.address.state}
          </Text>
          <Text type="secondary">{record.address.pincode}</Text>
        </div>
      ),
    },
    {
      title: "Gender",
      dataIndex: "gender",
      key: "gender",
      render: (gender: string) => (
        <Tag
          className="gender-tag"
          icon={
            gender === "male" ? (
              <ManOutlined />
            ) : gender === "female" ? (
              <WomanOutlined />
            ) : (
              <UserOutlined />
            )
          }
          color={
            gender === "male"
              ? "blue"
              : gender === "female"
                ? "pink"
                : "default"
          }
        >
          {gender.charAt(0).toUpperCase() + gender.slice(1)}
        </Tag>
      ),
    },
    {
      title: "Status",
      key: "status",
      render: (_, record) => (
        <div className="status-info">
          <Badge
            status={record.verified ? "success" : "warning"}
            text={record.verified ? "Verified" : "Unverified"}
          />
          <Text type="secondary" style={{ fontSize: "11px" }}>
            Registered:{" "}
            {new Date(record.registrationDate).toLocaleDateString("hi-IN")}
          </Text>
        </div>
      ),
    },
    {
      title: "Actions",
      key: "actions",
      align: "center",
      render: (_, record) => (
        <Dropdown
          menu={{ items: actionMenuItems(record) }}
          trigger={["click"]}
          placement="bottomRight"
        >
          <Button type="text" icon={<MoreOutlined />} />
        </Dropdown>
      ),
    },
  ];

  const stats = {
    total: citizens.length,
    verified: citizens.filter((c) => c.verified).length,
    unverified: citizens.filter((c) => !c.verified).length,
    recentRegistrations: citizens.filter(
      (c) =>
        new Date(c.registrationDate) >
        new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    ).length,
  };

  return (
    <div className="citizen-page animate-fade-in" style={{ padding: "24px" }}>
      {/* Header */}
      <div className="page-header animate-slide-up">
        <div className="header-actions">
          <div>
            <Title level={2} style={{ margin: 0 }}>
              नागरिक प्रबंधन • Citizen Management
            </Title>
            <Text type="secondary">
              Manage and verify citizen accounts and information
            </Text>
          </div>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAddCitizen}
            className="animate-scale-in"
          >
            Add Citizen
          </Button>
        </div>

        {/* Stats Cards */}
        <Row gutter={16} className="citizen-stats" style={{ marginBottom: "24px" }}>
          <Col xs={24} sm={6}>
            <Card className="animate-scale-in">
              <Statistic
                title="Total Citizens"
                value={stats.total}
                prefix={<UserOutlined />}
                valueStyle={{ color: "#1890ff" }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={6}>
            <Card className="animate-scale-in" style={{ animationDelay: "0.1s" }}>
              <Statistic
                title="Verified"
                value={stats.verified}
                prefix={<CheckCircleOutlined />}
                valueStyle={{ color: "#52c41a" }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={6}>
            <Card className="animate-scale-in" style={{ animationDelay: "0.2s" }}>
              <Statistic
                title="Unverified"
                value={stats.unverified}
                prefix={<ExclamationCircleOutlined />}
                valueStyle={{ color: "#faad14" }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={6}>
            <Card className="animate-scale-in" style={{ animationDelay: "0.3s" }}>
              <Statistic
                title="Recent (30 days)"
                value={stats.recentRegistrations}
                prefix={<CalendarOutlined />}
                valueStyle={{ color: "#722ed1" }}
              />
            </Card>
          </Col>
        </Row>

        {/* Filters */}
        <Card className="citizen-filters animate-slide-up" style={{ marginBottom: "24px" }}>
          <Row gutter={16} align="middle">
            <Col flex="1">
              <Input.Search
                placeholder="Search by name, email, phone, or Aadhar number..."
                allowClear
                enterButton
                size="large"
                onSearch={handleSearch}
                className="citizen-filters"
              />
            </Col>
            <Col>
              <Select
                value={filterStatus}
                onChange={setFilterStatus}
                className="filter-select"
              >
                <Option value="all">All Citizens</Option>
                <Option value="verified">Verified Only</Option>
                <Option value="unverified">Unverified Only</Option>
              </Select>
            </Col>
            <Col>
              <Button icon={<DownloadOutlined />} className="export-btn">Export</Button>
            </Col>
          </Row>
        </Card>
      </div>

      {/* Citizens Table */}
      <Card className="citizen-table animate-slide-up" style={{ animationDelay: "0.1s" }}>
        <Table
          columns={columns}
          dataSource={filteredCitizens}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} of ${total} citizens`,
          }}
          scroll={{ x: 1000 }}
        />
      </Card>

      {/* Add/Edit Citizen Modal */}
      <Modal
        title={selectedCitizen ? "Edit Citizen" : "Add New Citizen"}
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        onOk={() => form.submit()}
        width={800}
        okText={selectedCitizen ? "Update" : "Add"}
        className="citizen-modal"
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit} className="citizen-modal">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Full Name (पूरा नाम)"
                name="fullName"
                rules={[{ required: true, message: "Please enter full name" }]}
              >
                <Input placeholder="राम प्रकाश शर्मा" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Aadhar Number"
                name="aadharNumber"
                rules={[
                  { required: true, message: "Please enter Aadhar number" },
                  {
                    pattern: /^\d{4}-\d{4}-\d{4}$/,
                    message:
                      "Please enter valid Aadhar format (XXXX-XXXX-XXXX)",
                  },
                ]}
              >
                <Input placeholder="1234-5678-9012" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Email"
                name="email"
                rules={[
                  { required: true, message: "Please enter email" },
                  { type: "email", message: "Please enter valid email" },
                ]}
              >
                <Input placeholder="citizen@email.com" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Phone Number"
                name="phone"
                rules={[
                  { required: true, message: "Please enter phone number" },
                ]}
              >
                <Input placeholder="+91 9876543210" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                label="Date of Birth"
                name="dateOfBirth"
                rules={[
                  { required: true, message: "Please select date of birth" },
                ]}
              >
                <DatePicker style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                label="Gender"
                name="gender"
                rules={[{ required: true, message: "Please select gender" }]}
              >
                <Select>
                  <Option value="male">Male</Option>
                  <Option value="female">Female</Option>
                  <Option value="other">Other</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Alternate Phone" name="alternatePhone">
                <Input placeholder="+91 9876543211" />
              </Form.Item>
            </Col>
          </Row>

          <Divider>Address Information</Divider>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Street Address"
                name="address.street"
                rules={[
                  { required: true, message: "Please enter street address" },
                ]}
              >
                <TextArea rows={2} placeholder="MG Road, Sector 15" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Landmark" name="address.landmark">
                <Input placeholder="Near City Mall" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                label="City"
                name="address.city"
                rules={[{ required: true, message: "Please enter city" }]}
              >
                <Input placeholder="Mumbai" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                label="State"
                name="address.state"
                rules={[{ required: true, message: "Please select state" }]}
              >
                <Select>
                  <Option value="Andhra Pradesh">Andhra Pradesh</Option>
                  <Option value="Arunachal Pradesh">Arunachal Pradesh</Option>
                  <Option value="Assam">Assam</Option>
                  <Option value="Bihar">Bihar</Option>
                  <Option value="Chhattisgarh">Chhattisgarh</Option>
                  <Option value="Delhi">Delhi</Option>
                  <Option value="Goa">Goa</Option>
                  <Option value="Gujarat">Gujarat</Option>
                  <Option value="Haryana">Haryana</Option>
                  <Option value="Himachal Pradesh">Himachal Pradesh</Option>
                  <Option value="Jharkhand">Jharkhand</Option>
                  <Option value="Karnataka">Karnataka</Option>
                  <Option value="Kerala">Kerala</Option>
                  <Option value="Madhya Pradesh">Madhya Pradesh</Option>
                  <Option value="Maharashtra">Maharashtra</Option>
                  <Option value="Manipur">Manipur</Option>
                  <Option value="Meghalaya">Meghalaya</Option>
                  <Option value="Mizoram">Mizoram</Option>
                  <Option value="Nagaland">Nagaland</Option>
                  <Option value="Odisha">Odisha</Option>
                  <Option value="Punjab">Punjab</Option>
                  <Option value="Rajasthan">Rajasthan</Option>
                  <Option value="Sikkim">Sikkim</Option>
                  <Option value="Tamil Nadu">Tamil Nadu</Option>
                  <Option value="Telangana">Telangana</Option>
                  <Option value="Tripura">Tripura</Option>
                  <Option value="Uttar Pradesh">Uttar Pradesh</Option>
                  <Option value="Uttarakhand">Uttarakhand</Option>
                  <Option value="West Bengal">West Bengal</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                label="PIN Code"
                name="address.pincode"
                rules={[{ required: true, message: "Please enter PIN code" }]}
              >
                <Input placeholder="400001" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="District"
                name="address.district"
                rules={[{ required: true, message: "Please enter district" }]}
              >
                <Input placeholder="Mumbai" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Ward" name="address.ward">
                <Input placeholder="Ward 12" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Occupation" name="occupation">
                <Input placeholder="Software Engineer" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Education" name="education">
                <Select>
                  <Option value="Below 10th">Below 10th</Option>
                  <Option value="10th Pass">10th Pass</Option>
                  <Option value="12th Pass">12th Pass</Option>
                  <Option value="Graduate">Graduate</Option>
                  <Option value="Post Graduate">Post Graduate</Option>
                  <Option value="Doctorate">Doctorate</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Divider>Emergency Contact</Divider>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item label="Contact Name" name="emergencyContact.name">
                <Input placeholder="सुनीता शर्मा" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Contact Phone" name="emergencyContact.phone">
                <Input placeholder="+91 9876543212" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                label="Relationship"
                name="emergencyContact.relationship"
              >
                <Select>
                  <Option value="Father">Father</Option>
                  <Option value="Mother">Mother</Option>
                  <Option value="Spouse">Spouse</Option>
                  <Option value="Brother">Brother</Option>
                  <Option value="Sister">Sister</Option>
                  <Option value="Son">Son</Option>
                  <Option value="Daughter">Daughter</Option>
                  <Option value="Friend">Friend</Option>
                  <Option value="Other">Other</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      {/* Citizen Details Drawer */}
      <Drawer
        title="Citizen Details"
        placement="right"
        size="large"
        onClose={() => setIsDetailDrawerVisible(false)}
        open={isDetailDrawerVisible}
        className="citizen-drawer"
      >
        {selectedCitizen && (
          <div>
            <div style={{ textAlign: "center", marginBottom: "24px" }}>
              <Avatar
                size={80}
                icon={<UserOutlined />}
                className="citizen-avatar"
                style={{ marginBottom: "16px" }}
              />
              <Title level={3} style={{ margin: 0 }}>
                {selectedCitizen.fullName}
              </Title>
              <Badge
                status={selectedCitizen.verified ? "success" : "warning"}
                text={
                  selectedCitizen.verified
                    ? "Verified Citizen"
                    : "Unverified Citizen"
                }
              />
            </div>

            <Tabs defaultActiveKey="1">
              <TabPane tab="Personal Information" key="1">
                <Descriptions bordered column={1}>
                  <Descriptions.Item label="Aadhar Number">
                    <Text copyable>{selectedCitizen.aadharNumber}</Text>
                  </Descriptions.Item>
                  <Descriptions.Item label="Email">
                    <Text copyable>{selectedCitizen.email}</Text>
                  </Descriptions.Item>
                  <Descriptions.Item label="Phone">
                    <Text copyable>{selectedCitizen.phone}</Text>
                  </Descriptions.Item>
                  {selectedCitizen.alternatePhone && (
                    <Descriptions.Item label="Alternate Phone">
                      <Text copyable>{selectedCitizen.alternatePhone}</Text>
                    </Descriptions.Item>
                  )}
                  <Descriptions.Item label="Date of Birth">
                    {new Date(selectedCitizen.dateOfBirth).toLocaleDateString(
                      "hi-IN",
                    )}
                  </Descriptions.Item>
                  <Descriptions.Item label="Gender">
                    <Tag
                      icon={
                        selectedCitizen.gender === "male" ? (
                          <ManOutlined />
                        ) : (
                          <WomanOutlined />
                        )
                      }
                    >
                      {selectedCitizen.gender.charAt(0).toUpperCase() +
                        selectedCitizen.gender.slice(1)}
                    </Tag>
                  </Descriptions.Item>
                  {selectedCitizen.occupation && (
                    <Descriptions.Item label="Occupation">
                      {selectedCitizen.occupation}
                    </Descriptions.Item>
                  )}
                  {selectedCitizen.education && (
                    <Descriptions.Item label="Education">
                      {selectedCitizen.education}
                    </Descriptions.Item>
                  )}
                </Descriptions>
              </TabPane>

              <TabPane tab="Address" key="2">
                <Descriptions bordered column={1}>
                  <Descriptions.Item label="Street Address">
                    {selectedCitizen.address.street}
                  </Descriptions.Item>
                  {selectedCitizen.address.landmark && (
                    <Descriptions.Item label="Landmark">
                      {selectedCitizen.address.landmark}
                    </Descriptions.Item>
                  )}
                  <Descriptions.Item label="City">
                    {selectedCitizen.address.city}
                  </Descriptions.Item>
                  <Descriptions.Item label="State">
                    {selectedCitizen.address.state}
                  </Descriptions.Item>
                  <Descriptions.Item label="PIN Code">
                    {selectedCitizen.address.pincode}
                  </Descriptions.Item>
                  <Descriptions.Item label="District">
                    {selectedCitizen.address.district}
                  </Descriptions.Item>
                  {selectedCitizen.address.ward && (
                    <Descriptions.Item label="Ward">
                      {selectedCitizen.address.ward}
                    </Descriptions.Item>
                  )}
                </Descriptions>
              </TabPane>

              <TabPane tab="Emergency Contact" key="3">
                {selectedCitizen.emergencyContact ? (
                  <div className="emergency-contact">
                    <Descriptions bordered column={1}>
                      <Descriptions.Item label="Name">
                        {selectedCitizen.emergencyContact.name}
                      </Descriptions.Item>
                      <Descriptions.Item label="Phone">
                        <Text copyable>
                          {selectedCitizen.emergencyContact.phone}
                        </Text>
                      </Descriptions.Item>
                      <Descriptions.Item label="Relationship">
                        {selectedCitizen.emergencyContact.relationship}
                      </Descriptions.Item>
                    </Descriptions>
                  </div>
                ) : (
                  <Alert
                    message="No emergency contact information available"
                    type="info"
                  />
                )}
              </TabPane>

              <TabPane tab="Account Information" key="4">
                <Descriptions bordered column={1}>
                  <Descriptions.Item label="Registration Date">
                    {new Date(
                      selectedCitizen.registrationDate,
                    ).toLocaleDateString("hi-IN")}
                  </Descriptions.Item>
                  <Descriptions.Item label="Last Login">
                    {selectedCitizen.lastLogin
                      ? new Date(selectedCitizen.lastLogin).toLocaleString(
                          "hi-IN",
                        )
                      : "Never logged in"}
                  </Descriptions.Item>
                  <Descriptions.Item label="Verification Status">
                    <Badge
                      status={selectedCitizen.verified ? "success" : "warning"}
                      text={
                        selectedCitizen.verified ? "Verified" : "Unverified"
                      }
                    />
                  </Descriptions.Item>
                </Descriptions>
              </TabPane>
            </Tabs>

            <div className="drawer-actions">
              <Space>
                <Button
                  type="primary"
                  icon={<EditOutlined />}
                  onClick={() => {
                    setIsDetailDrawerVisible(false);
                    handleEditCitizen(selectedCitizen);
                  }}
                >
                  Edit Citizen
                </Button>
                <Button
                  type={selectedCitizen.verified ? "default" : "primary"}
                  icon={
                    selectedCitizen.verified ? (
                      <CloseCircleOutlined />
                    ) : (
                      <CheckCircleOutlined />
                    )
                  }
                  onClick={() => handleVerifyCitizen(selectedCitizen.id)}
                >
                  {selectedCitizen.verified
                    ? "Mark Unverified"
                    : "Mark Verified"}
                </Button>
              </Space>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default CitizenManagement;
