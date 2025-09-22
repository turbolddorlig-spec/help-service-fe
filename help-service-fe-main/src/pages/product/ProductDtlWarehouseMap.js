import React, {useEffect, useState} from "react";
import {Button, Col, Divider, Form, Input, message, Row, Select, Spin, Tooltip} from "antd";
import {filterOption, getService, postService} from "../../common/utils";
import {productUrls} from "../../common/serviceUrl";
import {SaveOutlined} from "@ant-design/icons";

export const ProductDtlWarehouseMap = ({productDtlId}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [warehouseList, setWarehouseList] = useState([]);

  const getProductDtlWarehouseMapping = (warehouseId) => {
    setLoading(true);
    getService(productUrls.getProductDtlWarehouseMapping, {warehouseId, productDtlId})
      .then((result) => {
        form.setFieldsValue({count: result?.count ?? null});
      })
      .finally(() => setLoading(false));
  }

  const saveProductDtlWarehouseMap = (value) => {
    setLoading(true);
    value.productDtlId = productDtlId;
    postService(productUrls.saveProductDtlWarehouseMap, value)
      .then((result) => {
        if (result)
          void message.info("Амжилттай хадгаллаа");
      })
      .finally(() => setLoading(false));
  }

  const getWarehouseList = () => {
    getService(productUrls.getAllActiveWarehouse)
      .then((result) => {
        if (result) {
          result.forEach(r => {
            r.value = r.id;
            r.label = r.name
          });
          setWarehouseList(result);
        }
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    form.resetFields();
    getWarehouseList();
  }, [productDtlId]);

  return (
    <Spin spinning={loading}>
      <Form layout="vertical" onFinish={saveProductDtlWarehouseMap} form={form}>
        <Row gutter={[16, 0]}>
          <Divider style={{padding: "0 10px"}} />
          <Col span={24}>
            <Form.Item label="Агуулах" name="warehouseId" rules={[{required: true, message: "Заавал сонгоно уу"}]}>
              <Select
                placeholder="Агуулах сонгоно уу"
                showSearch
                filterOption={filterOption}
                options={warehouseList}
                onChange={getProductDtlWarehouseMapping}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="Тоо ширхэг" name="count"
                       rules={[{required: true, message: "Заавал оруулна уу"}]}>
              <Input placeholder="Тоо ширхэг оруулна уу" />
            </Form.Item>
          </Col>
          <Col span={12} style={{textAlign: "end"}}>
            <Form.Item label=" ">
              <Tooltip
                title={productDtlId ? "" : "Бараа шинээр нэмж буй тохиолдолд бараагаа хадгалсаны дараа агуулахад бүртгэнэ үү"}>
                <Button
                  type="primary"
                  icon={<SaveOutlined />}
                  htmlType="submit"
                  disabled={!productDtlId}
                >
                  Хадгалах
                </Button>
              </Tooltip>
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Spin>
  )
}