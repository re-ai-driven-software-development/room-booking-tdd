# Lịch sử hội thoại thực hành TDD (`room-booking-tdd`)

Tài liệu ghi lại toàn bộ quá trình trao đổi giữa **User** và **AI Assistant (Antigravity)** khi thực hành quy trình **TDD (Red → Green → Refactor)** cho tính năng: *Chỉ cho phép hủy lịch đặt phòng chưa bắt đầu*.

---

## Lượt 1 — TDD Bước 1: Red (Chỉ viết test)
*Thời gian: `2026-12-30 15:03:35 +07:00`*

### User
```text
Mình triển khai tính năng mới theo hướng TDD nhé. Ở bước đầu tiên (Red), bạn chỉ viết test thôi, tuyệt đối chưa chỉnh sửa code trong thư mục src/.

Nghiệp vụ cần bổ sung: hệ thống chỉ cho phép hủy những lịch đặt phòng chưa bắt đầu. Cụ thể có 3 tiêu chí:
1. Lịch chưa tới giờ bắt đầu thì cho phép hủy: trả về HTTP 200 và cập nhật trạng thái thành "Đã hủy".
2. Lịch đã diễn ra trong quá khứ thì từ chối hủy: trả về HTTP 409 và giữ nguyên trạng thái "Đã đặt".
3. Lịch có giờ bắt đầu trùng đúng thời điểm hiện tại cũng từ chối hủy: trả về HTTP 409 và giữ nguyên trạng thái "Đã đặt".

Bạn tạo test trong file tests/cancel.test.js và tận dụng bộ hàm hỗ trợ sẵn có ở tests/helper.js. Lưu ý mỗi tiêu chí cần tối thiểu 1 test case và đặt tên test có kèm số thứ tự tiêu chí để dễ theo dõi.
```

### Assistant
Đã viết bộ test bước **Red (TDD)** tại [cancel.test.js](./tests/cancel.test.js) (sử dụng `startApp` từ [helper.js](./tests/helper.js) với mốc `now = '2030-01-15T10:00'`), hoàn toàn chưa chỉnh sửa [app.js](./src/app.js).

#### Các test đã thêm
- **Tiêu chí 1** (2 test — hiện **PASS**):
  - Lịch chưa bắt đầu trong cùng ngày (`2030-01-15`, `10:01`–`11:00`) → mã `200`, trạng thái thành `"Đã hủy"`.
  - Lịch chưa bắt đầu ở ngày hôm sau (`2030-01-16`, `08:00`–`09:00`) → mã `200`, trạng thái thành `"Đã hủy"`.
- **Tiêu chí 2** (3 test — hiện **FAIL** đúng kỳ vọng TDD, do server đang trả `200` thay vì `409`):
  - Lịch đã qua trong cùng ngày (`2030-01-15`, `08:00`–`09:00`) → kỳ vọng mã `409`, trạng thái giữ `"Đã đặt"`.
  - Lịch đã qua ở ngày hôm trước (`2030-01-14`, `14:00`–`15:00`) → kỳ vọng mã `409`, trạng thái giữ `"Đã đặt"`.
  - Lịch đã qua giờ bắt đầu, đang diễn ra (`2030-01-15`, `09:30`–`10:30`) → kỳ vọng mã `409`, trạng thái giữ `"Đã đặt"`.
- **Tiêu chí 3** (1 test — hiện **FAIL** đúng kỳ vọng TDD):
  - Lịch bắt đầu đúng thời điểm hiện tại (`2030-01-15`, `10:00`–`11:00`) → kỳ vọng mã `409`, trạng thái giữ `"Đã đặt"`.

---

## Lượt 2 — TDD Bước 2: Green (Viết code vừa đủ để test qua)
*Thời gian: `2026-12-30 15:07:06 +07:00`*

### User
```text
Giờ sang bước Green nhé: bạn viết phần xử lý tối thiểu trong source code sao cho toàn bộ test đều pass, giữ nguyên không chỉnh sửa hay xóa bất kỳ file test nào.
Trong trường hợp bạn phát hiện có test nào đang viết sai so với yêu cầu nghiệp vụ ở trên thì dừng lại và chỉ rõ test nào đang mâu thuẫn với tiêu chí nào.
Xong thì chạy npm test để kiểm tra, báo lại kết quả cho mình rồi dừng, khoan hãy commit nhé.
```

### Assistant
Đã cập nhật [app.js](./src/app.js) với kiểm tra tối thiểu trước khi hủy lịch (`` `${booking.date}T${booking.start}` <= now() `` trả về mã `409`), không chỉnh sửa bất kỳ file test nào và chưa commit.

#### Kết quả `npm test`
Toàn bộ **8/8 test đều PASS** (`pass 8`, `fail 0`):
- [booking.test.js](./tests/booking.test.js): 2/2 pass
- [cancel.test.js](./tests/cancel.test.js): 6/6 pass (Tiêu chí 1, 2, 3)

---

## Lượt 3 — TDD Bước 3: Refactor (Tách điều kiện thành hàm rõ nghĩa)
*Thời gian: `2026-12-30 15:08:14 +07:00`*

### User
```text
Bộ test đã xanh hết rồi. Mình chuyển qua bước Refactor để làm sạch đoạn logic vừa viết nhé: bạn tách biểu thức kiểm tra lịch "chưa bắt đầu" ra thành một hàm riêng có tên gọi rõ nghĩa. Lưu ý giữ nguyên hành vi hiện tại và không đụng vào file test.
Sau khi refactor xong, bạn chạy lại npm test, gửi kết quả cho mình rồi dừng lại (chưa commit).
```

