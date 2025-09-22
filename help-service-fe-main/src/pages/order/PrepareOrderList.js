import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Button,
  Col,
  Divider,
  Flex,
  Form,
  Input,
  message,
  Popconfirm,
  Row,
  Select,
  Space,
  Spin,
  Typography,
} from "antd";
import {
  currencyFormat,
  filterOption,
  getService,
  orderStatus,
  postService,
  renderDate,
} from "../../common/utils";
import { orderUrls } from "../../common/serviceUrl";
import { Table } from "antd/lib";
import { SearchOutlined } from "@ant-design/icons";
import { useReactToPrint } from "react-to-print";

export default function PrepareOrderList({ driverList }) {
  const [form] = Form.useForm();
  const printCompRef = useRef();
  const [loading, setLoading] = useState(false);

  const [productDtlList, setProductDtlList] = useState([]);
  const [userOrderIdList, setUserOrderIdList] = useState([]);
  const [description, setDescription] = useState("");

  const [selectedDriver, setSelectedDriver] = useState(null);
  const [totalAmount, setTotalAmount] = useState(0);

  const orderStatusSelectValue = [
    { value: orderStatus.CONFIRMED.code, label: orderStatus.CONFIRMED.name },
    { value: orderStatus.PREPARED.code, label: orderStatus.PREPARED.name },
  ];

  const columns = [
    {
      title: "Д/Д",
      dataIndex: "key",
      key: "key",
      render: (_, record, index) => index + 1,
    },
    {
      title: "Барааны код",
      dataIndex: "code",
      key: "code",
    },
    {
      title: "Барааны нэр",
      dataIndex: "name",
      key: "name",
      render: (_, record) => record.name + ": " + record.size,
    },
    {
      title: "Тоо ширхэг",
      dataIndex: "count",
      key: "count",
    },
    {
      title: "Үнэ",
      dataIndex: "price",
      key: "price",
      render: (_, record) => currencyFormat(record.price * record.count),
    },
  ];

  const getPrepareOrderList = (value) => {
    setLoading(true);
    value.orderStatusList = value.orderStatusList.join(",");
    getService(orderUrls.getOrderProductList, value)
      .then((result) => {
        if (result) {
          let tAmount = 0;
          if (result.productDtlList?.length > 0)
            result.productDtlList.forEach(
              (p) => (tAmount += p.price * p.count)
            );

          setTotalAmount(tAmount);
          setUserOrderIdList(result.userOrderIdList);
          setProductDtlList(result.productDtlList);
        }
      })
      .finally(() => setLoading(false));
  };

  const markPreparedUserOrderList = () => {
    if (!userOrderIdList || userOrderIdList.length === 0) {
      void message.warning("Бэлтгэгдэх захиалгын жагсаалт хоосон байна");
      return;
    }
    setLoading(true);
    const formData = new FormData();
    formData.append("userOrderIdList", userOrderIdList);
    formData.append("description", description);
    formData.append("sysRoleMapId", localStorage.getItem("sysRoleMapId"));
    postService(orderUrls.markOrderListPrepared, formData)
      .then((result) => {
        if (result) void message.success("Амжилттай");
      })
      .finally(() => setLoading(false));
  };

  const handlePrint = useReactToPrint({ content: () => printCompRef.current });

  const printProductList = () => {
    if (!userOrderIdList || userOrderIdList.length === 0) {
      void message.warning("Хэвлэх жагсаалт хоосон байна");
      return;
    }
    handlePrint();
  };

  useEffect(() => {
    form.setFieldsValue({
      orderStatusList: orderStatusSelectValue.map((status) => status.value),
    });
  }, []);

  const getTable = (isPrint, pagination) => {
    return (
      <Table
        rowKey="id"
        bordered
        title={() => {
          if (!isPrint) return null;
          return (
            <Flex justify="space-between">
              <>Нийт захиалгын тоо: {userOrderIdList?.length}</>
              <Button onClick={printProductList}>Хэвлэх</Button>
            </Flex>
          );
        }}
        pagination={pagination}
        columns={columns}
        dataSource={productDtlList}
        footer={() => (
          <Row justify="end">
            <Space>
              <b>Нийт үнийн дүн:</b>
              <span>{currencyFormat(totalAmount)}</span>
            </Space>
          </Row>
        )}
      />
    );
  };

  return (
    <Spin spinning={loading}>
      <Form form={form} layout="vertical" onFinish={getPrepareOrderList}>
        <Row gutter={[16, 8]} justify="center">
          <Col span={12}>
            <Form.Item
              name="driverId"
              label="Хүргэлтийн ажилтан"
              rules={[{ required: true, message: "Заавал сонгоно уу" }]}
            >
              <Select
                placeholder="Хүргэлтийн ажилтан сонгоно уу"
                onChange={(e) =>
                  setSelectedDriver(driverList?.find((d) => d.id === e))
                }
                options={driverList}
                showSearch
                filterOption={filterOption}
              />
            </Form.Item>
          </Col>
          <Col span={9}>
            <Form.Item
              name="orderStatusList"
              label="Хүсэлтийн төлөв"
              rules={[{ required: true, message: "Заавал сонгоно уу" }]}
            >
              <Select
                placeholder="Хүсэлтийн төлөв сонгоно уу"
                mode="multiple"
                options={orderStatusSelectValue}
              />
            </Form.Item>
          </Col>
          <Col span={3}>
            <Form.Item label=" ">
              <Button
                type="primary"
                ghost
                icon={<SearchOutlined />}
                onClick={form.submit}
              >
                Хайх
              </Button>
            </Form.Item>
          </Col>
          <Col span={24}>{getTable(true, true)}</Col>
          <Col span={24} style={{ marginTop: "16px" }}>
            <Flex gap={16}>
              <Input
                placeholder="Тайлбар оруулна уу"
                onChange={(e) => setDescription(e.target.value)}
              />
              <Popconfirm
                title="Бүх захиалгыг бэлтгэгдсэнээр тэмдэглэхдээ итгэлтэй байна уу?"
                onConfirm={markPreparedUserOrderList}
              >
                <Button type="primary">Бэлтгэгдсэнээр тэмдэглэх</Button>
              </Popconfirm>
            </Flex>
          </Col>
          <Col span={24}>
            <Alert
              showIcon
              description="Захиалга бэлтгэсний дараа заавал Бэлтгэгдсэнээр тэмдэглэх дарна уу"
            />
          </Col>
          <Divider>Хэвлэгдэх загвар</Divider>
          <Col
            ref={printCompRef}
            span={24}
            style={{ display: "flex", justifyContent: "center" }}
          >
            <Row justify="space-between" gutter={[0, 16]}>
              <Col span={24} style={{ textAlign: "center" }}>
                <Typography.Title level={3}>
                  Хүргэлтийн ажилтанд бараа олгосон баримт
                </Typography.Title>
              </Col>
              <Col>
                <Space>
                  <b>Хүргэлтийн ажилтан</b>
                  <span>{selectedDriver?.userName}</span>
                </Space>
              </Col>
              <Col>
                <span>
                  <b>Хэвлэсэн огноо: </b>
                  {renderDate(new Date())}
                </span>
              </Col>
              <Col span={24}>{getTable(false, false)}</Col>
              <Col span={24}>
                <b>Тэмдэглэл:</b>
              </Col>
              <Col span={24}>
                <span>
                  __________________________________________________________________________________________________________________________________________________________________________________________________________________________________________________________________________________________________________________
                </span>
              </Col>
              <Col span={24} style={{ textAlign: "center" }}>
                <span>
                  <b>Хүлээлгэн өгсөн: </b>__________________________________ /_
                  _ _ _ _ _ _ _ _ _ _ _ _ /
                </span>
              </Col>
              <Col span={24} style={{ textAlign: "center" }}>
                <span>
                  <b>Хүлээн авсан: </b>__________________________________ /_ _ _
                  _ _ _ _ _ _ _ _ _ _ /
                </span>
              </Col>
              <Col span={24} style={{ textAlign: "center" }}>
                <span>
                  <b>Хянаж шалгасан: </b>__________________________________ /_ _
                  _ _ _ _ _ _ _ _ _ _ _ /
                </span>
              </Col>
            </Row>
          </Col>
        </Row>
      </Form>
    </Spin>
  );
}
