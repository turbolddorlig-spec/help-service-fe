import React, {useState} from "react";
import {Button, Col, Form, message, Popconfirm, Row, Select, Spin} from "antd";
import {Table} from "antd/lib";
import {currencyFormat, filterOption, getService, postService, renderDate} from "../../common/utils";
import {orderUrls} from "../../common/serviceUrl";
import {MergeCellsOutlined, SearchOutlined} from "@ant-design/icons";

export const GetProductFromDriver = ({userOrderId, driverList}) => {
  const sysRoleMapId = localStorage.getItem("sysRoleMapId");
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const [isChanged, setIsChanged] = useState(false);
  const [driverId, setDriverId] = useState(null);
  const [driverProductList, setDriverProductList] = useState([]);

  const columns = [
    {
      title: "Барааны дугаар",
      dataIndex: "productCode",
      key: "productCode",
    },
    {
      title: "Барааны нэр",
      dataIndex: "productName",
      key: "productName",
    },
    {
      title: "Тоо ширхэг",
      dataIndex: "count",
      key: "count",
    },
    {
      title: "Нийт үнийн дүн",
      dataIndex: "totalAmount",
      key: "totalAmount",
      render: (text) => currencyFormat(text)
    },
    {
      title: "Огноо",
      dataIndex: "createdDate",
      key: "createdDate",
      render: (text) => renderDate(text),
    }
  ];

  const getDriverProductList = (value) => {
    setLoading(true);
    getService(orderUrls.getDriverProductList, {userOrderId, driverId: value.driverId})
      .then((result) => {
        if (result) {
          setIsChanged(false);
          setDriverProductList(result);
        }
      })
      .finally(() => setLoading(false));
  }

  const getProductFromDriver = () => {
    if (isChanged) {
      void message.warning("Хайлт шинэчлэгдсэн байна. Хайх дарна уу!");
      return;
    }
    if (!driverId) {
      void message.warning("Хүргэлтийн ажилтан сонгоно уу!");
      return;
    }
    setLoading(true);
    const formData = new FormData();
    formData.append("userOrderId", userOrderId);
    formData.append("driverId", driverId);
    formData.append("sysRoleMapId", sysRoleMapId);
    formData.append("note", "Бараа хүлээн авсан.");
    postService(orderUrls.getProductFromDriver, formData)
      .then((result) => {
        if (result)
          void message.success("Амжилттай");
      })
      .finally(() => setLoading(false));
  }

  return (
    <Spin spinning={loading}>
      <Form layout="vertical" form={form} onFinish={getDriverProductList}>
        <Row gutter={[16, 0]}>
          <Col span={12}>
            <Form.Item label="Хүргэлтийн ажилтан" name="driverId"
                       rules={[{required: true, message: "Заавал сонгоно уу"}]}>
              <Select
                placeholder="Хүргэлтийн ажилтан сонгоно уу"
                options={driverList}
                allowClear
                showSearch
                filterOption={filterOption}
                onChange={(e) => {
                  setIsChanged(true);
                  setDriverId(e);
                }}
              />
            </Form.Item>
          </Col>
          <Col span={2}>
            <Form.Item label=" ">
              <Button type="primary" ghost icon={<SearchOutlined />} htmlType="submit">Хайх</Button>
            </Form.Item>
          </Col>
          <Col span={10} style={{textAlign: "end"}}>
            <Form.Item label=" ">
              <Popconfirm
                title="Барааг хүлээн авахдаа итгэлтэй байна уу?"
                onConfirm={getProductFromDriver}
              >
                <Button type="primary" icon={<MergeCellsOutlined />}>Бараа хүлээн авах</Button>
              </Popconfirm>
            </Form.Item>
          </Col>
          <Col span={24}>
            <Table rowKey="id" columns={columns} dataSource={driverProductList} />
          </Col>
        </Row>
      </Form>
    </Spin>
  )
}