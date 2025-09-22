import React, {useEffect, useState} from "react";
import {getService, postService} from "../../common/utils";
import {pageUrls} from "../../common/serviceUrl";
import {Button, Checkbox, Col, Form, Input, message, Row, Spin} from "antd";
import {PlusOutlined} from "@ant-design/icons";

export default function AssignPages({selectedRoleMappingId, operatorName}) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [pageList, setPageList] = useState([]);
  const [connectPageIdList, setConnectPageIdList] = useState([]);

  const getOperatorAssignedPages = () => {
    setLoading(true);
    getService(pageUrls.getOperatorAssignedPages, {selectedRoleMappingId})
      .then((result) => {
        if (result) {
          result.pageList?.map((p) => {
            p.label = p.name;
            p.value = p.id;
            return p;
          });
          setPageList(result.pageList);
          setConnectPageIdList(result.sysPageMapList?.map((p) => p.pageId));
        }
      })
      .finally(() => setLoading(false));
  };

  const savePageMapping = (value) => {
    if (!connectPageIdList || connectPageIdList.length === 0) {
      void message.warning("Page сонгоно уу!");
      return;
    }
    setLoading(true);
    const formData = new FormData();
    formData.append("sysRoleMapId", selectedRoleMappingId);
    formData.append("sysPageIdList", connectPageIdList.join(","));

    postService(pageUrls.savePageMapping, formData)
      .then((result) => {
        if (result) void message.info("Амжилттай хадгаллаа");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    getOperatorAssignedPages();
  }, [selectedRoleMappingId]);

  const onChange = (e, pageId) => {
    let updatedList;

    if (e.target.checked) {
      updatedList = [...connectPageIdList, pageId]; // Add the selected page
    } else {
      updatedList = connectPageIdList.filter((id) => id !== pageId); // Remove the unselected page
    }

    setConnectPageIdList(updatedList);
  };

  return (
    <Spin spinning={loading}>
      <Form layout="vertical" onFinish={savePageMapping} form={form}>
        <Row>
          <Col span={24}>
            <Form.Item
              label="Хариуцах ажилтан"
              name="operatorName"
              rules={[{required: true, message: "Заавал сонгоно уу"}]}
              initialValue={operatorName}
            >
              <Input disabled />
            </Form.Item>
          </Col>
          <>
            {pageList?.map((p, ind) => (
              <Col span={24} key={ind} style={{paddingBottom: "10px"}}>
                <Row justify="space-between">
                  <Col span={11} style={{textAlign: "right", fontFamily: "serif"}}>
                    {p.label}:
                  </Col>
                  <Col span={11}>
                    <Checkbox
                      onChange={(e) => onChange(e, p.id)}
                      checked={connectPageIdList.includes(p.id)}
                    >
                      Идэвхтэй
                    </Checkbox>
                  </Col>
                </Row>
              </Col>
            ))}
          </>
          <Col span={24} style={{textAlign: "end"}}>
            <Button type="primary" style={{width: "100%"}} icon={<PlusOutlined />} htmlType="submit">
              Хадгалах
            </Button>
          </Col>
        </Row>
      </Form>
    </Spin>
  );
}
