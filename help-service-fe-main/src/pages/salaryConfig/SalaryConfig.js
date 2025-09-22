import {Badge, Button, Col, Flex, Form, message, Modal, Popconfirm, Row, Select, Space, Spin, Tag, Tooltip} from "antd";
import {useEffect, useState} from "react";
import {currencyFormat, getPermissionsByRole, getService, postService, salaryConfigType} from "../../common/utils";
import {salaryConfigUrls, sysRoleUrls} from "../../common/serviceUrl";
import {Table} from "antd/lib";
import {DeleteOutlined, EditOutlined, PlusOutlined, SearchOutlined} from "@ant-design/icons";
import {SalaryConfigAdd} from "./SalaryConfigAdd";

export const SalaryConfig = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const [sysRoleList, setSysRoleList] = useState([]);
  const [salaryConfigList, setSalaryConfigList] = useState([]);

  const [salaryConfigModal, setSalaryConfigModal] = useState(false);
  const [selectedConfigId, setSelectedConfigId] = useState(null);
  const [configTypeList, setConfigTypeList] = useState([]);

  const columns = [
    {
      title: "Хэрэглэгчийн эрх",
      dataIndex: "mainType",
      key: "mainType"
    },
    {
      title: "Тохиргооны төрөл",
      dataIndex: "type",
      key: "type",
      render: (text) => salaryConfigType[text]?.label,
    },
    {
      title: "Хэмжээ",
      dataIndex: "size",
      key: "size",
      render: (_, record) => {
        return (
          <Space>
            <Tag color="magenta">{record.minValue}</Tag>
            <Tag color="green">{record.maxValue}</Tag>
          </Space>
        )
      }
    },
    {
      title: "Эрх / Дүн",
      dataIndex: "amount",
      key: "amount",
      render: (_, record) => {
        return (
          <Flex vertical>
            <Tooltip title="Тухайн тохиргоонд хамаарах эрхийн тоо">
              {record.rightCount > 0 && <Badge status="processing" text={record.rightCount} />}
            </Tooltip>
            <Tooltip title="Тухайн тохиргоонд хамаарах цалингийн хэмжээ">
              {record.amount > 0 && <Badge status="success" text={currencyFormat(record.amount)} />}
            </Tooltip>
          </Flex>
        )
      }
    },
    {
      title: " ",
      dataIndex: "action",
      key: "action",
      align: "center",
      render: (_, record) => {
        return (
          <Space>
            <Button
              icon={<EditOutlined />}
              type="primary"
              ghost
              size="small"
              onClick={() => {
                setSelectedConfigId(record.id);
                setSalaryConfigModal(true);
              }}
            />
            <Popconfirm title="Устгахдаа итгэлтэй байна уу" onConfirm={() => deleteSalaryConfig(record.id)}>
              <Button size="small" icon={<DeleteOutlined />} danger />
            </Popconfirm>
          </Space>
        )
      }
    }
  ];

  const deleteSalaryConfig = (configId) => {
    setLoading(true);
    const formData = new FormData();
    formData.append("configId", configId);
    postService(salaryConfigUrls.deleteSalaryConfig, formData)
      .then((result) => {
        if (result)
          void message.success("Амжилттай");
      })
      .finally(() => form.submit());
  }

  const getSalaryConfigList = (values) => {
    setLoading(true);
    getService(salaryConfigUrls.getSalaryConfigList, values)
      .then((result) => {
        if (result)
          setSalaryConfigList(result);
      })
      .finally(() => setLoading(false));
  }

  const getSysRoleList = () => {
    setLoading(true);
    getService(sysRoleUrls.getSysRoleList, {roleCode: "FOR_SALARY"})
      .then((result) => {
        if (result && result.length > 0) {
          result.map(r => {
            r.label = r.name;
            r.value = r.code;
          });
          setSysRoleList(result);
          form.setFieldsValue({mainType: result[0].value});
          setConfigTypeList(getPermissionsByRole(result[0].value));
          form.submit();
          return;
        }
        setLoading(false);
      });
  }

  useEffect(() => {
    getSysRoleList();
  }, []);

  return (
    <Spin spinning={loading}>
      <Form form={form} layout="vertical" onFinish={getSalaryConfigList}>
        <Row gutter={[16, 0]}>
          <Col span={8}>
            <Form.Item
              label="Хэрэглэгчийн эрх"
              name="mainType"
              rules={[{required: true, message: "Заавал сонгоно уу"}]}
            >
              <Select
                options={sysRoleList}
                placeholder="Эрх сонгоно уу"
                onChange={(e) => {
                  form.setFieldsValue({type: null});
                  setConfigTypeList(getPermissionsByRole(e));
                }}
              />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item label="Тохиргооны төрөл" name="type">
              <Select placeholder="Тохиргооны төрөл сонгоно уу" options={configTypeList} />
            </Form.Item>
          </Col>
          <Col>
            <Form.Item label=" ">
              <Button icon={<SearchOutlined />} type="primary" ghost onClick={form.submit}>Хайх</Button>
            </Form.Item>
          </Col>
          <Col>
            <Form.Item label=" ">
              <Button
                icon={<PlusOutlined />}
                type="primary"
                onClick={() => {
                  setSelectedConfigId(null);
                  setSalaryConfigModal(true);
                }}
              >
                Тохиргоо нэмэх
              </Button>
            </Form.Item>
          </Col>
          <Col span={24}>
            <Table
              rowKey="id"
              size="small"
              dataSource={salaryConfigList}
              columns={columns}
            />
          </Col>
        </Row>
      </Form>
      <Modal
        title="Цалингийн тохиргоо"
        footer={null}
        open={salaryConfigModal}
        destroyOnClose
        onCancel={() => {
          setSalaryConfigModal(false);
          setSelectedConfigId(null);
        }}
      >
        <SalaryConfigAdd
          salaryConfigId={selectedConfigId}
          sysRoleList={sysRoleList}
          onClose={() => {
            setSalaryConfigModal(false);
            setSelectedConfigId(null);
            form.submit();
          }}
        />
      </Modal>
    </Spin>
  );
}