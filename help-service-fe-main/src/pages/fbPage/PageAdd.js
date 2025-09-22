import {Button, Col, Form, Input, message, Row, Spin} from "antd";
import React, {useEffect, useState} from "react";
import {getService, postService} from "../../common/utils";
import {fbPageUrls} from "./ServiceUrl";

export default function PageAdd({id, onClose}) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const getPage = () => {
    setLoading(true);
    getService(fbPageUrls.getFbPage, {id: id})
      .then((result) => {
        if (result) {
          form.setFieldsValue({
            name: result.name,
            shopId: result.shopId,
            code: result.code,
          });
        }
      })
      .catch((err) => message.warning(err))
      .finally(() => setLoading(false));
  };

  const onFinish = (value) => {
    setLoading(true);
    value.status = 1;
    value.id = id ?? "";
    value.sysRoleMapId = localStorage.getItem("sysRoleMapId");
    postService(fbPageUrls.setFbPage, value)
      .then((result) => {
        if (result)
          onClose();
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (id)
      getPage();
  }, []);

  return (
    <Spin spinning={loading}>
          <Form form={form} layout="vertical" onFinish={onFinish}>
            <Row>
              <Col span={24}>
                <Form.Item
                  name="name"
                  label="Нэр"
                  rules={[{required: true, message: "Заавал нэр оруулна уу"}]}
                >
                  <Input placeholder="Нэр оруулна уу" />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item
                  name="code"
                  label="Код"
                  rules={[{required: true, message: "Заавал код оруулна уу"}]}
                >
                  <Input placeholder="Код оруулна уу" />
                </Form.Item>
              </Col>
              <Col span={24} style={{textAlign: "right"}}>
                <Form.Item>
                  <Button type="primary" htmlType="submit">Хадгалах</Button>
                </Form.Item>
              </Col>
            </Row>
          </Form>
    </Spin>
  )
}