### Assistant
Đã tách điều kiện kiểm tra lịch chưa bắt đầu thành hàm `hasNotStarted(booking, currentTime)` tại [app.js](./src/app.js) và sử dụng tại nhánh hủy lịch. Không thay đổi hành vi, không sửa file test và chưa commit.

#### Kết quả `npm test`
Toàn bộ **8/8 test đều PASS** (`pass 8`, `fail 0`):
- [booking.test.js](./tests/booking.test.js): 2/2 pass
- [cancel.test.js](./tests/cancel.test.js): 6/6 pass

---

## Lượt 4 — Khởi tạo lại Git & Tổ chức lịch sử Commit theo workflow TDD
*Thời gian: `2026-12-30 15:10:39 +07:00`*

### User
```text
Giờ bạn xóa thư mục .git cũ đi, khởi tạo lại git mới rồi chia các lần git add và commit tương ứng đúng theo quy trình 3 bước TDD mình vừa làm ở trên nhé.
```

### Assistant *(Hỏi xác nhận cấu trúc commit)*
> **Câu hỏi:** Sau khi xóa `.git` và `git init` lại, bạn muốn cấu trúc lịch sử commit như thế nào?
> - **(Recommended)** 4 commit: 1 commit khởi tạo dự án mẫu gốc + 3 commit TDD (Red → Green → Refactor) để diff từng bước tách biệt
> - 3 commit: Gộp dự án gốc vào commit 1 cùng file test (Red), rồi commit 2 (Green), commit 3 (Refactor)

### User *(Lựa chọn)*
> `(Recommended) 4 commit: 1 commit khởi tạo dự án mẫu gốc + 3 commit TDD (Red → Green → Refactor) để diff từng bước tách biệt`

### Assistant
Đã xóa `.git`, chạy `git init` lại trên nhánh `main` và tạo lịch sử commit sạch theo đúng quy trình TDD **Red → Green → Refactor** (working tree sạch, `npm test` đạt **8/8 PASS**):

1. `68a74b2` — **`chore: khởi tạo dự án mẫu`**
   - Commit dự án gốc: [package.json](./package.json), [app.js](./src/app.js) (bản gốc), [helper.js](./tests/helper.js), [booking.test.js](./tests/booking.test.js).
2. `5e0dee6` — **`test: viết test cho quy tắc chỉ hủy được lịch chưa bắt đầu`** *(Yêu cầu 1 — Red)*
   - Chỉ thêm [cancel.test.js](./tests/cancel.test.js), chưa đụng vào `src/`.
3. `ca99008` — **`feat: chỉ cho phép hủy lịch chưa bắt đầu`** *(Yêu cầu 2 — Green)*
   - Thêm kiểm tra thời gian tối thiểu trong [app.js](./src/app.js) để cả bộ test qua.
4. `4b060bc` — **`refactor: tách điều kiện lịch chưa bắt đầu thành hàm hasNotStarted`** *(Yêu cầu 3 — Refactor)*
   - Tách hàm `hasNotStarted(booking, currentTime)` trong [app.js](./src/app.js), giữ nguyên hành vi và không sửa file test.

---

## Lượt 5 — Gợi ý tên Repository
*Thời gian: `2026-12-30 15:11:35 +07:00`*

### User
```text
Gợi ý giúp mình vài cái tên repository hợp lý cho bài thực hành này để mình tạo repo trên GitHub luôn nhé.
```

### Assistant
Dưới đây là một vài gợi ý ngắn gọn, chuẩn quy ước đặt tên trên GitHub (tùy bạn muốn để tiếng Anh hay tiếng Việt không dấu):

#### Gợi ý tốt nhất (Khuyên dùng)
- **`room-booking-tdd`** — Ngắn gọn, nhìn vào biết ngay nội dung dự án (đặt phòng) và phương pháp thực hành (TDD Red–Green–Refactor).

#### Một số lựa chọn khác
- **Nhấn mạnh thực hành TDD (Tiếng Anh):**
  - `nodejs-tdd-room-booking` — Rõ cả tech stack (`Node.js`), kỹ thuật (`TDD`) và bài toán.
  - `tdd-booking-kata` — Hợp nếu đây là bài tập luyện TDD (coding kata).
- **Đồng bộ tiếng Việt với `package.json` (`demo-dat-phong`):**
  - `demo-dat-phong-tdd` — Sát với tên package hiện tại nhưng làm nổi bật thêm quy trình TDD.
  - `thuc-hanh-tdd-dat-phong` — Rõ mục đích học/demo quy trình commit Red → Green → Refactor.

---

## Lượt 6 — Kết nối Remote & Push lên GitHub
*Thời gian: `2026-12-30 15:15:50 +07:00`*

### User
```text
Bạn trỏ remote về địa chỉ git@github.com:re-ai-driven-software-development/room-booking-tdd.git rồi đẩy code lên nhánh main giúp mình luôn nhé.
```

### Assistant
Đã thêm remote `origin` và push thành công nhánh `main` (đầy đủ 4 commit TDD) lên repository:

- **Remote:** `git@github.com:re-ai-driven-software-development/room-booking-tdd.git`
- **Branch:** `main` → `origin/main` (đã thiết lập tracking upstream)
- **Web URL:** https://github.com/re-ai-driven-software-development/room-booking-tdd

---

## Lượt 7 — Bổ sung file lịch sử chat vào Repository
*Thời gian: `2026-12-30 15:17:33 +07:00`*

### User
```text
Tổng hợp giúp mình một file ghi lại lịch sử trao đổi giữa mình với bạn trong buổi thực hành này vào dự án, sau đó push lên repo luôn nhé.
```

### Assistant
Tạo file [CHAT_HISTORY.md](./CHAT_HISTORY.md) lưu lại toàn bộ nội dung hội thoại, commit (`docs: bổ sung file lịch sử hội thoại thực hành TDD`) và push lên `origin/main`.
