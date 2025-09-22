import {
  Button,
  Col,
  InputNumber,
  message,
  Popconfirm,
  Row,
  Space,
  Spin,
  Switch,
} from "antd";
import { useEffect, useState } from "react";
import { activeStatus, getService, postService } from "../../common/utils";
import { marketingUrls } from "../../common/serviceUrl";
import { AccountBookOutlined } from "@ant-design/icons";
import { Table } from "antd/lib";

const MarketingProductBoost = ({
  productDtlId,
  selectedOrderStatusList,
  beginDate,
  endDate,
}) => {
  const [loading, setLoading] = useState(false);
  const [productBoostList, setProductBoostList] = useState([]);

  const columns = [
    {
      title: "Page-ийн нэр",
      dataIndex: "pageName",
      key: "pageName",
    },
    {
      title: "Зарагдах ёстой тоо ширхэг",
      dataIndex: "averageSalesCount",
      key: "averageSalesCount",
      align: "center",
    },
    {
      title: "Хайлт хийсэн хугацаанд зарагдсан тоо",
      dataIndex: "soldCount",
      key: "soldCount",
      align: "center",
      render: (text) => text ?? 0,
    },
    {
      title: "Үйлдэл",
      dataIndex: "action",
      key: "action",
      align: "center",
      render: (_, record) => {
        let averageCount = record.averageSalesCount ?? 0;
        return (
          <Space>
            <Switch
              checkedChildren="Идэвхтэй"
              unCheckedChildren="Идэвхгүй"
              defaultChecked={record.status === activeStatus.ACTIVE.code}
              onChange={(e) =>
                saveProductBoostInfo(
                  record.pageId,
                  averageCount,
                  e === true ? 1 : 0
                )
              }
            />
            <Popconfirm
              title="Өдөрт зарагдах ёстой тоог оруулна уу"
              description={
                <InputNumber
                  value={averageCount}
                  onChange={(e) => (averageCount = e)}
                />
              }
              cancelButtonProps={null}
              onCancel={() => (averageCount = record.averageSalesCount ?? 0)}
              onConfirm={() =>
                saveProductBoostInfo(
                  record.pageId,
                  averageCount,
                  record.status ?? activeStatus.ACTIVE.code
                )
              }
            >
              <Button type="primary" ghost icon={<AccountBookOutlined />}>
                Зарагдах тоог өөрчлөх
              </Button>
            </Popconfirm>
          </Space>
        );
      },
    },
  ];

  const getProductDtlBoostInfo = () => {
    setLoading(true);
    getService(marketingUrls.getProductDtlBoostInfo, {
      productDtlId,
      userOrderStatusList: selectedOrderStatusList,
      beginDate,
      endDate,
    })
      .then((result) => {
        if (result) setProductBoostList(result);
      })
      .finally(() => setLoading(false));
  };

  const saveProductBoostInfo = (pageId, averageSalesCount, status) => {
    setLoading(true);
    postService(marketingUrls.setProductAverageSalesCount, {
      productDtlId,
      pageId,
      averageSalesCount,
      status,
    }).then((result) => {
      if (result) {
        void message.success("Амжилттай");
        getProductDtlBoostInfo();
        return;
      }
      setLoading(false);
    });
  };

  useEffect(() => {
    getProductDtlBoostInfo();
  }, []);

  return (
    <Spin spinning={loading}>
      <Row>
        <Col span={24}>
          <Table
            rowKey="pageId"
            columns={columns}
            dataSource={productBoostList}
            pagination={false}
          />
        </Col>
      </Row>
    </Spin>
  );
};

export default MarketingProductBoost;
