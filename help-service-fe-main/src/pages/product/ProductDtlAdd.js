import React, {useEffect, useState} from "react";
import {Button, Col, Form, Input, InputNumber, message, Row, Select, Space, Spin} from "antd";
import {activeStatus, activeStatusOptions, filterOption, getService, postServiceWithFile} from "../../common/utils";
import {productUrls} from "../../common/serviceUrl";
import {SaveOutlined} from "@ant-design/icons";
import TextArea from "antd/es/input/TextArea";
import {ProductDtlWarehouseMap} from "./ProductDtlWarehouseMap";
import {FileUpload} from "../../file/FileUpload";
import {ProductImageShow} from "./ProductImageShow";

export const ProductDtlAdd = ({pDtlId, productList}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [fileList, setFileList] = useState([]);
  const [productDtlId, setProductDtlId] = useState(null);
  const [imgList, setImgList] = useState([]);

  const setFormValues = (values) => {
    if (!values) {
      form.resetFields();
      form.setFieldsValue({status: activeStatus.ACTIVE.code});
      return;
    }
    form.setFieldsValue({
      name: values.name,
      productId: values.productId,
      productCode: values.productCode,
      ownCode: values.ownCode,
      code: values.code,
      status: values.status,
      size: values.size,
      price: values.price,
      description: values.description
    });
  }

  const getProductDtlInfo = (prodDtlId) => {
    getService(productUrls.getProductDtlInfo, {productDtlId: prodDtlId})
      .then((result) => {
        if (result) {
          setFormValues(result);
          setImgList(result.imageList)
        }
      })
      .finally(() => setLoading(false));
  }

  const saveProduct = (value) => {
    let product = productList.find(p => p.id === value.productId);
    if (!product) {
      void message.warning('Барааны мэдээлэл олдсонгүй');
      return;
    }
    setLoading(true);
    const formData = new FormData();
    formData.append("id", productDtlId ?? "");
    formData.append("name", value.name);
    formData.append("productId", value.productId);
    formData.append("productCode", product.code);
    formData.append("code", value.ownCode);
    formData.append("ownCode", value.ownCode);
    formData.append("size", value.size);
    formData.append("price", value.price);
    formData.append("description", value.description);
    formData.append("status", value.status);

    if (fileList?.length > 0) {
      fileList.forEach((file) => {
        formData.append("fileList", file.originFileObj, file.name);
      });
    }

    postServiceWithFile(productUrls.saveProductDtl, formData)
      .then((result) => {
        if (!result) {
          setLoading(false);
          return;
        }
        void message.info("Амжилттай хадгаллаа");
        getProductDtlInfo(result.id);
        setProductDtlId(result.id);
        setFileList([]);
      })
      .catch(() => setLoading(false));
  }

  useEffect(() => {
    if (pDtlId) {
      setProductDtlId(pDtlId);
      getProductDtlInfo(pDtlId);
    } else
      setFormValues(null);
  }, []);

  const setProductCode = (productId) => {
    let product = productList.find(p => p.id === productId);
    if (!product) return;
    let dtlCode = form.getFieldsValue().ownCode;
    if (!dtlCode)
      dtlCode = "";
    form.setFieldsValue({productCode: product.code, code: product.code + dtlCode});
  }

  return (
    <Spin spinning={loading}>
      <Form layout="vertical" onFinish={saveProduct} form={form}>
        <Row gutter={[16, 0]}>
          <Col span={24}>
            <Form.Item label="Ангилал" name="productId" rules={[{required: true, message: "Заавал сонгоно уу"}]}>
              <Select
                placeholder="Ангилал сонгоно уу"
                showSearch
                filterOption={filterOption}
                options={productList}
                onChange={(e) => setProductCode(e)}
              />
            </Form.Item>
          </Col>
          {/*<Col span={8}>*/}
          {/*  <Form.Item label="Ангилалын код" name="productCode"*/}
          {/*             rules={[{required: true, message: "Заавал оруулна уу"}]}>*/}
          {/*    <Input placeholder="Ангилалын код" disabled />*/}
          {/*  </Form.Item>*/}
          {/*</Col>*/}
          <Col span={24}>
            <Form.Item label="Барааны код" name="ownCode" rules={[{required: true, message: "Заавал оруулна уу"}]}>
              <Input
                placeholder="Барааны код"
                onChange={(e) => form.setFieldsValue({code: e.target.value})}
              />
            </Form.Item>
          </Col>
          {/*<Col span={8}>*/}
          {/*  <Form.Item label="Барааны бүтэн код" name="code" rules={[{required: true, message: "Заавал оруулна уу"}]}>*/}
          {/*    <Input placeholder="Барааны код" disabled />*/}
          {/*  </Form.Item>*/}
          {/*</Col>*/}
          <Col span={24}>
            <Form.Item label="Нэр" name="name" rules={[{required: true, message: "Заавал оруулна уу"}]}>
              <Input placeholder="Барааны нэр оруулна" />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name='size'
              label='Хэмжээ'
              rules={[{required: true, message: "Хэмжээ заавал оруулна уу"}]}
            >
              <Input />
            </Form.Item>
          </Col>
          <Col>
            <Form.Item
              label="Үнэ"
              name="price"
              rules={[{required: true, message: "Заавал оруулна уу"}]}
              initialValue={0}
            >
              <InputNumber addonAfter="₮" />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item
              label="Төлөв"
              name="status"
              rules={[{required: true, message: "Заавал сонгоно уу"}]}
            >
              <Select options={activeStatusOptions} placeholder="Төлөв сонгоно уу" />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item
              label="Тайлбар" name='description'
              rules={[{required: true, message: "Заавал оруулна уу"}]}
            >
              <TextArea placeholder="Барааны тайлбар оруулна" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Space>
              <FileUpload files={fileList} setFiles={(e) => setFileList(e)} mode="multiple" />
              <ProductImageShow
                productImageList={imgList}
                onSuccess={() => getProductDtlInfo(productDtlId)}
                isHaveAccess={true}
              />
            </Space>
          </Col>
          <Col span={12} style={{textAlign: "end"}}>
            <Form.Item>
              <Button type="primary" icon={<SaveOutlined />} htmlType="submit">Хадгалах</Button>
            </Form.Item>
          </Col>
        </Row>
      </Form>
      <ProductDtlWarehouseMap productDtlId={productDtlId} />
    </Spin>
  )
}