import React, {useState} from "react";
import {postService} from "../../common/utils";
import {sysRoleUrls} from "../../common/serviceUrl";
import {Button, Col, Form, message, Modal, Row, Select, Spin, Tooltip} from "antd";
import {CheckCircleOutlined, EditOutlined, PlusOutlined} from "@ant-design/icons";
import {SelectUser} from "./SelectUser";
import AddUser from "./AddUser";

export default function AddUserRoleMap({sysRoleList}) {
  const [form, saveSysRoleMapForm] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const [addUserModal, setAddUserModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const saveSysRolMap = (value) => {
    if (!selectedUser) {
      void message.warning("Хэрэглэгч сонгоно уу")
      return;
    }
    setLoading(true);
    value.userId = selectedUser.value;
    value.status = 1;
    value.createdBy = localStorage.getItem("sysRoleMapId");
    postService(sysRoleUrls.saveSysRoleMap, value)
      .then((result) => {
        if (result) {
          void message.success("Амжилттай");
          form.setFieldsValue({});
        }
      })
      .finally(() => setLoading(false));
  }

  return (
    <Spin spinning={loading}>
      <Form layout="vertical" onFinish={saveSysRolMap} form={saveSysRoleMapForm}>
        <Row justify="space-between" gutter={[8, 0]}>
          <Col span={20}>
            <Form.Item label="Хэрэглэгч" name="userId">
              <SelectUser value={selectedUser} setSelectedValue={(e) => setSelectedUser(e)} />
            </Form.Item>
          </Col>
          <Col span={2}>
            <Form.Item label=" ">
              <Tooltip title="Хэрэглэгч засах">
                <Button
                  icon={<EditOutlined />}
                  type="primary"
                  ghost
                  onClick={() => setAddUserModal(true)}
                  disabled={!selectedUser}
                />
              </Tooltip>
            </Form.Item>
          </Col>
          <Col span={2}>
            <Form.Item label=" ">
              <Tooltip title="Хэрэглэгч нэмэх">
                <Button
                  icon={<PlusOutlined />}
                  type="primary"
                  onClick={() => {
                    setAddUserModal(true);
                    setSelectedUser(null);
                  }}
                />
              </Tooltip>
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item
              label="Хэрэглэгчийн эрх"
              rules={[{required: true, message: "Заавал сонгоно уу"}]}
              name="roleId"
            >
              <Select placeholder="Хэрэглэгчийн эрх сонгоно уу" options={sysRoleList} />
            </Form.Item>
          </Col>
          <Col span={24} style={{textAlign: "end"}}>
            <Button type="primary" icon={<CheckCircleOutlined />} htmlType="submit">
              Хадгалах
            </Button>
          </Col>
        </Row>
      </Form>
      <Modal
        open={addUserModal}
        title={selectedUser ? "Хэрэглэгч засах" : "Хэрэглэгч бүртгэх"}
        footer={null}
        destroyOnClose
        onCancel={() => setAddUserModal(false)}
      >
        <AddUser userId={selectedUser?.value} onClose={() => setAddUserModal(false)} />
      </Modal>
    </Spin>
  )
}