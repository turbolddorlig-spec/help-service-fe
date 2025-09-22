import React, {useEffect, useState} from "react";
import {Button, Col, Flex, Form, Input, message, Modal, Row, Select, Space, Spin, Switch, theme, Tooltip} from "antd";
import {EditOutlined, PlusOutlined, SearchOutlined} from "@ant-design/icons";
import {Table} from "antd/lib";
import {
  activeStatus,
  activeStatusOptions,
  currencyFormat,
  filterOption,
  getService,
  postService
} from "../../common/utils";
import {productUrls} from "../../common/serviceUrl";
import ProductAdd from "./ProductAdd";
import {ProductDtlAdd} from "./ProductDtlAdd";
import {ProductImageShow} from "./ProductImageShow";

export default function Product() {
  const {token: {textColor}} = theme.useToken();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const [productList, setProductList] = useState([]);
  const [productModal, setProductModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const [productDtlList, setProductDtlList] = useState([]);
  const [productDtlModal, setProductDtlModal] = useState(false);
  const [selectedProductDtlId, setSelectedProductDtlId] = useState(null);

  const [pager, setPager] = React.useState({
    totalElements: 0,
    totalPages: 0,
    page: 0,
    size: 10
  });

  const columns = [
    {
      title: "Ангилал",
      dataIndex: "product",
      key: "product",
      render: (text) => {
        return <><b>{text.code}</b> {text.name}</>
      }
    },
    {
      title: "Барааны дугаар",
      dataIndex: "code",
      key: "code",
    },
    {
      title: "Барааны нэр",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "Хэмжээ",
      dataIndex: "size",
      key: "size",
    },
    {
      title: "Үнэ",
      dataIndex: "price",
      key: "price",
      render: (text) => currencyFormat(text)
    },
    {
      title: "Тайлбар",
      dataIndex: "description",
      key: "description",
    },
    {
      title: "Зураг",
      dataIndex: "imageList",
      key: "imageList",
      render: (imgList) => <ProductImageShow productImageList={imgList} onSuccess={form.submit} isHaveAccess={true} />
    },
    {
      title: "Нийт тоо ширхэг",
      dataIndex: "productMappingList",
      key: "productMappingList",
      render: (countList) => {
        return (
          <Flex gap={8} wrap="wrap">
            {
              countList?.map(c =>
                <Row
                  key={c.id}
                  style={{
                    border: `1px solid ${textColor ?? "#ccc"}`,
                    borderRadius: "32px",
                    paddingLeft: "5px",
                    paddingRight: "7px"
                  }}
                >
                  {c.warehouse?.name} x {c.count}ш
                </Row>
              )
            }
          </Flex>
        );
      }
    },
    {
      title: "Төлөв",
      dataIndex: "status",
      key: "status",
      render: (_, record) => (
        <Switch value={record.status === 1} onChange={(checked) => changeProductDtlStatus(checked, record.id)} />
      )
    },
    {
      title: "Үйлдэл",
      dataIndex: "action",
      key: "action",
      align: "center",
      render: (_, record) => {
        return (
          <Space>
            <Tooltip title="Засах">
              <Button
                size="small"
                icon={<EditOutlined />}
                onClick={() => {
                  setSelectedProductDtlId(record.id);
                  setProductDtlModal(true);
                }}
              />
            </Tooltip>
          </Space>
        );
      }
    },
  ];

  const changeProductDtlStatus = (isActive, productDtlId) => {
    setLoading(true);
    const formData = new FormData();
    formData.append("productDtlId", productDtlId)
    formData.append("status", isActive === true ? 1 : 0);
    postService(productUrls.changeProductDtlStatus, formData)
      .then((result) => {
        if (result) {
          form.submit();
          void message.success("Амжилттай");
        }
      })
      .finally(() => setLoading(false));
  };

  // Үндсэн барааны жагсаалт
  const getProductDtlList = (value) => {
    setLoading(true);
    value.page = pager.page;
    value.size = pager.size;
    getService(productUrls.getProductDtlList, value)
      .then((result) => {
        if (result) {
          setProductDtlList(result.content);
          setPager({
            totalElements: result.totalElements,
            totalPages: result.totalPages,
            size: pager.size,
            page: pager.page,
          });
        }
      })
      .finally(() => setLoading(false));
  }

  // Ангилал
  const getProductList = () => {
    setLoading(true);
    getService(productUrls.getProductList)
      .then((result) => {
        if (!result || result.length === 0)
          return;
        result.forEach(r => {
          r.label = `${r.code} / ${r.name}`;
          r.value = r.id;
        });
        setProductList(result);
        if (selectedProduct?.id)
          setSelectedProduct(result.find(r => r.id === selectedProduct?.id));
        form.submit();
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    getProductList();
  }, []);

  const onChangePage = async (page, pageSize) => {
    pager.size = pageSize;
    pager.page = page - 1;
    await setPager(pager);
    form.submit();
  };

  return (
    <Spin spinning={loading}>
      <Form layout="vertical" onFinish={getProductDtlList} form={form}>
        <Row gutter={[16, 0]}>
          <Col xs={16} sm={18} md={18} lg={12} xl={6} xxl={5}>
            <Form.Item label="Барааны ангилал" name="productId">
              <Select
                showSearch
                allowClear
                filterOption={filterOption}
                placeholder="Ангилал сонгоно уу"
                options={productList}
                onChange={(e) => setSelectedProduct(productList.find(p => p.id === e))}
              />
            </Form.Item>
          </Col>
          <Col>
            <Form.Item label=" ">
              <Tooltip title="Ангилал засах">
                <Button
                  icon={<EditOutlined />}
                  type="primary"
                  ghost
                  onClick={() => {
                    if (!selectedProduct) {
                      void message.warning("Ангилал сонгоно уу");
                      return;
                    }
                    setProductModal(true);
                  }}
                />
              </Tooltip>
            </Form.Item>
          </Col>
          <Col>
            <Form.Item label=" ">
              <Tooltip title="Ангилал нэмэх">
                <Button
                  icon={<PlusOutlined />}
                  type="primary"
                  onClick={() => {
                    setProductModal(true);
                    setSelectedProduct(null);
                    form.setFieldsValue({productId: null});
                  }}
                />
              </Tooltip>
            </Form.Item>
          </Col>
          <Col xs={24} sm={24} md={12} lg={8} xl={5} xxl={5}>
            <Form.Item label="Барааны код/нэр" name="code">
              <Input placeholder="Барааны дугаар эсвэл нэр оруулна уу" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={24} md={12} lg={8} xl={4} xxl={3}>
            <Form.Item label="Төлөв" name="status" initialValue={activeStatus.ACTIVE.code}>
              <Select placeholder="Төлөвөөр хайх" options={activeStatusOptions} allowClear />
            </Form.Item>
          </Col>
          <Col>
            <Form.Item label=" ">
              <Button type="primary" ghost icon={<SearchOutlined />} htmlType="submit">Хайх</Button>
            </Form.Item>
          </Col>
          <Col>
            <Form.Item label=" ">
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => {
                  setSelectedProductDtlId(null);
                  setProductDtlModal(true);
                }}
              >
                Бараа бүртгэх
              </Button>
            </Form.Item>
          </Col>
          <Col span={24}>
            <Table
              rowKey="id"
              columns={columns}
              dataSource={productDtlList}
              pagination={{
                total: pager.totalElements,
                pageSizeOptions: [5, 7],
                showTotal: () => `Нийт: ${pager.totalElements}`,
                onChange: onChangePage,
              }}
            />
          </Col>
        </Row>
      </Form>
      <Modal
        open={productModal}
        title={"Ангилал " + (selectedProduct != null ? " засах " : " нэмэх")}
        footer={null}
        destroyOnClose
        onCancel={() => setProductModal(false)}
      >
        {productModal &&
          <ProductAdd
            product={selectedProduct}
            onSuccess={() => {
              setProductModal(false);
              getProductList();
            }}
          />
        }
      </Modal>
      <Modal
        open={productDtlModal}
        title={"Бараа " + (selectedProductDtlId != null ? " засах " : " нэмэх")}
        footer={null}
        destroyOnClose
        onCancel={() => {
          setProductDtlModal(false);
          form.submit();
        }}
      >
        {productDtlModal &&
          <ProductDtlAdd
            pDtlId={selectedProductDtlId}
            productList={productList}
          />
        }
      </Modal>
    </Spin>
  )
}