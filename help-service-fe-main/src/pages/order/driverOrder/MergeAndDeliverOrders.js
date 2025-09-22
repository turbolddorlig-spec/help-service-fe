import React, {useEffect, useState} from "react";
import {Button, Col, Form, Input, message, Popconfirm, Row, Spin} from "antd";
import {Table} from "antd/lib";
import {getService, orderStatus, postService} from "../../../common/utils";
import {orderUrls} from "../../../common/serviceUrl";

export default function MergeAndDeliverOrders({onClose}) {
  const [form] = Form.useForm();
  const sysRoleMapId = localStorage.getItem("sysRoleMapId");
  const [loading, setLoading] = useState(false);
  const [orderIdList, setOrderIdList] = useState([]);
  const [productDtlList, setProductDtlList] = useState([]);

  const columns = [
    {
      title: "Барааны код/нэр",
      dataIndex: "productDtlName",
      render: (_, record) => {
        return <><b>{record.code}</b> {record.name}</>;
      }
    },
    {
      title: "Хэмжээ / Тоо.ш",
      dataIndex: "count",
      render: (_, record) => record.size + " / " + record.count + "ш",
    },
  ];

  const markOrdersDelivering = (value) => {
    if (!orderIdList || orderIdList.length === 0) {
      void message.warning("Захиалгын жагсаалт хоосон байна");
      return;
    }
    setLoading(true);
    const formData = new FormData();
    formData.append("sysRoleMapId", sysRoleMapId);
    formData.append("orderIdList", orderIdList.join(","));
    formData.append("note", value.description);
    postService(orderUrls.markOrdersDelivering, formData)
      .then((result) => {
        if (result) {
          void message.success("Амжилттай");
          onClose();
        }
      })
      .finally(() => setLoading(false));
  }

  const getDriverPrepareOrderList = () => {
    setLoading(true);
    getService(orderUrls.getOrderProductList, {driverId: sysRoleMapId, orderStatusList: orderStatus.PREPARED.code})
      .then((result) => {
        if (result) {
          setProductDtlList(result.productDtlList);
          setOrderIdList(result.userOrderIdList);
        }
      }).finally(() => setLoading(false));
  }

  useEffect(() => {
    getDriverPrepareOrderList();
  }, []);

  return (
    <Spin spinning={loading}>
      <Form form={form} onFinish={markOrdersDelivering} layout="vertical">
        <Row gutter={[0, 8]} justify="space-between">
          <Col>
            <b>Нэгтгэх захиалгын тоо:</b>
          </Col>
          <Col>
            {orderIdList?.length}
          </Col>
          <Col span={24}>
            <Table
              rowKey="id"
              dataSource={productDtlList}
              columns={columns}
            />
          </Col>
          <Col span={24}>
            <Form.Item label="Тайлбар /Түүх болж үлдэнэ/" name="description">
              <Input.TextArea placeholder="Нэмэлт тайлбар" />
            </Form.Item>
          </Col>
          <Col span={24} style={{textAlign: "end"}}>
            <Popconfirm title="Итгэлтэй байна уу" onConfirm={form.submit}>
              <Button>
                Захиалгуудыг хүргэх
              </Button>
            </Popconfirm>
          </Col>
        </Row>
      </Form>
    </Spin>
  );
}