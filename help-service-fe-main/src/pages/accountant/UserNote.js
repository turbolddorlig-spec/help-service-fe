import PropTypes from "prop-types";
import {Button, Col, Flex, Input, message, Modal, Popconfirm, Row, Space, Spin, Tooltip} from "antd";
import {DeleteOutlined, PlusOutlined, SaveOutlined} from "@ant-design/icons";
import React, {useEffect} from "react";
import {getService, postService, renderDate} from "../../common/utils";
import {userUrls} from "../../common/serviceUrl";
import {Table} from "antd/lib";
import TextArea from "antd/es/input/TextArea";

export default function UserNote({selectedUser}) {

  const [loading, setLoading] = React.useState(false);
  const [addNoteModal, setAddNoteModal] = React.useState(false);
  const [userNotes, setUserNotes] = React.useState([]);
  const [noteEntry, setNoteEntry] = React.useState(null);
  const [messageApi] = message.useMessage();

  const columns = [
    {
      title: "Тэмдэглэсэн огноо",
      dataIndex: "createdDate",
      key: "createdDate",
      render: (text) => renderDate(text)
    },
    {
      title: "Тэмдэглэл",
      dataIndex: "description",
      key: "description",
    },
    {
      title: "Үйлдэл",
      dataIndex: "action",
      key: "action",
      align: "center",
      render: (_, record) => {
        return (
          <Space>
            <Tooltip title="Тэмдэглэл устгах">
              <Popconfirm
                title="Тэмдэглэл устгахдаа итгэлтэй байна уу?"
                onConfirm={() => deleteNote(record)}
                okText="Тийм"
                cancelText="Үгүй"
              >
                <Button size="small" danger icon={<DeleteOutlined/>}/>
              </Popconfirm>
            </Tooltip>
          </Space>
        );
      }
    },
  ]

  const getUserNotes = () => {
    setLoading(true)
    let userId = selectedUser.id
    getService(userUrls.getUserNotes, {userId})
      .then(result => {
        setUserNotes(result);
      }).finally(() =>
      setLoading(false)
    )
  }

  const saveUserNote = () => {
    setLoading(true)
    let userNote = {
      userId: selectedUser.id,
      description: noteEntry
    }
    postService(userUrls.saveUserNote, userNote)
      .then(() => {
        setAddNoteModal(false);
      }).finally(() => {
        setLoading(false);
        getUserNotes();
      }
    )
  }

  const deleteNote = (userNote) => {
    setLoading(true)
    let noteId = userNote.id;
    getService(userUrls.deleteUserNote, {noteId})
      .then(() => {
        void messageApi.success('Тэмдэглэл устгалаа');
      }).finally(() => {
        setLoading(false);
        getUserNotes();
      }
    )
  }

  const onChangeNote = (e) => {
    setNoteEntry(e.target.value);
  }

  useEffect(() => {
    getUserNotes();
  }, [selectedUser]);

  return (
    <Spin spinning={loading}>
      {
        selectedUser.firstname &&
        <>
          <Row gutter={[8, 16]}>
            <Col span={12}>
              <Input defaultValue={selectedUser.firstname} disabled={true}/>
            </Col>
            <Col span={12}>
              <Flex justify={"flex-end"}>
                <Button icon={<PlusOutlined/>} type={"primary"}
                        onClick={() => {
                          setAddNoteModal(true);
                          setNoteEntry(null);
                        }}>
                  Тэмдэглэл нэмэх
                </Button>
              </Flex>
            </Col>
            <Col span={24}>
              <Table rowKey="id" columns={columns} dataSource={userNotes}/>
            </Col>
          </Row>
          <Modal
            open={addNoteModal}
            title="Тэмдэглэл"
            footer={
              <>
                <Flex justify={"flex-end"}>
                  <Button icon={<SaveOutlined/>} type={'primary'}
                          onClick={saveUserNote}
                  >
                    Хадгалах
                  </Button>
                </Flex>
              </>
            }
            destroyOnClose
            onCancel={() => setAddNoteModal(false)}
            onOk={() => saveUserNote()}
          >
            {
              addNoteModal &&
              <>
                <TextArea rows={4} placeholder="Тэмдэглэл" allowClear
                          onChange={onChangeNote}
                />
              </>
            }
          </Modal>
        </>
      }
    </Spin>
  )

}
UserNote.defaultProps = {
  selectedUser: {},
};
UserNote.propTypes = {
  selectedUser: PropTypes.any,
}