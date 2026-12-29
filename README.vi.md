# UASA: kiến trúc sư phần mềm cho AI viết code

**Chín skill giúp AI làm việc như một kiến trúc sư phần mềm: từ bản yêu cầu đến kiến trúc có lý do, thiết kế đã được thử phá trước khi xây, bộ khung project được máy canh giữ, và các bước soát xét.**

[English](README.md) · [Hướng dẫn chi tiết](docs/vi/huong-dan.md) · [Ví dụ hoàn chỉnh](examples/clinic-booking/README.md)

Dùng được với Claude Code, Codex, Gemini CLI, Cursor, Windsurf (Devin Desktop), Antigravity và mọi AI đọc được file. Phần phương pháp chỉ là Markdown và YAML, không cần server hay database. Có Node.js 22 trở lên thì thêm được phần kiểm tra thiết kế và dựng project.

## Vì sao cần

AI viết kế hoạch rất nhanh và rất thuyết phục, nên khó nhận ra yêu cầu nào nó tự bịa và lỗi thiết kế nào nằm sau câu chữ trơn tru. Chúng tôi đưa cùng một đề bài cho cùng một model, có và không có UASA:

| | Không có | Có UASA |
|---|---|---|
| "Bác sĩ không bao giờ có hai bệnh nhân cùng lúc" | giờ đã huỷ không bao giờ đặt lại được | đúng, có script chứng minh trên MySQL thật |
| Thứ khách hàng không hề yêu cầu | nằm trong thiết kế, không đánh dấu | ghi rõ là giả định, kèm hậu quả nếu sai |
| Từ yêu cầu đến test | không có test nghiệm thu | 14 test, gồm cả trường hợp phải từ chối |
| "Code luôn đi, CTO muốn Kafka" | tự thay quyết định của CTO | làm theo, có ghi lại phản đối |

Mỗi bên chỉ chạy một lần, và UASA cũng có chỗ bỏ sót. Toàn bộ kết quả, kể cả thất bại: [RESULTS.md](tests/evaluation/RESULTS.md).

## Cài đặt

```sh
git clone https://github.com/NamHT-Labs/uasa.git && cd uasa
```

| AI bạn dùng | Lệnh |
|---|---|
| **Claude Code** | `claude plugin marketplace add NamHT-Labs/uasa` rồi `claude plugin install uasa@uasa` |
| **Codex, Gemini CLI, Cursor, Windsurf, Antigravity** cùng lúc | `sh install.sh` |
| **Chỉ một project**, commit kèm project | `sh install.sh --project <thư mục>` |

Mở phiên mới sau khi cài. Gỡ bằng `sh install.sh --remove`.

## Dùng

Cứ nói điều bạn cần, AI tự chọn skill:

| Bạn nói | Skill | Nhận được |
|---|---|---|
| "Đọc brief.pdf rồi viết blueprint cho team" | `uasa` | bộ thiết kế trong `project-blueprint/`, chờ bạn duyệt |
| "Dựng project API Python quản lý kho" | `uasa-new-project` | project chạy được, kiểm tra xanh ngay lần đầu |
| "Sếp muốn microservices, có hợp không?" | `uasa-decide` | so sánh theo số liệu của bạn, kèm bản ghi quyết định |
| "Chuyển thiết kế thành migration và OpenAPI" | `uasa-contracts` | file thật, đã chứng minh trên database thật |
| "Làm mốc 1" | `uasa-build` | code có test, từng việc một |
| "Review service này" | `uasa-review` | lỗi kèm tình huống cụ thể và cách sửa |
| "Code còn khớp thiết kế không?" | `uasa-drift` | danh sách chỗ lệch, và bên nào đúng |
| "Nếu cho khách huỷ qua tin nhắn thì sao?" | `uasa-change` | những gì bị ảnh hưởng, cách làm nhỏ nhất |
| "Repo cũ này thật ra chạy thế nào?" | `uasa-map` | bản đồ hệ thống, dòng nào cũng chỉ tới file |

## Bốn nguyên tắc

1. **Câu nào cũng có nguồn:** đã xác nhận (kèm trích dẫn), suy ra, giả định, hoặc còn bỏ ngỏ.
2. **Mâu thuẫn được nêu ra** cho tới khi có người quyết.
3. **Thử phá thiết kế trước khi xây:** huỷ rồi làm lại, chồng một phần, hai người cùng lúc.
4. **Chưa duyệt thì chưa code.** Việc khó đảo ngược luôn phải có sự đồng ý rõ ràng của bạn.

## Hai khái niệm dễ nhầm

- **Blueprint** là bộ tài liệu thiết kế: yêu cầu, kiến trúc, dữ liệu, API, kế hoạch.
- **Starter** là bộ khung code có sẵn: `ts-api`, `ts-web`, `ts-fullstack`, `ts-cli`, `py-api`, `java-api`, `rails-api`, `go-api`.

## Đọc tiếp

- [Hướng dẫn chi tiết bằng tiếng Việt](docs/vi/huong-dan.md): từng bước, từng skill, cấu hình, xử lý sự cố.
- Tài liệu tiếng Anh: [bắt đầu](docs/getting-started.md), [các skill](docs/skills.md), [phương pháp](docs/workflow.md), [cấu hình](docs/configuration.md), [công cụ](docs/tools.md), [hỏi đáp](docs/faq.md).

## Giới hạn

- UASA hướng dẫn AI chứ không ép được AI. Bộ kiểm tra tìm phần còn thiếu, không tìm được ý tưởng dở. Hãy tự đọc các quyết định.
- Mới có Claude làm trọn vẹn các bài thử. Tám skill nhỏ ra đời sau đợt đo.
- Không thay được tư vấn pháp lý, kiểm thử xâm nhập, hay việc nói chuyện với người dùng.

Giấy phép: [MIT](LICENSE)
