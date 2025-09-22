import {Button, Col, Form, Input, Modal, Row, Spin, Tooltip} from "antd";
import React, {useEffect, useState} from "react";
import {Table} from "antd/lib";
import {getService} from "../../common/utils";
import {fbPageUrls} from "./ServiceUrl";
import {EditOutlined, PlusOutlined, SearchOutlined} from "@ant-design/icons";
import PageAdd from "./PageAdd";

export default function PageList() {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [fbPages, setFbPages] = useState([]);

  const [visible, setVisible] = useState(false);
  const [pageId, setPageId] = useState(null);

  const column = [
    {
      title: "Нэр",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "Код",
      dataIndex: "code",
      key: "code",
    },
    {
      title: "Үйлдэл",
      dataIndex: "id",
      key: "id",
      align: "center",
      render: (text) => {
        return (
          <Tooltip title="Засах">
            <Button
              size="small"
              icon={<EditOutlined />}
              onClick={() => {
                setPageId(text);
                setVisible(true);
              }}
            />
          </Tooltip>
        )
      }
    },
  ]

  const getPages = (value) => {
    setLoading(true);
    getService(fbPageUrls.getFbPageList, value)
      .then((result) => {
        if (result)
          setFbPages(result);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    form.submit();
  }, []);

  return (
    <Spin spinning={loading}>
      <Form form={form} layout="vertical" onFinish={getPages}>
        <Row gutter={[16, 0]}>
          <Col span={6}>
            <Form.Item name="name" label="Page хайх">
              <Input placeholder="Нэр оруулна уу" />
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
                  setVisible(true);
                  setPageId(null);
                }}
              >
                Хуудас нэмэх
              </Button>
            </Form.Item>
          </Col>
          <Col span={24}>
            <Table
              size="small"
              rowKey="id"
              columns={column}
              dataSource={fbPages}
            />
          </Col>
        </Row>
      </Form>
      <Modal
        open={visible}
        title={pageId ? "Засах" : "Нэмэх"}
        footer={null}
        destroyOnClose
        onCancel={() => setVisible(false)}
      >
        <PageAdd
          id={pageId}
          onClose={() => {
            setVisible(false);
            form.submit();
          }}
        />
      </Modal>
    </Spin>
  )
}