import React, {useEffect, useState} from "react";
import {Col, Row, Space, Spin} from "antd";
import {Table} from "antd/lib";
import {getOrderStatusBadge, getService, renderDate} from "../../common/utils";
import {orderUrls} from "../../common/serviceUrl";
import {PhoneOutlined} from "@ant-design/icons";

export default function OrderAction({userOrderId}) {
  const [loading, setLoading] = useState(false);
  const [orderActionList, setOrderActionList] = useState([]);

  const columns = [
    {
      title: "Захиалгын дугаар",
      dataIndex: "orderNo",
      key: "orderNo",
      render: (text) => {
        return <Space><PhoneOutlined /><span>{text}</span></Space>
      }
    },
    {
      title: "Хэрэглэгч",
      dataIndex: "user",
      key: "user",
      render: (_, record) => record.roleName + ": " + record.username
    },
    {
      title: "Төлөв",
      dataIndex: "status",
      key: "status",
      render: (text) => getOrderStatusBadge(text)
    },
    {
      title: "Огноо",
      dataIndex: "createdDate",
      key: "createdDate",
      render: (text) => renderDate(text),
    },
    {
      title: "Тайлбар",
      dataIndex: "description",
      key: "description",
    }
  ];

  const getOrderActionList = () => {
    setLoading(true);
    getService(orderUrls.getOrderActionList, {userOrderId})
      .then((result) => {
        if (result)
          setOrderActionList(result);
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    getOrderActionList();
  }, []);

  return (
    <Spin spinning={loading}>
      <Row>
        <Col span={24}>
          <Table rowKey="id" columns={columns} dataSource={orderActionList} />
        </Col>
      </Row>
    </Spin>
  )
}