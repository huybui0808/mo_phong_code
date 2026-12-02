# Bàn học Code — Mô phỏng trực quan

> Học cấu trúc dữ liệu và thuật toán bằng cách nhìn thấy từng bước chương trình chạy.

[🌐 Mở bản trực tuyến](https://huybui0808.github.io/mo_phong_code/) · [📦 Xem mã nguồn](https://github.com/huybui0808/mo_phong_code)

## Giới thiệu

**Bàn học Code** là website học tập tương tác với 83 bài mô phỏng mẫu. Mỗi bước nối trạng thái của mô hình, giá trị biến, giải thích và dòng mã nguồn đang được minh họa để người học có thể theo dõi luồng thuật toán.

Ứng dụng tập trung vào việc học qua ví dụ và trace dựng sẵn. Đây không phải trình biên dịch C++ tổng quát và không chạy tùy ý mã do người dùng nhập.

## Tính năng

- Thư viện 83 bài về vòng lặp, sắp xếp, tìm kiếm, mảng, đệ quy, cấu trúc dữ liệu, đồ thị và quy hoạch động.
- Điều khiển mô phỏng bằng phát, tạm dừng, lùi, tiến, đặt lại, chọn bước và chỉnh tốc độ.
- Theo dõi mô hình, biến và dòng lệnh tương ứng với từng bước.
- Chuyển giữa phần mã C++ và Python trong các bài có hỗ trợ.
- Thay dữ liệu ở các bài cho phép nhập; dữ liệu được kiểm tra trước khi áp dụng.
- So sánh trực quan một số thuật toán sắp xếp trên cùng dữ liệu.
- Luyện viết C++ và chọn giao diện cho khung mã.

## Bắt đầu nhanh

Mở [bản chạy trực tuyến](https://huybui0808.github.io/mo_phong_code/), chọn **Mô phỏng** hoặc **Thư viện bài**, rồi chọn bài muốn học. Dùng các nút điều khiển để xem từng bước và đối chiếu với trạng thái, biến cùng dòng mã.

## Chạy trên máy

Ứng dụng dùng HTML, CSS và JavaScript tĩnh; không cần `npm install` hay bước build.

```bash
git clone https://github.com/huybui0808/mo_phong_code.git
cd mo_phong_code
python -m http.server 8000
```

Mở <http://localhost:8000> trong trình duyệt. Trên Windows, có thể dùng `py -m http.server 8000` nếu lệnh `python` không có sẵn.

## Cách dùng

1. Chọn một bài trong phần mô phỏng hoặc thư viện.
2. Bấm **Phát**, **Lùi**, **Tiếp** hoặc chọn một mốc trên dòng thời gian.
3. Quan sát phần tử đang xét, các biến và dòng mã được làm nổi bật.
4. Với bài hỗ trợ dữ liệu tùy chỉnh, nhập dữ liệu hợp lệ rồi áp dụng để dựng lại trace.
5. Dùng phần **So sánh** để đối chiếu một số thuật toán sắp xếp. Phần **Thử viết** chỉ kiểm tra một số cấu trúc trong lời giải, không biên dịch hay chạy mã.

## Công nghệ và cấu trúc

- **HTML5** tạo trang và các vùng nội dung.
- **CSS3** trình bày giao diện, bố cục thích ứng và mô hình trực quan.
- **JavaScript thuần** quản lý bài học, trace, dữ liệu và hoạt ảnh; không dùng framework hoặc hệ thống build.

```text
.
├── index.html                 # Trang và cấu trúc giao diện
├── css/                       # Giao diện, bố cục và quy tắc hiển thị mô phỏng
├── js/
│   ├── lesson-data.js         # Danh mục và dữ liệu bài học
│   ├── simulation-traces.js   # Trace của các bài mô phỏng
│   ├── simulation-renderer.js # Hiển thị trạng thái mô phỏng
│   └── main.js                # Khởi tạo và nối các phần của ứng dụng
└── README.md
```

## Giới hạn

- Các mô hình minh họa những bài học có sẵn và chỉ nhận dữ liệu trong phạm vi từng bài hỗ trợ.
- Khung **Thử viết** không phải IDE: nội dung nhập vào không được biên dịch hoặc thực thi.
- Mã C++ và Python hiển thị nhằm giải thích thuật toán; hãy tự đối chiếu với yêu cầu bài học và môi trường chạy của bạn.

## Sử dụng AI và trách nhiệm của người vận hành

Dự án được xây dựng với sự hỗ trợ của công cụ AI kết hợp với định hướng, lựa chọn, biên tập, tích hợp và quyết định phát hành của người vận hành. Vì vậy, dự án không được mô tả là hoàn toàn do một người tự viết thủ công; AI là công cụ hỗ trợ, không phải người chịu trách nhiệm cho bản phát hành.

AI có thể tạo ra lời giải thích, trace hoặc mã sai, thiếu hay không phù hợp. Người vận hành chịu trách nhiệm xem xét nội dung được đưa vào dự án, kiểm tra sự khớp nhau giữa thuật toán, mô hình và mã nguồn trong phạm vi phù hợp, xác minh quyền sử dụng nội dung, bảo vệ thông tin riêng tư và thông tin xác thực, sửa lỗi được phát hiện, cũng như công bố rõ các giới hạn. Không nên xem đầu ra AI là chính xác chỉ vì nó được tạo tự động.

Người học nên dùng mô phỏng như công cụ tham khảo và đối chiếu kiến thức quan trọng với tài liệu môn học hoặc nguồn đáng tin cậy.

## Báo lỗi và đề xuất

Khi báo lỗi, vui lòng ghi tên bài, dữ liệu đầu vào, bước mô phỏng và điều bạn mong đợi so với điều đang thấy. Có thể gửi tại [GitHub Issues](https://github.com/huybui0808/mo_phong_code/issues).

## Giấy phép

Repository hiện chưa có tệp `LICENSE`, nên giấy phép tái sử dụng mã nguồn chưa được khai báo. Vui lòng hỏi chủ dự án trước khi sao chép hoặc phát hành lại mã nguồn.
