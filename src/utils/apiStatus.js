import toast from "react-hot-toast";

//  Post
export function handlePostStatus(
  response,
  refetch,
  onSuccessMsg = "تمت الإضافة بنجاح"
) {
  if ([200, 201].includes(response.status)) {
    toast.loading(onSuccessMsg);
    if (refetch) refetch();
    return true;
  } else if (response.status === 400) {
    toast("البيانات المدخلة غير صحيحة");
    return false;
  } else if (response.status === 404) {
    toast("العنصر غير موجود");
    return false;
  } else if (response.status === 403) {
    toast("غير مصرح لك بتنفيذ عملية الإضافة");
    return false;
  } else if (response.status === 500) {
    toast("خطأ في الخادم أثناء الإضافة، حاول لاحقاً");
    return false;
  } else {
    toast("حدث خطأ غير متوقع أثناء الإضافة");
    return false;
  }
}

// Update
export function handlePutStatus(
  response,
  refetch,
  onSuccessMsg = "تم التحديث بنجاح"
) {
  if ([200, 201].includes(response.status)) {
    toast.loading(onSuccessMsg);
    if (refetch) refetch();
    return true;
  } else if (response.status === 400) {
    toast("البيانات المدخلة غير صحيحة");
    return false;
  } else if (response.status === 404) {
    toast("العنصر المراد تحديثه غير موجود");
    return false;
  } else if (response.status === 403) {
    toast("غير مصرح لك بتنفيذ عملية التحديث");
    return false;
  } else if (response.status === 500) {
    toast("خطأ في الخادم أثناء التحديث، حاول لاحقاً");
    return false;
  } else {
    toast("حدث خطأ غير متوقع أثناء التحديث");
    return false;
  }
}

// Delete
export function handleDeleteStatus(
  response,
  refetch,
  onSuccessMsg = "تم الحذف بنجاح"
) {
  if ([200, 201, 204].includes(response.status)) {
    toast.loading(onSuccessMsg);
    if (refetch) refetch();
    return true;
  } else if (response.status === 404) {
    toast("العنصر المراد حذفه غير موجود");
    return false;
  } else if (response.status === 403) {
    toast("غير مصرح لك بتنفيذ عملية الحذف");
    return false;
  } else if (response.status === 500) {
    toast("خطأ في الخادم أثناء الحذف، حاول لاحقاً");
    return false;
  } else {
    toast("حدث خطأ غير متوقع أثناء الحذف");
    return false;
  }
}
