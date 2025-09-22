import {
  Button,
  Checkbox,
  Col,
  DatePicker,
  Flex,
  Form,
  Input,
  InputNumber,
  message,
  Row,
  Select,
  Space,
  Spin,
  Tooltip,
  Typography,
} from "antd";
import { useEffect, useState } from "react";
import {
  getOrderStatusForSelect,
  getService,
  orderStatus,
  rowClassName,
} from "../../common/utils";
import { Table } from "antd/lib";
import {
  ArrowDownOutlined,
  CheckCircleOutlined,
  InfoCircleOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { marketingUrls, productUrls } from "../../common/serviceUrl";
import MarketingProductBoost from "./MarketingProductBoost";

const MarketingProduct = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [productList, setProductList] = useState([]);
  const [productDtlList, setProductDtlList] = useState([]);

  const [beginDate, setBeginDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedOrderStatusList, setSelectedOrderStatusList] = useState("");

  const getIcon = (isRed) => {
    if (isRed === 0) return <CheckCircleOutlined />;

    if (isRed === 1) return <InfoCircleOutlined />;

    return <ArrowDownOutlined />;
  };

  const columns = [
    {
      title: "№",
      dataIndex: "order",
      key: "order",
      width: "50px",
      fixed: "left",
      render: (_, record, ind) => ind + 1,
    },
    {
      title: "Ангилал",
      dataIndex: "product",
      key: "product",
      width: "100px",
      fixed: "left",
      render: (_, record) => record.product?.name,
    },
    {
      title: "Барааны нэр",
      dataIndex: "name",
      key: "name",
      fixed: "left",
      width: "400px",
      render: (_, record) => {
        return (
          <Flex vertical>
            <Typography.Text strong>{record.name}</Typography.Text>
          </Flex>
        );
      },
    },
    {
      title: "Барааны код",
      dataIndex: "code",
      key: "code",
      width: "200px",
      align: "center",
    },
    {
      title: "Үлдэгдэл",
      dataIndex: "count",
      key: "count",
      width: "250px",
      render: (_, record) => {
        return (
          <Flex wrap="wrap">
            {record.productMappingList?.map((p, ind) => (
              <Flex gap="small" key={ind}>
                <span>{p.warehouse?.name}:</span>
                <span>{p.count}ш</span>
              </Flex>
            ))}
          </Flex>
        );
      },
    },
    {
      title: "Нийт зарагдсан тоо",
      dataIndex: "totalSoldCount",
      key: "totalSoldCount",
      width: "150px",
      render: (text) => text + "ш",
    },
    {
      title: "Барааны хамгийн бага гүйлгээтэй page",
      dataIndex: "action",
      key: "action",
      align: "center",
      width: "200px",
      render: (_, record) => {
        return (
          <Space>
            <Tooltip title={record.badBoostedPageName}>
              <InputNumber
                status={
                  record.isRed === 2
                    ? "error"
                    : record.isRed === 1
                    ? "warning"
                    : ""
                }
                style={{
                  width: "100%",
                }}
                value={record.soldPercent}
                suffix="%"
                prefix={getIcon(record.isRed)}
                formatter={(value) =>
                  `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                }
              />
            </Tooltip>
          </Space>
        );
      },
    },
    {
      title: "",
      dataIndex: "action",
      key: "action",
      align: "center",
      width: "50px",
      render: (_, record) => (
        <Tooltip title="Boost эхэлсэн эсэх" placement="topLeft">
          <Checkbox
            defaultChecked={record.boosted === true}
            onChange={(e) => setIsBoostedProduct(record.id, e.target.checked)}
          />
        </Tooltip>
      ),
    },
  ];

  const setIsBoostedProduct = (productDtlId, isBoosted) => {
    setLoading(true);
    getService(marketingUrls.setIsBoostedProduct, { productDtlId, isBoosted })
      .then((result) => {
        if (result) void message.success("Амжилттай");
      })
      .finally(() => setLoading(false));
  };

  const getProductBoostInfo = (values) => {
    setLoading(true);
    values.userOrderStatusList = values.userOrderStatusList.join(",");
    values.beginDate = values.dateRange[0].format("YYYY-MM-DD");
    values.endDate = values.dateRange[1].format("YYYY-MM-DD");
    values.dateRange = null;

    setBeginDate(values.beginDate);
    setEndDate(values.endDate);
    setSelectedOrderStatusList(values.userOrderStatusList);
    getService(marketingUrls.getProductMarketingInfo, values)
      .then((result) => {
        if (result) setProductDtlList(result);
      })
      .finally(() => setLoading(false));
  };

  const getSearchFields = () => {
    setLoading(true);
    getService(productUrls.getProductList, null)
      .then((result) => {
        if (result) setProductList(result);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    getSearchFields();
  }, []);

  const getProductForSelect = () => {
    return productList.map((p) => ({
      value: p.id,
      label: p.name,
    }));
  };

  return (
    <Spin spinning={loading}>
      <Form form={form} layout="vertical" onFinish={getProductBoostInfo}>
        <Row gutter={[16, 0]}>
          <Col span={12}>
            <Form.Item
              label="Хүсэлтийн төлөв"
              name="userOrderStatusList"
              initialValue={[
                orderStatus.SENT.code,
                orderStatus.DELIVERED.code,
                orderStatus.CONFIRMED.code,
              ]}
              rules={[{ required: true, message: "Заавал сонгоно уу" }]}
            >
              <Select
                placeholder="Хүсэлтийн төлөвөөр хайх"
                mode="multiple"
                showSearch
                options={getOrderStatusForSelect()}
              />
            </Form.Item>
          </Col>
          <Col span={6}>
            <Form.Item
              label="Бүүсттэй эсэх"
              name="isBoosted"
              initialValue={0}
              rules={[{ required: true, message: "Заавал сонгоно уу!" }]}
            >
              <Select
                placeholder="Сонгоно уу"
                options={[
                  { label: "Бүгд", value: 0 },
                  { label: "Зөвхөн бүүсттэй", value: 1 },
                ]}
              />
            </Form.Item>
          </Col>
          <Col span={6}>
            <Form.Item label="Ангилал" name="productId">
              <Select
                placeholder="Ангилалаар хайх"
                options={getProductForSelect()}
                allowClear
              />
            </Form.Item>
          </Col>
          <Col>
            <Form.Item
              label="Захиалга баталгаажсан огноо"
              name="dateRange"
              rules={[{ required: true, message: "Заавал сонгоно уу" }]}
            >
              <DatePicker.RangePicker />
            </Form.Item>
          </Col>
          <Col>
            <Form.Item label="Барааны код" name="productDtlCode">
              <Input placeholder="Барааны кодоор хайх" />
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
                Тооцоолох
              </Button>
            </Form.Item>
          </Col>
          <Col span={24}>
            <Table
              rowKey="id"
              size="small"
              dataSource={productDtlList}
              columns={columns}
              rowClassName={rowClassName}
              expandable={{
                expandedRowRender: (record) => (
                  <MarketingProductBoost
                    productDtlId={record.id}
                    selectedOrderStatusList={selectedOrderStatusList}
                    beginDate={beginDate}
                    endDate={endDate}
                  />
                ),
              }}
            />
          </Col>
        </Row>
      </Form>
    </Spin>
  );
};

export default MarketingProduct;
