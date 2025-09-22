import {Avatar, Row, Spin} from "antd";
import React, {useState} from "react";
import {getService} from "../common/utils";

export const FileShow = ({imgSrc, imgName, type}) => {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);

  const viewFile = () => {
    setLoading(true);
    getService(`file/viewFile`, {imgSrc}, "blob")
      .then((res) => {
        if (res) {
          const urlObj = window.URL.createObjectURL(res);
          setUrl(urlObj);
        }
      })
      .finally(() => setLoading(false));
  };

  React.useEffect(() => {
    if (imgSrc)
      viewFile();
  }, [imgSrc]);

  if (type === "avatar")
    return <Avatar alt={imgName} size="large" src={url} />

  return (
    <Spin spinning={loading}>
      <Row>
        <img alt={imgName} style={{maxHeight: "100px"}} src={url} />
      </Row>
    </Spin>
  );
};