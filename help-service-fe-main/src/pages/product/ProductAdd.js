import React, {useEffect, useState} from "react";
import {Alert, Button, Col, Form, Input, message, Row, Spin} from "antd";
import {activeStatus, postService} from "../../common/utils";
import {productUrls} from "../../common/serviceUrl";
import {SaveOutlined} from "@ant-design/icons";

export default function ProductAdd({product, onSuccess}) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const setFormInfo = () => {
    if (!product || !product.id) {
      form.resetFields();
      form.setFieldsValue({status: activeStatus.ACTIVE.code});
      return;
    }
    form.setFieldsValue({name: product.name, code: product.code});
  }

  const saveProduct = (value) => {
    setLoading(true);
    value.id = product?.id ?? null;
    postService(productUrls.saveProduct, value)
      .then((result) => {
        if (!result)
          return;
        void message.info("Амжилттай хадгаллаа");
        onSuccess();
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    setFormInfo();
  }, []);

  return (
    <Spin spinning={loading}>
      <Form layout="vertical" onFinish={saveProduct} form={form}>
        <Row gutter={[16, 8]}>
          {/*<Col span={24}>*/}
          {/*  <Alert*/}
          {/*    description="Ангилал шинэчлэгдсэн тохиолдолд доторх бараануудын код дагаж солигдохыг анхаарна уу"*/}
          {/*    showIcon*/}
          {/*  />*/}
          {/*</Col>*/}
          <Col span={24}>
            <Form.Item label="Ангиллын нэр" name='name' rules={[{required: true, message: "Заавал оруулна уу"}]}>
              <Input placeholder="Ангиллын нэр оруулна" />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item
              label="Ангиллын код"
              name='code'
              rules={[{required: true, message: "Заавал оруулна уу"}]}
            >
              <Input placeholder="Ангиллын код оруулна" />
            </Form.Item>
          </Col>
          <Col span={24} style={{textAlign: "end"}}>
            <Button type="primary" icon={<SaveOutlined />} htmlType="submit">Хадгалах</Button>
          </Col>
        </Row>
      </Form>
    </Spin>
  )
}