import {
  Button,
  Col,
  Form,
  Input,
  message,
  Modal,
  Row,
  Select,
  Space,
  Spin,
  Switch,
  Tooltip,
} from "antd";
import React, { useEffect, useState } from "react";
import { activeStatusOptions, getService, roleCode } from "../../common/utils";
import {
  FacebookOutlined,
  PlusCircleOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { Table } from "antd/lib";
import { sysRoleUrls } from "../../common/serviceUrl";
import AddUserRoleMap from "./AddUserRoleMap";
import AssignPages from "../operators/AssignPages";

export default function UserRoleMap() {
  const [form] = Form.useForm();
  const loggedRoleCode = localStorage.getItem("selectedRoleCode");
  const [loading, setLoading] = useState(false);
  const [userRoleMapList, setUserRoleMapList] = useState([]);

  const [pageMappingModal, setPageMappingModal] = useState(false);
  const [selectedRoleMappingId, setSelectedRoleMappingId] = useState(null);
  const [selectedOperatorName, setSelectedOperatorName] = useState(null);

  const [addUserRoleMapModal, setAddUserRoleMapModal] = useState(false);

  const [permList, setPermList] = useState([]);
  const [sysRoleList, setSysRoleList] = useState([]);

  const permission = {
    ADMIN: {
      key: roleCode.ADMIN,
      permissions: [
        roleCode.WAREHOUSE_EMP,
        roleCode.MARKETER,
        roleCode.ACCOUNTANT,
        roleCode.DRIVER,
        roleCode.OPERATOR,
        roleCode.SENIOR_OPERATOR,
        roleCode.DELIVERY_MANAGER,
        roleCode.ASSISTANT_ACCOUNTANT,
      ],
    },
    SENIOR_OPERATOR: {
      key: roleCode.SENIOR_OPERATOR,
      permissions: [roleCode.OPERATOR],
    },
  };

  const columns = [
    {
      title: "Эрх",
      dataIndex: ["sysRole", "name"],
      key: ["sysRole", "name"],
    },
    {
      title: "Нэр",
      dataIndex: "name",
      key: "name",
      render: (_, record) => {
        if (!record.user) return "Хэрэглэгч олдсонгүй";
        return record.user.lastname + " " + record.user.firstname;
      },
    },
    {
      title: "Утас",
      dataIndex: ["user", "phone"],
      key: ["user", "phone"],
    },
    {
      title: "Имэйл",
      dataIndex: ["user", "email"],
      key: ["user", "email"],
    },
    {
      title: "Төлөв",
      dataIndex: "status",
      key: "status",
      align: "center",
      render: (_, record) => {
        let isDisabled = true;
        if (permList?.length > 0 && permList?.includes(record.sysRole?.code))
          isDisabled = false;
        return (
          <Switch
            value={record.status === 1}
            disabled={isDisabled}
            onChange={(checked) => changeSysRoleMapStatus(checked, record)}
          />
        );
      },
    },
    {
      title: "",
      dataIndex: "action",
      key: "action",
      render: (_, record) => {
        return (
          <Space>
            {(record.sysRole?.code === roleCode.OPERATOR ||
              record.sysRole?.code === roleCode.ACCOUNTANT) &&
              loggedRoleCode === roleCode.SENIOR_OPERATOR &&
              record.user && (
                <Tooltip title="Page холбох">
                  <Button
                    type="link"
                    icon={<FacebookOutlined />}
                    onClick={() => {
                      if (record.status === 0) {
                        void message.warning("Хэрэглэгчийн эрх идэвхгүй байна");
                        return;
                      }
                      setSelectedRoleMappingId(record.id);
                      setSelectedOperatorName(record.user?.firstname);
                      setPageMappingModal(true);
                    }}
                  />
                </Tooltip>
              )}
          </Space>
        );
      },
    },
  ];

  const getSysRoleMapList = (value) => {
    setLoading(true);
    value.roleCode = loggedRoleCode;
    value.loggedUserId = localStorage.getItem("userId");
    getService(sysRoleUrls.getChildSysRoleMapList, value)
      .then((result) => {
        if (result) setUserRoleMapList(result);
      })
      .finally(() => setLoading(false));
  };

  const changeSysRoleMapStatus = (checked, record) => {
    setLoading(true);
    getService(sysRoleUrls.changeSysRoleMapStatus, {
      sysRoleMapId: record.id,
      status: checked ? 1 : 0,
    })
      .then((result) => {
        if (result) {
          void message.info("Хэрэглэгчийн эрхийн төлөв өөрчлөгдлөө");
          form.submit();
        }
      })
      .finally(() => setLoading(false));
  };

  const getSysRoleList = () => {
    setLoading(true);
    getService(sysRoleUrls.getSysRoleList, { roleCode: loggedRoleCode })
      .then((result) => {
        if (result) {
          result.forEach((r) => {
            r.value = r.id;
            r.label = r.name;
          });
          setSysRoleList(result);
          form.submit();
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (loggedRoleCode) {
      let userPermKey = Object.keys(permission).find(
        (key) => permission[key].key === loggedRoleCode
      );
      if (userPermKey) setPermList(permission[userPermKey].permissions);

      getSysRoleList();
    }
  }, []);

  return (
    <Spin spinning={loading}>
      <Form form={form} onFinish={getSysRoleMapList} layout="vertical">
        <Row gutter={[8, 0]}>
          <Col span={7}>
            <Form.Item label="Хэрэглэгчийн эрх" name="sysRoleId">
              <Select
                placeholder="Эрхийн хайлт"
                options={sysRoleList}
                allowClear
              />
            </Form.Item>
          </Col>
          <Col span={6}>
            <Form.Item label="Хэрэглэгчийн нэр/утас" name="user">
              <Input placeholder="Хэрэглэгчийн хайлт" />
            </Form.Item>
          </Col>
          <Col span={4}>
            <Form.Item label="Төлөв" name="status">
              <Select
                placeholder="Төлөвөөр хайх"
                options={activeStatusOptions}
                allowClear
              />
            </Form.Item>
          </Col>
          <Col>
            <Form.Item label=" ">
              <Button
                icon={<SearchOutlined />}
                type="primary"
                ghost
                htmlType="submit"
              >
                Хайх
              </Button>
            </Form.Item>
          </Col>
          <Col>
            <Form.Item label=" ">
              <Button
                icon={<PlusCircleOutlined />}
                type="primary"
                onClick={() => setAddUserRoleMapModal(true)}
              >
                Эрх холбох
              </Button>
            </Form.Item>
          </Col>
          <Col span={24}>
            <Table rowKey="id" dataSource={userRoleMapList} columns={columns} />
          </Col>
        </Row>
      </Form>
      <Modal
        open={pageMappingModal}
        title="Page холбох"
        footer={null}
        destroyOnClose
        onCancel={() => setPageMappingModal(false)}
      >
        {pageMappingModal && (
          <AssignPages
            selectedRoleMappingId={selectedRoleMappingId}
            operatorName={selectedOperatorName}
          />
        )}
      </Modal>
      <Modal
        open={addUserRoleMapModal}
        title="Хэрэглэгчийн эрх нэмэх"
        destroyOnClose
        footer={null}
        onCancel={() => {
          setAddUserRoleMapModal(false);
          form.submit();
        }}
      >
        <AddUserRoleMap sysRoleList={sysRoleList} />
      </Modal>
    </Spin>
  );
}
