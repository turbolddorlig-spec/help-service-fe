import React, {useEffect, useState} from "react";
import {Button, Col, Form, Input, Modal, Row, Spin} from "antd";
import {EditOutlined, SearchOutlined} from "@ant-design/icons";
import {getService} from "../../common/utils";
import {userUrls} from "../../common/serviceUrl";
import {Table} from "antd/lib";
import UserNote from "./UserNote";

export default function UserNoteList() {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [userList, setUserList] = useState([]);
  const [userNoteModal, setUserNoteModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const columns = [
    {
      title: "Овог",
      dataIndex: "lastname",
      key: "lastname",
    },
    {
      title: "Нэр",
      dataIndex: "firstname",
      key: "firstname",
    },
    {
      title: "Утас",
      dataIndex: "phone",
      key: "phone",
    },
    {
      title: "Үйлдэл",
      dataIndex: "action",
      key: "action",
      align: "center",
      render: (_, record) => {
        return (
          <Button
            type="primary"
            icon={<EditOutlined />}
            ghost
            onClick={() => {
              setSelectedUser(record);
              setUserNoteModal(true);
            }}
          >
            Тэмдэглэл
          </Button>
        );
      }
    },
  ];

  const getUserList = (value) => {
    setLoading(true);
    getService(userUrls.getActiveUsers, {userInfo: value.phoneOrName})
      .then(result => {
        if (result)
          setUserList(result)
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    form.submit();
  }, []);

  return (
    <Spin spinning={loading}>
      <Form layout="horizontal" onFinish={getUserList} form={form}>
        <Row gutter={[16, 0]}>
          <Col span={10}>
            <Form.Item label="Утас эсвэл нэр" name="phoneOrName">
              <Input placeholder="Утас эсвэл нэрээр хайх" />
            </Form.Item>
          </Col>
          <Col>
            <Button icon={<SearchOutlined />} type="primary" ghost htmlType="submit">Хайх</Button>
          </Col>
          <Col span={24}>
            <Table rowKey="id" columns={columns} dataSource={userList} />
          </Col>
        </Row>
      </Form>
      <Modal
        width={800}
        open={userNoteModal}
        title="Тэмдэглэл нэмэх"
        footer={null}
        destroyOnClose
        onCancel={() => setUserNoteModal(false)}
      >
        {
          userNoteModal &&
          <UserNote selectedUser={selectedUser} />
        }
      </Modal>
    </Spin>
  )
}