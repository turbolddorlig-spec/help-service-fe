import {ExclamationCircleOutlined, UploadOutlined} from "@ant-design/icons";
import {Button, message, Modal, Upload} from "antd";
import React from "react";

export const FileUpload = ({files, setFiles}) => {

  const handleChange = ({fileList}) => {
    const tmpFileList = fileList.map((f) => {
      return {...f, status: "done"};
    });
    setFiles(tmpFileList);
  };

  const handleRemove = () => {
    const {confirm} = Modal;
    return new Promise((resolve, reject) => {
      confirm({
        title: "Устгахдаа итгэлтэй байна уу?",
        icon: <ExclamationCircleOutlined />,
        maskClosable: true,
        okText: "Тийм",
        cancelText: "Үгүй",
        onOk() {
          resolve();
        },
        onCancel() {
          reject();
        },
      });
    });
  };

  const upload = async (options) => {
    const {onSuccess, onProgress} = options;
    onProgress({percent: 100});
    onSuccess("ok");
  };

  const beforeUpload = (file) => {
    const isLt2M = file.size / 1024 / 1024 < 25;
    if (!isLt2M)
      message.warning("Файл 25mb аас дээш хэмжээтэй байна.");

    return isLt2M;
  };

  return (
    <Upload
      listType="picture"
      accept={".png, .jpeg, image/*"}
      fileList={files}
      multiple="multiple"
      onChange={handleChange}
      onRemove={handleRemove}
      beforeUpload={beforeUpload}
      customRequest={upload}
      height="200px"
    >
      <Button icon={<UploadOutlined />} type="dashed">
        Зураг хавсаргах
      </Button>
    </Upload>
  );
};