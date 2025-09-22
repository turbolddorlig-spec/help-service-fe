import {Avatar, Button, Flex, message, Modal, Popconfirm, Row, Spin, Tooltip} from "antd";
import React, {useState} from "react";
import {FileShow} from "../../file/FileShow";
import {postService} from "../../common/utils";
import {productUrls} from "../../common/serviceUrl";
import noPhoto from '../../common/no-photo.jpg';

export const ProductImageShow = ({productImageList, onSuccess, isHaveAccess}) => {
  const [modal, setModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const deleteProductDtlImg = (productDtlImgId) => {
    setLoading(true);
    const formData = new FormData();
    formData.append("productDtlImgId", productDtlImgId)
    postService(productUrls.deleteProductImg, formData)
      .then((result) => {
        if (result) {
          void message.success("Амжилттай");
          onSuccess();
        }
      })
      .finally(() => setLoading(false));
  }

  if (!productImageList || productImageList.length === 0)
    return <Avatar alt="no photo" src={noPhoto} size="large" />

  return (
    <>
      <Tooltip title={isHaveAccess === true ? "Зураг харах/устгах" : "Зураг харах"}>
        <Row style={{cursor: "pointer", justifyContent: "center"}} onClick={() => setModal(true)}>
          <FileShow imgSrc={productImageList[0].imgSrc} imgName={productImageList[0].name} type="avatar" />
        </Row>
      </Tooltip>
      <Modal
        title="Зургын жагсаалт"
        open={modal}
        onCancel={() => setModal(false)}
        footer={null}
      >
        <Spin spinning={loading}>
          <Flex gap={8}>
            {productImageList?.map(p => {
              return (
                <Flex vertical justify="center" align="center" key={p.id}>
                  <FileShow imgSrc={p.imgSrc} imgName={p.name} type="" />
                  {
                    isHaveAccess === true &&
                    <Popconfirm title="Устгахдаа итгэлтэй байна уу?" onConfirm={() => deleteProductDtlImg(p.id)}>
                      <Button type="text" danger>Устгах</Button>
                    </Popconfirm>
                  }
                </Flex>
              )
            })}
          </Flex>
        </Spin>
      </Modal>
    </>
  );
};