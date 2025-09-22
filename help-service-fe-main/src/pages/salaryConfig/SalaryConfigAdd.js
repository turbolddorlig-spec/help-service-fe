import {Alert, Button, Col, Flex, Form, InputNumber, message, Row, Select, Spin} from "antd";
import {useEffect, useState} from "react";
import {getPermissionsByRole, getService, postService, salaryConfigType} from "../../common/utils";
import {salaryConfigUrls} from "../../common/serviceUrl";
import {CheckCircleOutlined} from "@ant-design/icons";

export const SalaryConfigAdd = ({salaryConfigId, sysRoleList, onClose}) => {
  const configDescription = `<b>asdf</b>`;
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [configTypeList, setConfigTypeList] = useState([]);
  const [selectedType, setSelectedType] = useState(null);

  const getSalaryConfigInfo = () => {
    setLoading(true);
    getService(salaryConfigUrls.getSalaryConfigInfo, {salaryConfigId})
      .then((result) => {
        if (result) {
          setSelectedType(result.type);
          setConfigTypeList(getPermissionsByRole(result.mainType));
          form.setFieldsValue(result);
        }
      })
      .finally(() => setLoading(false));
  }

  const saveSalaryConfigInfo = (values) => {
    setLoading(true);
    values.id = salaryConfigId;
    postService(salaryConfigUrls.saveSalaryConfigInfo, values)
      .then((result) => {
        if (result) {
          void message.success("Амжилттай");
          onClose();
        }
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    if (salaryConfigId)
      getSalaryConfigInfo();
  }, []);

  return (
    <Spin spinning={loading}>
      <Form form={form} layout="vertical" onFinish={saveSalaryConfigInfo}>
        <Row gutter={[8, 0]} justify="end">
          <Col span={24}>
            <Alert
              type="info"
              style={{paddingBottom: "5px", marginBottom: "10px", paddingTop: "10px"}}
              message="Цалингийн тохиргоо хийх санамж"
              description={
                <Flex vertical>
                  <span>
                    <b>1.</b> Тохиргооны төрөл нь цалин тооцоолол үед захиалгын тооноос хамааран цалингийн хэмжээ оруулна уу.
                  </span>
                  <span>
                    <b>2.</b> Жолоочийн буцаах, цуцлах эрхийг тооцохдоо интервалыг тооцоолон олгох эрхийн тоог оруулна.
                  </span>
                  <span>
                    <b>3.</b> Жолоочийн цалингийн тохиргоог оруулахдаа хувь хэмжээнээс хамааран үнийн дүнг оруулна.
                  </span>
                  <span>
                    <b>4.</b> Тохиргоонуудын доод болон дээд хэмжээ нь адилхан төрөлтэй тохиргоотой <b>давхардаж болохгүйг</b> анхаарна уу.
                  </span>
                </Flex>
              }
            />
          </Col>
          <Col span={24}>
            <Form.Item
              label="Хэрэглэгчийн эрх"
              name="mainType"
              rules={[{required: true, message: "Заавал сонгоно уу"}]}
            >
              <Select
                options={sysRoleList}
                placeholder="Эрх сонгоно уу"
                onChange={(e) => {
                  form.setFieldsValue({type: null});
                  setConfigTypeList(getPermissionsByRole(e));
                }}
              />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item
              label="Тохиргооны төрөл"
              name="type"
              rules={[{required: true, message: "Заавал сонгоно уу"}]}
            >
              <Select
                placeholder="Тохиргооны төрөл сонгоно уу"
                options={configTypeList}
                onChange={(e) => setSelectedType(e)}
              />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item label="Доод хэмжээ" name="minValue">
              <InputNumber style={{width: "100%"}} />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item label="Дээд хэмжээ" name="maxValue">
              <InputNumber style={{width: "100%"}} />
            </Form.Item>
          </Col>
          <Col span={8}>
            {
              selectedType === salaryConfigType.SALARY.value ?
                <Form.Item
                  label="Цалингийн хэмжээ"
                  name="amount"
                  rules={[{required: true, message: "Заавал оруулна уу"}]}
                >
                  <InputNumber style={{width: "100%"}} />
                </Form.Item> :
                <Form.Item
                  label="Эрхийн тоо"
                  name="rightCount"
                  rules={[{required: true, message: "Заавал оруулна уу"}]}
                >
                  <InputNumber style={{width: "100%"}} />
                </Form.Item>
            }
          </Col>
          <Col>
            <Button icon={<CheckCircleOutlined />} type="primary" ghost onClick={form.submit}>Хадгалах</Button>
          </Col>
        </Row>
      </Form>
    </Spin>
  );
}